// Run against the production build so the offline restore test exercises its service worker.
//   npm run build && npm run preview -- --port 4175 --strictPort
//   node scripts/guides-smoke.mjs http://localhost:4175/
// Playwright and Chromium are required on the test machine, outside project dependencies.
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { createRequire } from 'node:module'

const root = new URL(process.argv[2] || 'http://localhost:4175/')
root.hash = ''
const chapterPath = new URL('../src/chapters/', import.meta.url)
const files = (await readdir(chapterPath)).filter(name => name.endsWith('.ts')).sort()
const chapters = await Promise.all(files.map(async name => (await import(new URL(name, chapterPath))).default))
const pages = chapters.flatMap(chapter => chapter.pages.map(page => ({ key: chapter.id + '/' + page.id, title: page.title, lab: page.lab })))
// Chapters whose "Kendin dene" pages have a 3D bench scene (tests/benches.test.ts keeps the same list).
const benchPages = chapters.flatMap(chapter => chapter.pages.filter(page => page.lab !== 'alignment').map(page => ({ key: chapter.id + '/' + page.id, lab: page.lab })))
assert.equal(pages.length, 41, 'Kitabın kayıtlı sayfaları')
assert.equal(new Set(pages.map(page => page.key)).size, pages.length, 'Sayfa adresleri benzersiz olmalı')

const { chromium } = createRequire(import.meta.url)('playwright')
const launchOptions = {
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
}
const softwareOptions = { executablePath: launchOptions.executablePath, args: ['--disable-webgl'] }
let browser = await chromium.launch(softwareOptions)
const errors = []
const identicalScenes = []
const missedChecks = []

function address(key = '') {
  const url = new URL(root)
  url.hash = key ? '/' + key : ''
  return url.href
}

async function ready(page, key) {
  const entry = pages.find(entry => entry.key === key)
  assert(entry, `Bilinmeyen ders: ${key}`)
  try {
    await page.waitForFunction(({ key, title }) => location.hash === '#/' + key &&
      document.querySelector('.spread h1')?.textContent?.trim() === title && !document.querySelector('.flip-layer'), entry, { polling: 75 })
  } catch (error) {
    throw new Error(key + ' · ' + error.message, { cause: error })
  }
  await page.locator('#loading').waitFor({ state: 'hidden' })
  await page.locator('.spread .guide-stage').waitFor({ state: 'visible' })
}

async function open(context, key) {
  const page = await context.newPage()
  page.setDefaultTimeout(20_000)
  page.on('pageerror', error => errors.push(page.url() + ' · ' + error.message))
  await page.goto(address(key))
  await ready(page, key)
  return page
}

function snapshot(page) {
  return page.locator('.spread .guide-player').evaluate(player => ({
    position: Number(player.querySelector('.guide-time').value),
    counter: player.querySelector('.guide-counter').textContent,
    heading: player.querySelector('.guide-caption h2').textContent,
    reading: player.querySelector('.guide-reading span:last-child').textContent,
  }))
}

async function seek(page, position) {
  await page.locator('.guide-time').evaluate((range, position) => {
    range.value = String(position)
    range.dispatchEvent(new Event('input', { bubbles: true }))
  }, position)
}

async function openModel(page) {
  const canvas = page.locator('.spread .exhibit-canvas[role="img"][data-renderer]')
  await canvas.waitFor({ state: 'visible' })
  return canvas
}

// The 3D scene is the only view: no drawing, no toggle, no picture anywhere on the leaf.
async function onlyModel(page) {
  const flat = await page.locator('.spread').evaluate(spread => ({
    drawings: spread.querySelectorAll('svg, img, .guide-drawing, .exhibit-switch, [data-atlas-view]').length,
    canvases: [...spread.querySelectorAll('canvas')].map(canvas => canvas.className).join(),
  }))
  assert.equal(flat.drawings, 0, 'İki boyutlu çizim veya geçiş düğmesi kalmamalı')
  assert.match(flat.canvases, /^exhibit-canvas(,orbit-canvas)?$/, 'Sayfadaki tuval yalnız 3B sahne olmalı')
}

async function painted(canvas) {
  await canvas.scrollIntoViewIfNeeded()
  const url = await canvas.evaluate(async el => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return el.toDataURL()
  })
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
}

async function sweep(context) {
  const page = await open(context, pages[0].key)
  for (const [index, entry] of pages.entries()) {
    try {
      await ready(page, entry.key)
      const canvas = await openModel(page)
      assert.equal(await canvas.getAttribute('data-renderer'), 'canvas2d')
      await onlyModel(page)
      const first = await snapshot(page)
      const firstFrame = await painted(canvas)
      const last = Number(await page.locator('.guide-time').getAttribute('max'))
      assert(last >= 1 && first.position === 0 && first.heading && first.reading)
      assert(await page.locator('.lesson-free').isHidden(), 'Açıklamalı örnek başlangıçta açık olmalı')
      await page.locator('.guide-next').click()
      const second = await snapshot(page)
      assert.equal(second.position, 1, 'Sonraki evre')
      assert.notEqual(second.heading, first.heading, 'Sonraki evre açıklaması')
      await page.locator('.guide-back').click()
      assert.deepEqual(await snapshot(page), first, 'Geri adım aynı modeli geri getirir')
      // Some stages only point at a part and a gear can end on its starting pose,
      // so the scene only has to differ from the first stage at some stage.
      let changed = false
      for (let stage = 1; stage <= last && !changed; stage++) {
        await seek(page, stage)
        changed = !(await painted(canvas)).equals(firstFrame)
      }
      if (!changed) identicalScenes.push(entry.key)
      await seek(page, last)
      const finish = await snapshot(page)
      assert.equal(finish.position, last, 'Zaman çubuğu son evreye ulaşır')
      assert(await page.locator('.guide-next').isDisabled(), 'Son evreden ileri gidilmez')
      await seek(page, 0)
      assert.deepEqual(await snapshot(page), first, 'Başa sarma evreyi ve ölçümü geri getirir')
      assert((await painted(canvas)).equals(firstFrame), 'Başa sarma 3B sahneyi geri getirir')
      await seek(page, last)
      assert.deepEqual(await snapshot(page), finish, 'Son evreye tekrar gidiş deterministik')
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'Yatay taşma')
    } catch (error) {
      missedChecks.push(entry.key + ' · ' + error.message.split('\n')[0])
    }
    const next = pages[index + 1]
    if (next) {
      try {
        await page.locator('.flip-zone-next').click()
        await ready(page, next.key)
      } catch (error) {
        missedChecks.push(entry.key + ' · Sayfa çevirme: ' + error.message.split('\n')[0])
        await page.goto(address(next.key))
      }
    } else if (await page.locator('.corner-next').count()) {
      missedChecks.push(entry.key + ' · Kitabın sonunda ileri bağlantısı var.')
    }
  }
  const solved = await page.evaluate(() => JSON.parse(localStorage.getItem('medeniyet-progress-v1')).solved)
  assert.deepEqual(solved, [], 'Yanıt vermeden bütün kitap çevrilebilmeli')
  await page.close()
  console.log('41 sayfada yazılım çizimli 3B sahne, iki boyutlu çizim yokluğu, evreler, zaman çubuğu ve yanıtsız sayfa geçişi denendi.')
  for (const key of identicalScenes) console.error(key + ' · 3B sahne hiçbir evrede ilk evreden farklı değil.')
  for (const problem of missedChecks) console.error(problem)
}

