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
const pages = chapters.flatMap(chapter => chapter.pages.map(page => ({ key: chapter.id + '/' + page.id, title: page.title })))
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
    svg: player.querySelector('.guide-drawing').innerHTML,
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

async function openDrawing(page) {
  await openModel(page)
  const toggle = page.locator('.exhibit-switch')
  assert.equal(await toggle.innerText(), 'Teknik çizim')
  await toggle.click()
  assert.equal(await toggle.innerText(), '3B sahne')
  await page.locator('.spread .guide-drawing').waitFor({ state: 'visible' })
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
      await openDrawing(page)
      const first = await snapshot(page)
      const last = Number(await page.locator('.guide-time').getAttribute('max'))
      assert(last >= 1 && first.position === 0 && first.heading && first.reading && first.svg.length > 50)
      assert(await page.locator('.lesson-free').isHidden(), 'Açıklamalı örnek başlangıçta açık olmalı')
      await page.locator('.guide-next').click()
      const second = await snapshot(page)
      assert.equal(second.position, 1, 'Sonraki evre')
      assert.notEqual(second.heading, first.heading, 'Sonraki evre açıklaması')
      if (second.svg === first.svg) identicalScenes.push(entry.key)
      await page.locator('.guide-back').click()
      assert.deepEqual(await snapshot(page), first, 'Geri adım aynı modeli geri getirir')
      await seek(page, last)
      const finish = await snapshot(page)
      assert.equal(finish.position, last, 'Zaman çubuğu son evreye ulaşır')
      assert(await page.locator('.guide-next').isDisabled(), 'Son evreden ileri gidilmez')
      await seek(page, 0)
      assert.deepEqual(await snapshot(page), first, 'Başa sarma çizimi ve ölçümü geri getirir')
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
  console.log('41 sayfada yazılım çizimli 3B sahne, teknik çizim, evreler, zaman çubuğu ve yanıtsız sayfa geçişi denendi.')
  for (const key of identicalScenes) console.error(key + ' · İlk iki evrenin SVG görünümü aynı.')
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
  await water.locator('[data-mode="guide"]').click()
  assert.deepEqual(await snapshot(water), branchStep, 'Serbest uygulama anlatımın konumunu silmez')
  await water.close()

  const bits = await open(context, 'dijital-sistemler/bit')
  await freeMode(bits)
  await bits.locator('#dial-1').check()
  assert.match(await bits.locator('.bench-reading').innerText(), /1111.*15/)
  await bits.locator('#dial-1').uncheck()
  assert.match(await bits.locator('.bench-reading').innerText(), /1011.*11/)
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
  await mill.locator('[data-atlas-view="anatomy"]').click()
  await mill.locator('.anatomy-svg .iso-model polygon').first().waitFor({ state: 'visible' })
  assert(await mill.locator('.alignment-orbit').isHidden(), '3B modelin teknik levha alternatifi')
  await mill.close()
  console.log('Üç serbest uygulama başarılı: saha gözlemi, ikilik sayı, döndürülebilir mil ve teknik levha.')
}

async function controls(context) {
  const page = await open(context, 'dijital-sistemler/mantik')
  await openDrawing(page)
  const first = await snapshot(page)
  const timeline = page.locator('.guide-time')
  await timeline.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal((await snapshot(page)).position, 1)
  await page.keyboard.press('ArrowLeft')
  assert.deepEqual(await snapshot(page), first)
  assert.equal(new URL(page.url()).hash, '#/dijital-sistemler/mantik', 'Zaman çubuğunun okları kitabı çevirmemeli')

  const hotspot = page.locator('.guide-drawing [data-guide-step="3"]').first()
  await hotspot.focus()
  await page.keyboard.press('Enter')
  assert.equal((await snapshot(page)).position, 3, 'Şekil üzerinde klavyeyle evre seçimi')
  const selection = await snapshot(page)
  await page.locator('.guide-zoom').click()
  assert(await page.locator('dialog').evaluate(dialog => dialog.open))
  assert.deepEqual(await snapshot(page), selection, 'Büyütme aynı evreyi korur')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), false)
  assert(await page.locator('.guide-zoom').evaluate(button => button === document.activeElement), 'Büyütme sonrası odak')
  await seek(page, 0)
  await seek(page, 0.35)
  assert.equal((await snapshot(page)).svg, first.svg, 'Azaltılmış harekette ara çizim yerine ilk sabit evre')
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
  assert.deepEqual(await snapshot(page), paused, 'Duraklatınca konum, çizim ve ölçüm sabit kalır')
  await page.close()
  console.log('Klavye, şekil seçimi, büyütme, azaltılmış hareket ve oynatma duraklatma başarılı.')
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
    await openDrawing(page)
    assert.match((await snapshot(page)).reading, /1111.*15/, 'Teknik çizime geçince evre kalır')
    console.log('WebGL kapalı Chromium’da yazılım çizimi, azaltılmış hareket ve sabit SVG alternatifi doğrulandı.')
  } finally {
    await fallback.close()
  }
}

async function phone() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  const page = await open(context, 'dijital-sistemler/bit')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
  const canvas = await openModel(page)
  assert((await canvas.boundingBox()).y < 844, 'Telefonun ilk ekranında 3B sahne olmalı')
  const initial = await painted(canvas)
  const bounds = await canvas.boundingBox()
  const client = await context.newCDPSession(page)
  const start = { x: bounds.x + bounds.width * .46, y: bounds.y + bounds.height * .36 }
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + 71, y: start.y + 15 }] })
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  assert(!(await painted(canvas)).equals(initial), 'Telefon dokunuşuyla 3B sahne döner')
  await page.locator('.exhibit-switch').tap()
  await page.locator('.spread .guide-drawing').waitFor({ state: 'visible' })
  await page.locator('.guide-drawing [data-guide-step="3"]').tap()
  await page.waitForFunction(() => Number(document.querySelector('.guide-time').value) === 3)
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
  console.log('390×844 dokunmatik görünümde 3B döndürme, çizimden evre seçimi ve sayfa çevirme başarılı.')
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
  for (const [name, run] of [['Serbest uygulama', freeActivities], ['Anlatım kontrolleri', controls]]) {
    try { await run(desktop) } catch (error) { missedChecks.push(name + ' · ' + error.message.split('\n')[0]) }
  }
  await desktop.close()
  for (const [name, run] of [['3B sahneler', models], ['Otomatik oynatma', autoplay], ['Telefon', phone], ['WebGL olmadan çizim', software], ['Çevrimdışı açılış', offline]]) {
    try { await run() } catch (error) { missedChecks.push(name + ' · ' + error.message.split('\n')[0]) }
  }
  assert.deepEqual([...missedChecks, ...identicalScenes.map(key => key + ' · İlk müdahalenin çizimi değişmedi.'), ...errors], [], 'Tarayıcı doğrulaması')
} finally {
  await browser.close()
}