async function freeMode(page) {
  await page.locator('[data-mode="free"]').click()
  await page.locator('.lesson-free').waitFor({ state: 'visible' })
  assert(await page.locator('.guide-home').isHidden())
}

async function freeActivities(context) {
  const water = await open(context, 'ilk-72-saat/gozlem')
  await water.locator('.guide-next').click()
  const branchStep = await snapshot(water)
  await freeMode(water)
  await water.locator('.lesson-free [data-branch="1"]:visible').click()
  assert.match(await water.locator('.field-record').innerText(), /İkinci dalda/)
  assert(await water.locator('#dial-2').isChecked(), 'İkinci dal seçili')
  assert.equal(await water.locator('.lesson-free').evaluate(free => free.querySelectorAll('canvas:not(.bench-canvas), svg, img').length), 0, 'Serbest uygulamada 3B düzenekten başka resim yok')
  await water.locator('[data-mode="guide"]').click()
  assert.deepEqual(await snapshot(water), branchStep, 'Serbest uygulama anlatımın konumunu silmez')
  await water.close()

  const wheel = await open(context, 'atolye-su-gucu/devir')
  await freeMode(wheel)
  const coupling = wheel.locator('.lesson-free .coupling')
  const before = await coupling.getAttribute('aria-pressed')
  await coupling.click()
  assert.notEqual(await coupling.getAttribute('aria-pressed'), before, 'Kaplin düğmesi mili bağlar veya ayırır')
  assert.equal(await wheel.locator('#dial-1').isChecked(), before !== 'true')
  await wheel.close()

  const bits = await open(context, 'dijital-sistemler/bit')
  await freeMode(bits)
  await bits.locator('#dial-1').check()
  // While the quest is open the reading shows the quest's live line, the pattern itself.
  assert.match(await bits.locator('.bench-reading').innerText(), /1111/)
  await bits.locator('#dial-1').uncheck()
  assert.match(await bits.locator('.bench-reading').innerText(), /1011/)
  await bits.close()

  const mill = await open(context, 'cark-makine/mil-yatak')
  await freeMode(mill)
  await mill.locator('.alignment-orbit:not([aria-busy="true"])').waitFor({ state: 'visible' })
  const canvas = mill.locator('.orbit-canvas')
  await canvas.scrollIntoViewIfNeeded()
  await mill.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const front = await canvas.screenshot()
  await mill.locator('[data-orbit-turn="1"]').click()
  await mill.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const turned = await canvas.screenshot()
  assert(!turned.equals(front), 'Milin kamera açısı değişmeli')
  await mill.locator('.orbit-explode').click()
  assert.equal(await mill.locator('.orbit-explode').getAttribute('aria-pressed'), 'true')
  const lifted = await canvas.screenshot()
  await mill.locator('#dial-1').evaluate(range => {
    range.value = '22'
    range.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await mill.evaluate(() => new Promise(resolve => setTimeout(resolve, 400)))
  assert(!(await canvas.screenshot()).equals(lifted), 'Yatak yüksekliği 3B modeli değiştirmeli')
  assert.match(await mill.locator('.orbit-feedback .bench-reading').innerText(), /Yükseklik farkı · 0 mm/)
  assert.equal(await mill.locator('[data-atlas-view], .anatomy-svg').count(), 0, 'Teknik levha kaldırıldı')
  // The shaft model carries the same task cue as the benches, in its title bar.
  await mill.locator('.lesson-free .quest-check').click()
  assert.equal(await mill.locator('.alignment-orbit .orbit-title .bench-cue').getAttribute('data-tone'), 'good', 'Mil modelinde Görev tamam işareti')
  assert.equal(await mill.locator('.alignment-orbit .orbit-title .bench-cue').innerText(), '✓ Görev tamam')
  await mill.close()
  console.log('Dört serbest uygulama başarılı: saha gözlemi, kaplin, ikilik sayı ve kumandalarla değişen döndürülebilir mil.')
}

// Change the first control the reader can change: a range moves one step, a box flips, a list picks another entry.
async function nudge(page, lab) {
  if (lab === 'camp' || lab === 'night') {
    // Move the shelter to a site it is not on; the night page carries a plan over.
    const shelter = page.locator('.lesson-free [data-piece="shelter"]')
    const here = (await shelter.innerText()).trim().slice(-1)
    await shelter.click()
    await page.locator('.lesson-free [data-site="' + (here === 'A' ? 'B' : 'A') + '"]').click()
    return
  }
  if (lab === 'observation') {
    await page.locator('.lesson-free #dial-0').selectOption('1')
    return
  }
  const done = await page.locator('.lesson-free .bench-controls').evaluate(controls => {
    const input = [...controls.querySelectorAll('input, select')].find(element => !element.disabled && !element.closest('[hidden]'))
    if (!input) return false
    if (input.type === 'checkbox') input.checked = !input.checked
    else if (input.tagName === 'SELECT') input.selectedIndex = (input.selectedIndex + 1) % input.options.length
    else input.value = String(Number(input.value) + Number(input.step || 1) * (Number(input.value) + Number(input.step || 1) > Number(input.max) ? -1 : 1))
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  })
  assert(done, 'Değiştirilebilir bir kumanda olmalı')
}

async function benches(context) {
  const page = await open(context, benchPages[0].key)
  for (const entry of benchPages) {
    try {
      if (new URL(page.url()).hash !== '#/' + entry.key) {
        await page.goto(address(entry.key))
        await ready(page, entry.key)
      }
      await openModel(page)
      await freeMode(page)
      const canvas = page.locator('.lesson-free .bench-canvas[data-renderer]')
      await canvas.waitFor({ state: 'visible' })
      assert.equal(await canvas.getAttribute('data-renderer'), 'webgl2', 'Kendin dene sahnesi WebGL ile çizilir')
      assert.equal(await page.locator('.spread canvas').count(), 1, 'Sayfada tek canlı 3B bağlam kalır')
      const before = await painted(canvas)
      await nudge(page, entry.lab)
      await page.waitForTimeout(650)
      const after = await painted(canvas)
      assert(!after.equals(before), 'Kumanda 3B düzeneği değiştirmeli')
      const text = await canvas.evaluate(el => ({ font: Number(el.dataset.textPx), overlaps: Number(el.dataset.textOverlaps) }))
      assert(text.font >= 11 && text.overlaps === 0, 'Tabelalar en az 11 px harfle ve üst üste binmeden çizilmeli · ' + JSON.stringify(text))
      const box = await canvas.boundingBox()
      const x = box.x + box.width / 2, y = box.y + box.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      for (let step = 1; step <= 6; step++) await page.mouse.move(x + step * 22, y + step * 3)
      await page.mouse.up()
      assert.equal(new URL(page.url()).hash, '#/' + entry.key, 'Sürükleme sayfayı çevirmemeli')
      assert.equal(await page.locator('.flip-layer').count(), 0, 'Sürükleme kıvrılma başlatmamalı')
      assert(!(await painted(canvas)).equals(after), 'Sürükleme düzeneği döndürmeli')
      await canvas.focus()
      await page.keyboard.press('ArrowRight')
      assert.equal(new URL(page.url()).hash, '#/' + entry.key, 'Odaklı düzenekte ok tuşu sayfayı çevirmemeli')
      await page.locator('[data-mode="guide"]').click()
      await page.locator('.guide-stage .exhibit-canvas[data-renderer]').waitFor({ state: 'visible' })
      assert.equal(await page.locator('.bench-canvas').count(), 0, 'Açıklamalı örneğe dönünce düzeneğin bağlamı kapanır')
    } catch (error) {
      missedChecks.push(entry.key + ' · Kendin dene sahnesi: ' + error.message.split('\n')[0])
    }
    const index = benchPages.indexOf(entry)
    const next = benchPages[index + 1]
    if (next) {
      await page.goto(address(next.key))
      await ready(page, next.key)
    }
  }
  // The quest check: a wrong answer gives a hint and shakes the model, the solution shows the solved state.
  await page.goto(address('ilk-72-saat/su'))
  await ready(page, 'ilk-72-saat/su')
  await freeMode(page)
  const canvas = page.locator('.lesson-free .bench-canvas[data-renderer]')
  await canvas.waitFor({ state: 'visible' })
  await page.locator('.lesson-free .quest-check').click()
  assert.equal(await page.locator('.lesson-free .quest-status').getAttribute('data-tone'), 'hint')
  const wrong = await painted(canvas)
  await page.locator('#dial-1').check()
  await page.locator('#dial-2').selectOption('2')
  await page.locator('.lesson-free .quest-check').click()
  assert.equal(await page.locator('.lesson-free .quest-status').getAttribute('data-tone'), 'praise')
  await page.locator('.bench-cue[data-tone="good"]').waitFor({ state: 'visible' })
  assert(!(await painted(canvas)).equals(wrong), 'Çözüm düzenekte görünür')
  await page.close()
  console.log(benchPages.length + ' Kendin dene sahnesi açıldı, kumandayla değişti, sürükleme ve oklar sayfayı çevirmedi, tek bağlam korundu; Dene ipucu ve çözüm gösterdi.')
}

const annotations = new Set(['bilim-optik/soguk-zincir · degisim', 'ileri-uretim/model-dogrulama · bag', 'ileri-uretim/devir · yol'])
// The physics audit of a bench's parts (exploded-3d checks on mesh boxes), read from the stage's test hook.
function audit(metrics) {
  const problems = []
  if (metrics.stray.length) problems.push('listede olmayan parça adı: ' + metrics.stray.join(', '))
  if (metrics.final.length) problems.push('tam ayrılınca iç içe: ' + metrics.final.join(', '))
  if (metrics.path.length) problems.push('ayrılırken çarpışan: ' + metrics.path.join(', '))
  if (metrics.floor.length) problems.push('zeminin altına inen: ' + metrics.floor.join(', '))
  if (metrics.floating.length) problems.push('havada kalan: ' + metrics.floating.join(', '))
  // Balance: the centre of mass stands inside what bears the weight; every part has a mass.
  if (!(metrics.balance.margin >= 0)) problems.push('devrilir: kütle merkezi destek alanının dışında · ' + JSON.stringify(metrics.balance))
  for (const part of metrics.parts) if (!(part.mass > 0)) problems.push(part.id + ' kütlesiz')
  // Only true drawings are annotations (src/benches/parts, each with a comment that says why).
  for (const id of metrics.annotations) if (!annotations.has(metrics.key + ' · ' + id)) problems.push(id + ' çizim sayılmış')
  // A part goes out about its own size: far enough to be seen apart, near enough to stay in the picture.
  for (const part of metrics.parts) {
    if (!part.shift || !part.size) continue
    if (part.shift < Math.min(.5 * part.size, .8) || part.shift > Math.max(1.5 * part.size, 1.7)) problems.push(part.id + ' ' + part.shift + ' birim gider, boyu ' + part.size)
  }
  return problems
}

// A part card: every section it shows has a heading and some text; the three always there are.
async function cardFull(page) {
  const sections = await page.locator('.lesson-free .part-card .card-sec').evaluateAll(list => list.map(sec => ({
    id: sec.dataset.sec, heading: sec.querySelector('h4')?.textContent.trim() ?? '', body: sec.textContent.trim().length - (sec.querySelector('h4')?.textContent.trim().length ?? 0) })))
  for (const id of ['what', 'can', 'joins']) assert(sections.some(sec => sec.id === id), 'Parça kartında bölüm eksik: ' + id)
  for (const sec of sections) assert(sec.heading && sec.body > 8, 'Parça kartında boş bölüm: ' + sec.id)
  const path = await page.locator('.lesson-free .part-card .path-badge').getAttribute('data-path')
  if (path !== 'buy') assert(sections.some(sec => sec.id === 'how'), 'Yapılan ya da uyarlanan parçanın kartında nasıl yapıldığı yazmalı')
  if (path !== 'diy') assert(sections.some(sec => sec.id === 'source'), 'Alınan ya da uyarlanan parçanın kartında nereden bulunduğu yazmalı')
}

async function waitData(canvas, name, value) {
  await canvas.evaluate((el, [name, value]) => new Promise((resolve, reject) => {
    const start = performance.now()
    const look = () => el.dataset[name] === value ? resolve() : performance.now() - start > 6000 ? reject(new Error(name + ' = ' + el.dataset[name] + ', beklenen ' + value)) : requestAnimationFrame(look)
    look()
  }), [name, value])
}

// The four views on every bench: Görev, Parçalar (take apart, pick, card, colour), Malzeme listesi, Montaj sırası.
async function partsAndBuild(context) {
  const page = await open(context, benchPages[0].key)
  let counted = 0
  for (const entry of benchPages) {
    try {
      if (new URL(page.url()).hash !== '#/' + entry.key) {
        await page.goto(address(entry.key))
        await ready(page, entry.key)
      }
      await freeMode(page)
      const canvas = page.locator('.lesson-free .bench-canvas[data-renderer]')
      await canvas.waitFor({ state: 'visible' })
      await canvas.scrollIntoViewIfNeeded()
      // The learning data loads on the first open of a learning view; Görev never waits for it.
      assert.notEqual(await canvas.getAttribute('data-learn'), 'ready', 'Öğrenme verisi Görev açılırken yüklenmemeli')
      await page.locator('.lesson-free [data-view="parts"]').click()
      await waitData(canvas, 'mode', 'parts')
      assert.equal(await canvas.getAttribute('data-learn'), 'ready')
      await canvas.evaluate(el => el.dispatchEvent(new Event('bench-part-metrics')))
      const problems = audit({ ...JSON.parse(await canvas.getAttribute('data-metrics')), key: entry.key })
      assert.deepEqual(problems, [], 'Parçalar gerçekçi biçimde ayrılmalı')
      // Take apart: the picture changes and every part stays inside the canvas.
      const whole = await painted(canvas)
      await page.locator('.lesson-free .part-explode').click()
      await waitData(canvas, 'explode', '1.00')
      assert.equal(await canvas.getAttribute('data-outside'), '0', 'Ayrılan parçalar tuvalin içinde kalmalı')
      const apart = await painted(canvas)
      assert(!apart.equals(whole), 'Parçalara ayırma görüntüyü değiştirmeli')
      const text = await canvas.evaluate(el => ({ font: Number(el.dataset.textPx), overlaps: Number(el.dataset.textOverlaps) }))
      assert(text.font >= 11 && text.overlaps === 0, 'Parça adları okunur ve üst üste binmez · ' + JSON.stringify(text))
      // A tap on a part selects it and opens its card; Escape clears it.
      await canvas.evaluate(el => el.dispatchEvent(new Event('bench-part-anchors')))
      const anchors = Object.entries(JSON.parse(await canvas.getAttribute('data-anchors')))
      assert(anchors.length >= 3, 'En az üç parçaya dokunulabilmeli · ' + anchors.length)
      const box = await canvas.boundingBox()
      const [id, [ax, ay]] = anchors[Math.floor(anchors.length / 2)]
      await page.mouse.click(box.x + ax, box.y + ay)
      assert.equal(await canvas.getAttribute('data-selected'), id, 'Dokunulan parça seçilmeli')
      await page.locator('.lesson-free .part-card').waitFor({ state: 'visible' })
      const name = await page.locator('.lesson-free .part-card h3, .lesson-free .part-card .part-name').first().innerText()
      assert(name.trim().length > 1, 'Parça kartında ad yazmalı')
      await cardFull(page)
      await page.keyboard.press('Escape')
      assert.equal(await canvas.getAttribute('data-selected'), '', 'Esc seçimi kaldırmalı')
      // A drag turns the model and selects nothing.
      const before = await painted(canvas)
      const x = box.x + box.width / 2, y = box.y + box.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      for (let step = 1; step <= 6; step++) await page.mouse.move(x + step * 20, y + step * 2)
      await page.mouse.up()
      assert.equal(await canvas.getAttribute('data-selected'), '', 'Sürükleme parça seçmemeli')
      assert(!(await painted(canvas)).equals(before), 'Sürükleme düzeneği döndürmeli')
      await page.locator('.lesson-free .part-colour').click()
      assert.equal(await canvas.getAttribute('data-colour'), 'on', 'Renk kodu açılmalı')
      await page.locator('.lesson-free .part-colour').click()
      assert.equal(await canvas.getAttribute('data-colour'), 'off', 'Renk kodu kapanmalı')
      // The part list: the arrow keys select the previous and next part and never turn the page.
      const chips = page.locator('.lesson-free .part-chip')
      const ids = await chips.evaluateAll(list => list.map(chip => chip.dataset.part))
      await chips.first().click()
      assert.equal(await canvas.getAttribute('data-selected'), ids[0])
      await page.keyboard.press('ArrowRight')
      assert.equal(await canvas.getAttribute('data-selected'), ids[1], 'Sağ ok sonraki parçayı seçmeli')
      await page.keyboard.press('ArrowLeft')
      await page.keyboard.press('ArrowLeft')
      assert.equal(await canvas.getAttribute('data-selected'), ids[0], 'Sol ok önceki parçayı seçmeli, ilkinde durmalı')
      assert.equal(new URL(page.url()).hash, '#/' + entry.key, 'Parça listesindeki oklar sayfayı çevirmemeli')
      assert.equal(await page.locator('.flip-layer').count(), 0, 'Parça listesindeki oklar kıvrılma başlatmamalı')
      // A connection button on the card selects that part.
      const connect = page.locator('.lesson-free .part-card .connect').first()
      if (await connect.count()) {
        const target = await connect.getAttribute('data-part')
        await connect.click()
        assert.equal(await canvas.getAttribute('data-selected'), target, 'Bağlandığı parça düğmesi o parçayı seçmeli')
      }
      await page.keyboard.press('Escape')
      // Malzeme listesi: a row per part; a row opens that part's card.
      await page.locator('.lesson-free [data-view="bom"]').click()
      await waitData(canvas, 'mode', 'bom')
      const rows = page.locator('.lesson-free .bench-bom tbody tr[data-part]')
      assert.equal(await rows.count(), ids.length, 'Malzeme listesinde her parçanın satırı olmalı')
      const empty = await rows.evaluateAll(list => list.filter(row => [...row.cells].some(cell => !cell.textContent.trim())).map(row => row.dataset.part))
      assert.deepEqual(empty, [], 'Malzeme listesinde boş hücre olmamalı')
      const pick = ids[Math.floor(ids.length / 2)]
      await page.locator('.lesson-free .bench-bom .bom-open[data-part="' + pick + '"]').click()
      await waitData(canvas, 'mode', 'parts')
      assert.equal(await canvas.getAttribute('data-selected'), pick, 'Malzeme satırı o parçanın kartını açmalı')
      await page.locator('.lesson-free .part-card').waitFor({ state: 'visible' })
      await page.keyboard.press('Escape')
      // Montaj sırası: forward and back change the picture; only the placed parts are drawn; the arrows do not turn the page.
      await page.locator('.lesson-free [data-view="build"]').click()
      await waitData(canvas, 'mode', 'build')
      await waitData(canvas, 'step', '1')
      const guide = await page.locator('.lesson-free .build-steps > li').evaluateAll(items => items.map(item => [...item.querySelectorAll('.build-part')].map(part => part.dataset.part)))
      const onlyPlaced = async n => {
        await waitData(canvas, 'shownStep', String(n))
        const placed = new Set(guide.slice(0, n).flat())
        const shown = (await canvas.getAttribute('data-shown')).split(' ').filter(Boolean)
        assert(shown.length > 0, 'Montajda en az bir parça görünmeli')
        assert.deepEqual(shown.filter(id => !placed.has(id)), [], 'Montajda yalnız yerleştirilen parçalar görünmeli · adım ' + n)
      }
      await onlyPlaced(1)
      assert((await page.locator('.lesson-free .build-needs').innerText()).length > 12, 'Gerekenler yazmalı')
      const steps = Number(await canvas.getAttribute('data-steps'))
      assert(steps >= 3 && steps <= 8, 'Yapım adımı sayısı 3 ile 8 arasında · ' + steps)
      assert.match(await page.locator('.lesson-free .build-count').innerText(), new RegExp('Adım 1 / ' + steps))
      const first = await painted(canvas)
      await page.locator('.lesson-free .build-next').click()
      await waitData(canvas, 'step', '2')
      await onlyPlaced(2)
      // A finished step keeps its joins (dim); later steps keep theirs hidden.
      assert(await page.locator('.lesson-free .build-steps > li[data-state="done"] .build-part').first().isVisible(), 'Tamamlanan adımın montaj cümlesi görünmeli')
      const later = page.locator('.lesson-free .build-steps > li[data-state="next"] .build-part')
      if (await later.count()) assert(await later.first().isHidden(), 'Sonraki adımın montaj cümlesi gizli kalmalı')
      const second = await painted(canvas)
      assert(!second.equals(first), 'Sonraki adım görüntüyü değiştirmeli')
      await page.locator('.lesson-free .build-prev').click()
      await waitData(canvas, 'step', '1')
      await page.locator('.lesson-free .build-next').focus()
      await page.keyboard.press('ArrowRight')
      await waitData(canvas, 'step', '2')
      assert.equal(new URL(page.url()).hash, '#/' + entry.key, 'Adım denetimindeki ok tuşu sayfayı çevirmemeli')
      for (let n = 2; n < steps; n++) await page.keyboard.press('ArrowRight')
      await waitData(canvas, 'step', String(steps))
      assert.equal(new URL(page.url()).hash, '#/' + entry.key, 'Son adımda da sayfa yerinde kalmalı')
      await page.locator('.lesson-free [data-view="quest"]').click()
      assert.equal(await canvas.getAttribute('data-mode'), 'quest')
      assert.equal(await page.locator('.spread canvas').count(), 1, 'Görünüm değişirken tek 3B bağlam kalır')
      counted++
    } catch (error) {
      missedChecks.push(entry.key + ' · Parçalar ve yapım: ' + error.message.split('\n')[0])
    }
  }
  await page.close()
  console.log(counted + ' düzenekte dört görünüm, parçalara ayırma, fizik ve denge denetimi, dokunarak seçme, dolu parça kartı, oklarla parça seçme, malzeme listesi, renk kodu ve montaj adımları doğrulandı.')
}

async function partsPhone() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  try {
    const page = await open(context, 'cark-makine/kaldirac')
    await freeMode(page)
    const canvas = page.locator('.lesson-free .bench-canvas[data-renderer]')
    await canvas.waitFor({ state: 'visible' })
    await page.locator('.lesson-free [data-view="parts"]').tap()
    await waitData(canvas, 'mode', 'parts')
    await page.locator('.lesson-free .part-explode').tap()
    await waitData(canvas, 'explode', '1.00')
    assert.equal(await canvas.getAttribute('data-outside'), '0', 'Telefonda ayrılan parçalar tuvalde kalır')
    await page.locator('.lesson-free .part-list button').first().tap()
    await page.locator('.lesson-free .part-card').waitFor({ state: 'visible' })
    const stage = await canvas.boundingBox(), card = await page.locator('.lesson-free .part-card').boundingBox()
    assert(card.y >= stage.y + stage.height - 1, 'Telefonda parça kartı sahnenin altında durur')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'Telefonda yatay taşma yok')
    await page.locator('.lesson-free [data-view="build"]').tap()
    await waitData(canvas, 'mode', 'build')
    await page.locator('.lesson-free .build-next').tap()
    await waitData(canvas, 'step', '2')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'Montaj adımlarında yatay taşma yok')
    await page.locator('.lesson-free [data-view="bom"]').tap()
    await waitData(canvas, 'mode', 'bom')
    const table = await page.locator('.lesson-free .bench-bom').boundingBox()
    assert(table.y >= stage.y + stage.height - 1, 'Telefonda malzeme listesi sahnenin altında durur')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'Malzeme listesinde yatay taşma yok')
    const wide = await page.locator('.lesson-free .bench-bom, .lesson-free .bench-modes').evaluateAll(list => list.filter(el => el.scrollWidth > el.clientWidth + 1).length)
    assert.equal(wide, 0, 'Malzeme listesi ve görünüm düğmeleri kendi içinde de taşmaz')
    const labels = await page.locator('.lesson-free .bench-modes button').evaluateAll(list => list.map(button => button.innerText.trim()))
    assert.deepEqual(labels, ['Görev', 'Parçalar', 'Malzeme', 'Montaj'], 'Telefonda kısa görünüm adları')
    console.log('390 px telefonda parça listesi, kart, malzeme listesi ve montaj adımları sahnenin altında, taşmadan çalıştı.')
  } finally {
    await context.close()
  }
}

async function controls(context) {
  const page = await open(context, 'dijital-sistemler/mantik')
  await openModel(page)
  const first = await snapshot(page)
  const timeline = page.locator('.guide-time')
  await timeline.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal((await snapshot(page)).position, 1)
  await page.keyboard.press('ArrowLeft')
  assert.deepEqual(await snapshot(page), first)
  assert.equal(new URL(page.url()).hash, '#/dijital-sistemler/mantik', 'Zaman çubuğunun okları kitabı çevirmemeli')

  await seek(page, 3)
  const selection = await snapshot(page)
  await page.locator('.guide-zoom').click()
  assert(await page.locator('dialog').evaluate(dialog => dialog.open))
  assert.deepEqual(await snapshot(page), selection, 'Büyütme aynı evreyi korur')
  const enlarged = page.locator('dialog .exhibit-canvas')
  const wide = await painted(enlarged)
  await page.locator('dialog .guide-detail').click()
  assert.equal(await page.locator('dialog .guide-detail').getAttribute('aria-pressed'), 'true')
  assert(!(await painted(enlarged)).equals(wide), 'Yakınlaş 3B sahneyi büyütür')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), false)
  assert(await page.locator('.guide-zoom').evaluate(button => button === document.activeElement), 'Büyütme sonrası odak')
  await seek(page, 0)
  await seek(page, 0.35)
  assert.equal((await snapshot(page)).reading, first.reading, 'Azaltılmış harekette ara ölçüm yerine ilk sabit evre')
  await seek(page, 0.75)
  assert.equal((await snapshot(page)).counter, 'Evre 2 / 4', 'Azaltılmış harekette evre seçilebilmeli')
  await page.locator('.guide-next').click()
  assert.equal((await snapshot(page)).counter, 'Evre 3 / 4', 'İleri düğmesi ekranda görünen evreyi ilerletmeli')
  await seek(page, 1.25)
  await page.locator('.guide-back').click()
  assert.equal((await snapshot(page)).counter, 'Evre 1 / 4', 'Geri düğmesi ekranda görünen evreyi geri almalı')
  await seek(page, 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('.guide-rate').selectOption('2')
  await page.locator('.guide-play').click()
  await page.waitForFunction(() => Number(document.querySelector('.guide-time').value) >= .15)
  await page.locator('.guide-play').click()
  const paused = await snapshot(page)
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  assert.deepEqual(await snapshot(page), paused, 'Duraklatınca konum ve ölçüm sabit kalır')
  await page.close()
  console.log('Klavye, büyütme ve yakınlaşma, azaltılmış hareket ve oynatma duraklatma başarılı.')
}

async function models() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  try {
    for (const key of ['ilk-72-saat/gozlem', 'cark-makine/mil-yatak', 'dijital-sistemler/program']) {
      const page = await open(context, key)
      const canvas = await openModel(page)
      assert.equal(await canvas.getAttribute('data-renderer'), 'webgl2', key + ' · WebGL çizimi')
      const first = await painted(canvas)
      assert(first.length > 1000, key + ' · 3B sahnede görünür model olmalı')
      await seek(page, Number(await page.locator('.guide-time').getAttribute('max')))
      const last = await painted(canvas)
      assert(!last.equals(first), key + ' · Evre değişince sahne değişmeli')
      await seek(page, 0)
      assert((await painted(canvas)).equals(first), key + ' · Başa dönünce ışık, nesneler ve kamera geri gelmeli')
      await canvas.focus()
      await page.keyboard.press('Home')
      const focusFrame = await painted(canvas)
      await page.keyboard.press('ArrowRight')
      assert(!(await painted(canvas)).equals(focusFrame), key + ' · Klavye kamerayı döndürmeli')
      assert.equal((await snapshot(page)).position, 0, 'Kamera dönüşü dersin evresini değiştirmemeli')
      await page.keyboard.press('Home')
      assert((await painted(canvas)).equals(focusFrame), key + ' · Home ilk kamera açısını geri getirmeli')
      await page.close()
    }
  } finally {
    await context.close()
  }
  console.log('Üç 3B sahnede gerçek piksel değişimi, sabit duruma geri sarma ve klavyeyle kamera dönüşü doğrulandı.')
}

async function autoplay() {
  const context = await browser.newContext({ viewport: { width: 1160, height: 420 }, reducedMotion: 'no-preference' })
  try {
    const page = await open(context, 'dijital-sistemler/bit')
    const canvas = await openModel(page)
    const waitsForView = await canvas.evaluate(el => {
      const visible = Math.max(0, Math.min(innerHeight, el.getBoundingClientRect().bottom) - el.getBoundingClientRect().top)
      return visible < el.clientHeight * .12
    })
    if (waitsForView) assert.equal((await snapshot(page)).position, 0, 'Sahne görünmeden otomatik oynatma yok')
    await canvas.scrollIntoViewIfNeeded()
    await page.waitForFunction(() => document.querySelector('.guide-play').textContent === 'Duraklat' &&
      Number(document.querySelector('.guide-time').value) >= .11)
    await page.locator('.guide-play').click()
    const stopped = await snapshot(page)
    const stoppedFrame = await painted(canvas)
    assert.deepEqual(await snapshot(page), stopped, 'Duraklatma film durumunu sabitler')
    assert((await painted(canvas)).equals(stoppedFrame), 'Duraklatma kareyi sabitler')
    console.log('Görünür 3B sahne otomatik oynuyor ve duraklatınca hem evre hem tuval sabit kalıyor.')
  } finally {
    await context.close()
  }
}

async function software() {
  const fallback = await chromium.launch(softwareOptions)
  try {
    const context = await fallback.newContext({ viewport: { width: 1080, height: 800 }, reducedMotion: 'reduce' })
    const page = await open(context, 'dijital-sistemler/bit')
    const canvas = await openModel(page)
    assert.equal(await canvas.getAttribute('data-renderer'), 'canvas2d', 'WebGL kapalıyken yazılım çizicisi kullanılır')
    assert.equal((await snapshot(page)).position, 0, 'Azaltılmış harekette kendi kendine ilerleme yok')
    assert.equal(await page.locator('.guide-play').innerText(), 'Oynat')
    const first = await painted(canvas)
    await seek(page, 4)
    assert(!(await painted(canvas)).equals(first), 'WebGL olmadan sahne evreye göre değişmeli')
    assert.match((await snapshot(page)).reading, /1111.*15/)
    await onlyModel(page)
    await page.goto(address('ilk-72-saat/su'))
    await ready(page, 'ilk-72-saat/su')
    await freeMode(page)
    const bench = page.locator('.lesson-free .bench-canvas[data-renderer]')
    await bench.waitFor({ state: 'visible' })
    assert.equal(await bench.getAttribute('data-renderer'), 'canvas2d', 'Kendin dene sahnesi de yazılım çizicisiyle açılır')
    const benchFirst = await painted(bench)
    await page.locator('#dial-1').check()
    assert(!(await painted(bench)).equals(benchFirst), 'WebGL olmadan düzenek kumandayla değişmeli')
    console.log('WebGL kapalı Chromium’da yazılım çizimi, Kendin dene düzeneği ve azaltılmış hareket doğrulandı.')
  } finally {
    await fallback.close()
  }
}

async function noRenderer() {
  const context = await browser.newContext({ viewport: { width: 1080, height: 800 }, reducedMotion: 'reduce' })
  // A device that can draw neither WebGL 2 nor Canvas: the lesson must still teach in text.
  await context.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  try {
    const page = await open(context, 'dijital-sistemler/bit')
    await page.locator('.spread .guide-stage .exhibit-missing').waitFor({ state: 'visible' })
    assert.equal(await page.locator('.spread .guide-stage .exhibit-hint').innerText(), '3B sahne açılamadı')
    assert.equal(await page.locator('.spread svg, .spread img, .spread canvas').count(), 0, 'Yedek görünümde iki boyutlu resim yok')
    await seek(page, 4)
    assert.match((await snapshot(page)).reading, /1111.*15/, 'Çizim olmadan da ölçüm ve evreler çalışır')
    assert.equal((await snapshot(page)).counter, 'Evre 5 / 5')
    await page.goto(address('ilk-72-saat/su'))
    await ready(page, 'ilk-72-saat/su')
    await freeMode(page)
    await page.locator('.lesson-free .bench-stage .exhibit-missing').waitFor({ state: 'visible' })
    await page.locator('#dial-1').check()
    await page.locator('.lesson-free .quest-check').click()
    assert.equal(await page.locator('.lesson-free .quest-status').getAttribute('data-tone'), 'hint', 'Düzenek çizilemese de görev denetlenir')
    await page.close()
    console.log('Hiç çizim bağlamı olmayan cihazda sahne yerine açıklama gösterildi, evreler ve ölçümler çalıştı.')
  } finally {
    await context.close()
  }
}

async function phone() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  const page = await open(context, 'dijital-sistemler/bit')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
  const canvas = await openModel(page)
  assert((await canvas.boundingBox()).y < 844, 'Telefonun ilk ekranında 3B sahne olmalı')
  assert((await canvas.boundingBox()).width >= 340, 'Telefonda 3B sahne en az 340 px genişlikte olmalı')
  await canvas.scrollIntoViewIfNeeded()
  // Every label left on the scene (most of this one are engraved plates) is drawn with letters of at least 11 px.
  await page.waitForFunction(() => {
    const font = document.querySelector('.guide-stage canvas').dataset.textPx
    return font !== undefined && (Number(font) === 0 || Number(font) >= 11)
  })
  await page.evaluate(() => scrollTo(0, 0))
  const initial = await painted(canvas)
  const bounds = await canvas.boundingBox()
  const client = await context.newCDPSession(page)
  const start = { x: bounds.x + bounds.width * .46, y: bounds.y + bounds.height * .36 }
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + 71, y: start.y + 15 }] })
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  assert(!(await painted(canvas)).equals(initial), 'Telefon dokunuşuyla 3B sahne döner')
  // The first tap after a camera drag still reaches the transport buttons.
  for (const expected of [1, 2, 3]) {
    await page.locator('.guide-next').tap()
    await page.waitForFunction(value => Number(document.querySelector('.guide-time').value) === value, expected)
  }
  assert.match((await snapshot(page)).reading, /1011.*11/)
  await page.locator('.guide-next').tap()
  await page.waitForFunction(() => Number(document.querySelector('.guide-time').value) === 4)
  assert.match((await snapshot(page)).reading, /15/)
  // Aim at the visible paper corner, rather than the centre of the full-height grab strip.
  const corner = page.locator('.corner-next')
  await corner.scrollIntoViewIfNeeded()
  const box = await corner.boundingBox()
  assert(box, 'Telefon sayfa köşesi görünür olmalı')
  await page.touchscreen.tap(box.x + box.width - 8, box.y + box.height - 8)
  await ready(page, 'dijital-sistemler/mantik')
  await context.close()
  console.log('390×844 dokunmatik görünümde 3B döndürme, dokunarak evre seçimi ve sayfa çevirme başarılı.')
}

// A lost WebGL context (WEBGL_lose_context stands in for a GPU reset or a WebView reclaiming memory).
// Kept and given back: the stage draws again with WebGL. Never given back: it moves to Canvas 2D.
async function loseContext(canvas, restore) {
  await canvas.evaluate(el => {
    const gl = el.getContext('webgl2')
    window.__lose = gl && gl.getExtension('WEBGL_lose_context')
    if (!window.__lose) throw new Error('WEBGL_lose_context yok')
    window.__lose.loseContext()
  })
  await waitData(canvas, 'context', 'lost')
  if (restore) {
    await canvas.evaluate(() => window.__lose.restoreContext())
    await waitData(canvas, 'context', 'restored')
  }
}

async function contextLoss() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  try {
    // The guided scene: lost, restored, still WebGL and still following the timeline.
    const page = await open(context, 'dijital-sistemler/bit')
    let canvas = await openModel(page)
    assert.equal(await canvas.getAttribute('data-renderer'), 'webgl2')
    await loseContext(canvas, true)
    await seek(page, 4)
    const restored = await painted(canvas)
    assert(restored.length > 1000, 'Geri gelen bağlamla sahne yeniden çizilmeli')
    assert.equal(await canvas.getAttribute('data-renderer'), 'webgl2', 'Geri gelen bağlamda WebGL sürer')
    await seek(page, 0)
    assert(!(await painted(canvas)).equals(restored), 'Geri gelen bağlamda sahne evreyi izler')
    // Never given back: the stage moves to the Canvas 2D painter on a new canvas and keeps working.
    await loseContext(canvas, false)
    canvas = page.locator('.spread .guide-stage .exhibit-canvas[data-renderer="canvas2d"]')
    await canvas.waitFor({ state: 'attached', timeout: 8000 })
    assert.equal(await canvas.getAttribute('data-context'), 'software')
    const soft = await painted(canvas)
    await seek(page, 4)
    assert(!(await painted(canvas)).equals(soft), 'Yazılım çizicisine geçen sahne evreyi izler')
    assert.equal(await page.locator('.spread .exhibit-missing').count(), 0, 'Bağlam kaybı sahneyi açılamadı durumuna düşürmemeli')
    assert.equal(await page.locator('.spread canvas').count(), 1)

    // The bench in its learning views: Parçalar (taken apart), then Montaj, across a lost and restored context.
    await page.goto(address('ilk-72-saat/su'))
    await ready(page, 'ilk-72-saat/su')
    await freeMode(page)
    let bench = page.locator('.lesson-free .bench-canvas[data-renderer]')
    await bench.waitFor({ state: 'visible' })
    await page.locator('.lesson-free [data-view="parts"]').click()
    await waitData(bench, 'mode', 'parts')
    await page.locator('.lesson-free .part-explode').click()
    await waitData(bench, 'explode', '1.00')
    const apart = await painted(bench)
    await loseContext(bench, true)
    await page.locator('.lesson-free .part-colour').click()
    await waitData(bench, 'colour', 'on')
    const coloured = await painted(bench)
    assert(coloured.length > 1000 && !coloured.equals(apart), 'Geri gelen bağlamda renk kodu çizilmeli')
    assert.equal(await bench.getAttribute('data-renderer'), 'webgl2')
    await page.locator('.lesson-free [data-view="build"]').click()
    await waitData(bench, 'step', '1')
    const stepOne = await painted(bench)
    await page.locator('.lesson-free .build-next').click()
    await waitData(bench, 'step', '2')
    assert(!(await painted(bench)).equals(stepOne), 'Geri gelen bağlamda montaj adımı çizilmeli')
    // Then lost for good: the Canvas 2D painter takes the bench over, in the same view and step.
    await loseContext(bench, false)
    bench = page.locator('.lesson-free .bench-canvas[data-renderer="canvas2d"]')
    await bench.waitFor({ state: 'attached', timeout: 8000 })
    assert.equal(await bench.getAttribute('data-mode'), 'build')
    await waitData(bench, 'context', 'software')
    const softStep = await painted(bench)
    await page.locator('.lesson-free .build-prev').click()
    await waitData(bench, 'step', '1')
    assert(!(await painted(bench)).equals(softStep), 'Yazılım çizicisinde montaj adımı değişmeli')
    await page.locator('.lesson-free [data-view="parts"]').click()
    await waitData(bench, 'mode', 'parts')
    await bench.evaluate(el => el.dispatchEvent(new Event('bench-part-anchors')))
    assert(Object.keys(JSON.parse(await bench.getAttribute('data-anchors'))).length >= 3, 'Yazılım çizicisinde parçalara dokunulabilmeli')
    assert.equal(await page.locator('.lesson-free .exhibit-missing').count(), 0)
    assert.equal(await page.locator('.spread canvas').count(), 1)

    // The shaft alignment model: lost and restored, it keeps its place and draws again.
    await page.goto(address('cark-makine/mil-yatak'))
    await ready(page, 'cark-makine/mil-yatak')
    await freeMode(page)
    const orbit = page.locator('.lesson-free .orbit-canvas')
    await orbit.waitFor({ state: 'visible' })
    await loseContext(orbit, true)
    await page.locator('.lesson-free .orbit-explode').click()
    assert(await page.locator('.lesson-free .alignment-orbit').isVisible(), 'Mil modeli bağlam geri gelince yerinde kalmalı')
    assert((await painted(orbit)).length > 1000)
    await page.close()
  } finally {
    await context.close()
  }
  console.log('WebGL bağlam kaybı: sahne, düzeneğin Parçalar ve Montaj görünümleri ve mil modeli geri gelen bağlamla yeniden çizildi; geri gelmeyince sahne ve düzenek yazılım çizicisiyle sürdü.')
}

async function offline() {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const old = { lastPage: 'dijital-sistemler/program', solved: ['ilk-72-saat/gozlem'], camp: { stock: 13 } }
  // Seed an existing reader state once, so the second load tests the app's saved data.
  await context.addInitScript(({ key, existing }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(existing))
  }, { key: 'medeniyet-progress-v1', existing: old })
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(page.url() + ' · ' + error.message))
  await page.goto(address())
  await ready(page, old.lastPage)
  await openModel(page)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30_000 })
  await context.setOffline(true)
  await page.goto(address())
  await ready(page, old.lastPage)
  const canvas = await openModel(page)
  assert((await painted(canvas)).length > 1000, 'Çevrimdışı 3B sahne çizilmeli')
  await seek(page, Number(await page.locator('.guide-time').getAttribute('max')))
  assert.match((await snapshot(page)).reading, /Yazmaç 5/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('medeniyet-progress-v1')))
  assert.deepEqual(saved.solved, old.solved)
  assert.equal(saved.camp.stock, old.camp.stock)
  await context.close()
  console.log('Servis çalışanı çevrimdışı açılışı, kayıtlı sayfayı, önceki kayıtları ve 3B program anlatımını geri getirdi.')
}

try {
  const viewport = { width: 1440, height: 900 }
  const reader = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  try { await sweep(reader) } catch (error) { missedChecks.push('Kılavuz sayfaları · ' + error.message.split('\n')[0]) }
  await browser.close()
  // Run the long navigation sweep in the Canvas renderer. Separate WebGL visual tests
  // avoid having SwiftShader retain resources for every exhibit in the same process.
  browser = await chromium.launch(launchOptions)
  const desktop = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  for (const [name, run] of [['Serbest uygulama', freeActivities], ['Kendin dene sahneleri', benches], ['Parçalar ve yapım', partsAndBuild], ['Anlatım kontrolleri', controls]]) {
    try { await run(desktop) } catch (error) { missedChecks.push(name + ' · ' + error.message.split('\n')[0]) }
  }
  await desktop.close()
  for (const [name, run] of [['3B sahneler', models], ['Otomatik oynatma', autoplay], ['Telefon', phone], ['Telefonda parçalar', partsPhone], ['WebGL olmadan çizim', software], ['Çizim bağlamı olmadan', noRenderer], ['WebGL bağlam kaybı', contextLoss], ['Çevrimdışı açılış', offline]]) {
    try { await run() } catch (error) { missedChecks.push(name + ' · ' + error.message.split('\n')[0]) }
  }
  assert.deepEqual([...missedChecks, ...identicalScenes.map(key => key + ' · Anlatım boyunca 3B sahne değişmedi.'), ...errors], [], 'Tarayıcı doğrulaması')
} finally {
  await browser.close()
}
