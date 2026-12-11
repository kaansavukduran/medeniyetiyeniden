// Browser smoke test for a built and served book. It builds nothing itself.
//   npm run build && npx vite preview --port 4175
//   node scripts/smoke.mjs http://localhost:4175/ [--shots /path/to/dir]
// Needs Playwright with Chromium installed outside this project (it is not a dependency).
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const args = process.argv.slice(2)
const shotIndex = args.indexOf('--shots')
const shots = shotIndex >= 0 ? args[shotIndex + 1] : ''
const base = (args.find((arg, index) => !arg.startsWith('--') && (shotIndex < 0 || index !== shotIndex + 1)) || 'http://localhost:4175/').replace(/#.*$/, '')
let chromium
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'))
} catch {
  console.error('Playwright bulunamadı. Bu betik yalnızca Playwright ve Chromium kurulu bir makinede çalışır; projeye bağımlılık olarak eklenmez.')
  process.exit(2)
}
if (shots) mkdirSync(shots, { recursive: true })

const results = []
const errors = []
function check(name, ok, detail = '') {
  results.push({ name, ok })
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? ' · ' + detail : ''))
}
async function shot(page, name, fullPage = false) {
  if (shots) await page.screenshot({ path: join(shots, name + '.png'), fullPage })
}
async function open(browser, hash, options = {}) {
  const context = options.context ?? await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options.view })
  const page = await context.newPage()
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(base + (options.query ?? '') + hash)
  await page.waitForSelector(options.ready ?? '.spread', { timeout: 15000 })
  await page.waitForSelector('#loading', { state: 'hidden' })
  await page.waitForTimeout(300)
  return { context, page }
}
const key = page => page.evaluate(() => location.hash)
const settle = page => page.waitForFunction(() => !document.querySelector('.flip-layer'), null, { timeout: 5000 })
// The manual's tabs: switching must not move the strip or the document.
async function tabsHold(page) {
  return page.evaluate(async () => {
    const list = document.querySelector('.manual-tabs')
    const tabs = [...list.querySelectorAll('[role="tab"]')]
    const before = { top: list.getBoundingClientRect().top, scroll: scrollY }
    const moves = []
    for (const tab of [...tabs.slice(1), tabs[0]]) {
      tab.click()
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const panel = document.getElementById(tab.getAttribute('aria-controls'))
      const shown = tab.getAttribute('aria-selected') === 'true' && panel.classList.contains('is-active') && panel.textContent.trim().length > 0 &&
        getComputedStyle(panel).visibility === 'visible' && panel.getBoundingClientRect().height > 0
      moves.push({ tab: tab.textContent, top: Math.round(list.getBoundingClientRect().top - before.top), scroll: scrollY - before.scroll, shown })
    }
    return { count: tabs.length, moves }
  })
}

const browser = await chromium.launch()
try {
  // Desktop: the open book fits and turns.
  const { context, page } = await open(browser, '#/ilk-72-saat/gozlem')
  const fit = await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight])
  check('1440x900 has no document scroll', fit[0] <= fit[1], fit.join(' / '))
  const clean = await page.evaluate(() => ({
    details: document.querySelectorAll('details, summary').length,
    // The removed character's name, spelled so a repository search for it stays empty.
    removed: /a[i]on/i.test(document.documentElement.outerHTML),
  }))
  check('the book has no details or summary disclosure', clean.details === 0, String(clean.details))
  check('no element, attribute or text names the removed character', !clean.removed)
  const held = await tabsHold(page)
  check('switching the manual tabs keeps the strip and the document in place', held.count >= 4 && held.moves.every(move => move.top === 0 && move.scroll === 0 && move.shown),
    held.moves.map(move => move.tab + ' ' + move.top + '/' + move.scroll + (move.shown ? '' : ' empty')).join(', '))
  await page.focus('.manual-tab[aria-selected="true"]')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(400)
  const keyed = await page.evaluate(() => ({ tab: document.activeElement?.textContent, selected: document.activeElement?.getAttribute('aria-selected'), hash: location.hash, curl: !!document.querySelector('.flip-layer') }))
  check('ArrowRight inside the tab strip changes the tab and does not turn the page', keyed.tab === 'Kontroller' && keyed.selected === 'true' && keyed.hash === '#/ilk-72-saat/gozlem' && !keyed.curl,
    keyed.tab + ' · ' + keyed.hash)
  await page.keyboard.press('End')
  await page.keyboard.press('Home')
  check('Home returns to the steps tab', await page.evaluate(() => document.activeElement?.textContent === 'Adımlar' && document.activeElement.getAttribute('aria-selected') === 'true'))
  await page.waitForSelector('.spread .exhibit-canvas[data-renderer]')
  const flat = await page.evaluate(() => ({
    art: performance.getEntriesByType('resource').filter(entry => /\/art\/(?!fragaria)|\.webp/.test(entry.name)).map(entry => entry.name),
    images: [...document.querySelectorAll('#app img')].filter(image => !image.closest('.brand')).length,
    svgs: document.querySelectorAll('.spread svg').length,
    canvases: [...document.querySelectorAll('.spread canvas')].map(canvas => canvas.className),
    toggle: /Teknik çizim|Teknik levha|Saha sahnesi/.test(document.querySelector('.spread').textContent),
  }))
  check('the page shows no painted plate, sprite, picture or 2D drawing; its only canvas is the 3D scene',
    !flat.art.length && !flat.images && !flat.svgs && !flat.toggle && flat.canvases.join() === 'exhibit-canvas', JSON.stringify(flat))
  await page.click('[data-mode="free"]')
  check('the free practice has no 2D picture either; its only canvas is the 3D bench', await page.evaluate(() => !document.querySelector('.lesson-free canvas:not(.bench-canvas), .lesson-free svg, .lesson-free img')))
  // Kendin dene: the bench model replaces the guide scene, follows the controls and orbits without turning the page.
  const bench = page.locator('.lesson-free .bench-canvas[data-renderer]')
  await bench.waitFor({ state: 'visible', timeout: 8000 })
  const contexts = await page.evaluate(() => [...document.querySelectorAll('.spread canvas')].map(canvas => canvas.className).join())
  check('the bench model mounts and is the page\'s only live 3D canvas', contexts === 'exhibit-canvas bench-canvas' || contexts === 'bench-canvas exhibit-canvas', contexts)
  await page.waitForTimeout(300)
  const still = await bench.screenshot()
  await page.selectOption('.lesson-free #dial-0', '1')
  await page.waitForTimeout(700)
  const changed = await bench.screenshot()
  check('a control change redraws the bench model', !changed.equals(still))
  const area = await bench.boundingBox()
  const middle = { x: area.x + area.width / 2, y: area.y + area.height / 2 }
  await page.mouse.move(middle.x, middle.y)
  await page.mouse.down()
  for (let step = 1; step <= 6; step++) await page.mouse.move(middle.x - step * 24, middle.y + step * 4)
  await page.mouse.up()
  await page.waitForTimeout(150)
  const orbit = await page.evaluate(() => ({ hash: location.hash, curl: !!document.querySelector('.flip-layer') }))
  check('dragging the bench model orbits it and does not turn the page', orbit.hash === '#/ilk-72-saat/gozlem' && !orbit.curl && !(await bench.screenshot()).equals(changed), orbit.hash)
  await bench.focus()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(150)
  check('arrow keys on the focused bench model do not turn the page', (await key(page)) === '#/ilk-72-saat/gozlem', await key(page))
  await page.click('.lesson-free .quest-check')
  await page.waitForTimeout(150)
  const miss = await page.evaluate(() => ({ tone: document.querySelector('.lesson-free .quest-status')?.dataset.tone, cue: document.querySelector('.lesson-free .bench-cue')?.dataset.tone }))
  check('Dene on an unfinished task gives a hint and a small cue on the model', miss.tone === 'hint' && miss.cue === 'bad', JSON.stringify(miss))
  await page.click('[data-mode="guide"]')
  await page.waitForSelector('.guide-stage .exhibit-canvas[data-renderer]')
  check('returning to the guide closes the bench context', await page.locator('.bench-canvas').count() === 0)
  await page.click('[data-mode="free"]')
  await bench.waitFor({ state: 'visible', timeout: 8000 })
  await page.click('.lesson-free [data-branch="1"]')
  const record = await page.evaluate(() => {
    const dl = document.querySelector('.field-record')
    return !!dl && !dl.hidden && dl.textContent.includes('İkinci dalda') && document.querySelector('#dial-2').checked
  })
  check('the second branch fills in its close-up and field record and counts as the second trace', record)
  await page.click('.bench-reset')
  await shot(page, 'desktop-1440-first')

  const zone = await page.locator('.flip-zone-next').boundingBox()
  const start = { x: zone.x + zone.width - 4, y: zone.y + zone.height - 4 }
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  for (let step = 1; step <= 12; step++) await page.mouse.move(start.x - step * 40, start.y - step * 14)
  await page.waitForTimeout(120)
  const curl = await page.evaluate(() => {
    const back = document.querySelector('.flip-back')
    // The live leaf's 3D frame is copied into the turning sheet; the next page shows its empty 3D stage, never a hole.
    const copy = document.querySelector('.flip-front canvas.exhibit-canvas')
    const pixels = copy && copy.width ? copy.getContext('2d').getImageData(0, 0, copy.width, copy.height).data : []
    let painted = 0
    for (let i = 3; i < pixels.length; i += 4 * 97) if (pixels[i]) painted++
    const stage = document.querySelector('.flip-under .exhibit-surface')
    return { layer: !!document.querySelector('.flip-layer') && !!back && getComputedStyle(back).visibility === 'visible' && !!document.querySelector('.flip-back .leaf'),
      painted, stage: !!stage && stage.getBoundingClientRect().height > 150 && !/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(stage).backgroundColor) }
  })
  check('corner drag shows a real curl overlay mid-drag', curl.layer)
  check('the turning sheet carries the 3D frame and the next page shows its 3D stage frame', curl.painted > 50 && curl.stage, JSON.stringify(curl))
  await shot(page, 'desktop-mid-curl')
  for (let step = 13; step <= 22; step++) await page.mouse.move(start.x - step * 40, start.y - step * 10)
  await page.mouse.up()
  await settle(page)
  check('corner drag turns to the next page', (await key(page)) === '#/ilk-72-saat/su', await key(page))
  check('focus lands on the new title', await page.evaluate(() => document.activeElement?.tagName === 'H1'))

  check('a turned page opens on the steps tab', await page.evaluate(() => document.querySelector('.manual-tab[aria-selected="true"]')?.textContent === 'Adımlar'))
  await page.keyboard.press('ArrowRight')
  await settle(page)
  await page.waitForTimeout(100)
  check('ArrowRight turns the page', (await key(page)) === '#/ilk-72-saat/barinak', await key(page))
  await page.goBack()
  await settle(page)
  check('back button returns one page', (await key(page)) === '#/ilk-72-saat/su', await key(page))
  await context.close()

  // Changing the apparatus is recorded as practice. Viewing the worked example alone is not.
  const quest = await open(browser, '#/cark-makine/disli-orani')
  await shot(quest.page, 'gears-before')
  check('the gear lesson opens with a playable example', await quest.page.locator('.guide-player').isVisible())
  await quest.page.click('[data-mode="free"]')
  check('the apparatus opens with all dials available', await quest.page.locator('.bench-controls :disabled').count() === 0)
  await quest.page.focus('#dial-0')
  await quest.page.keyboard.press('ArrowRight')
  await shot(quest.page, 'gears-after')
  await quest.page.reload()
  await quest.page.waitForSelector('#loading', { state: 'hidden' })
  await quest.page.click('#toc-button')
  const dialog = await quest.page.evaluate(() => {
    const panel = document.querySelector('#toc-panel')
    return {
      open: !panel.hidden && document.querySelector('#toc-button').getAttribute('aria-expanded') === 'true',
      focusInside: panel.contains(document.activeElement),
      lists: panel.querySelectorAll('.page-list').length,
      pages: panel.querySelectorAll('.page-list a').length,
      chapters: panel.querySelectorAll('.chapter-group').length,
      bookTop: document.querySelector('.spread').getBoundingClientRect().top,
    }
  })
  check('the contents open as an overlay with focus inside and every chapter\'s pages listed', dialog.open && dialog.focusInside && dialog.lists === dialog.chapters && dialog.pages >= 41,
    dialog.chapters + ' bölüm, ' + dialog.pages + ' sayfa')
  const solved = await quest.page.locator('.page-list a[href$="cark-makine/disli-orani"] .page-dot.is-solved').count()
  const tally = await quest.page.locator('.chapter-group.current .chapter-progress').innerText()
  check('the contents remember actual free practice after reload', solved === 1, 'bölüm ' + tally.replace(/\s+/g, ' '))
  await shot(quest.page, 'toc-open')
  await quest.page.keyboard.press('Escape')
  const closed = await quest.page.evaluate(top => document.querySelector('#toc-panel').hidden && document.activeElement?.id === 'toc-button' &&
    document.querySelector('.spread').getBoundingClientRect().top === top, dialog.bookTop)
  check('Escape closes the contents and returns focus to its button; the book never moved', closed)
  await quest.context.close()

  // Phone: the quest starts on the first screen and nothing scrolls sideways.
  const phone = await open(browser, '#/cark-makine/disli-orani', { view: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } })
  const layout = await phone.page.evaluate(() => ({
    task: document.querySelector('.guide-play').getBoundingClientRect().bottom,
    wide: document.documentElement.scrollWidth - innerWidth,
  }))
  check('390x844 shows the playback controls on the first screen', layout.task < 844, 'top ' + Math.round(layout.task))
  check('390x844 has no horizontal scroll', layout.wide <= 0, String(layout.wide))
  await shot(phone.page, 'mobile-390-first')
  await shot(phone.page, 'mobile-390-full', true)
  await phone.page.evaluate(() => document.querySelector('.manual-tabs').scrollIntoView({ block: 'center' }))
  await phone.page.waitForTimeout(200)
  const phoneTabs = await tabsHold(phone.page)
  check('390x844 tab switching keeps the strip and the scroll position', phoneTabs.moves.every(move => move.top === 0 && move.scroll === 0 && move.shown),
    phoneTabs.moves.map(move => move.tab + ' ' + move.top + '/' + move.scroll).join(', '))
  const tapTarget = await phone.page.evaluate(() => Math.min(...[...document.querySelectorAll('.manual-tab')].map(tab => tab.getBoundingClientRect().height)))
  check('390x844 tabs are at least 44 px tall', tapTarget >= 44, String(tapTarget))
  // Kendin dene on a phone: the model runs almost edge to edge, its signs stay legible and apart, the cue sits in the bar.
  await phone.page.click('[data-mode="free"]')
  const phoneBench = phone.page.locator('.lesson-free .bench-canvas[data-renderer]')
  await phoneBench.waitFor({ state: 'visible', timeout: 8000 })
  await phoneBench.scrollIntoViewIfNeeded()
  await phone.page.waitForTimeout(400)
  const wide = await phone.page.evaluate(() => {
    const canvas = document.querySelector('.lesson-free .bench-canvas')
    return { width: Math.round(canvas.closest('.bench-stage').getBoundingClientRect().width), font: Number(canvas.dataset.textPx), overlaps: Number(canvas.dataset.textOverlaps) }
  })
  check('390x844 the Kendin dene model is at least 340 px wide', wide.width >= 340, wide.width + ' px')
  check('390x844 the model\'s signs have letters of at least 11 px and do not cover each other', wide.font >= 11 && wide.overlaps === 0, JSON.stringify(wide))
  await phone.page.click('.lesson-free .quest-check')
  await phone.page.waitForTimeout(150)
  const cue = await phone.page.evaluate(() => {
    const note = document.querySelector('.lesson-free .bench-cue').getBoundingClientRect()
    const model = document.querySelector('.lesson-free .bench-canvas').getBoundingClientRect()
    return { tone: document.querySelector('.lesson-free .bench-cue').dataset.tone, apart: note.top >= model.bottom - .5 || note.bottom <= model.top + .5 }
  })
  check('390x844 the task cue shows in the stage bar, outside the model', cue.tone === 'bad' && cue.apart, JSON.stringify(cue))
  await phone.context.close()

  // Phone page curl: the turning sheet is the visible part of the page and carries the live 3D frame;
  // the page underneath shows its own model's first frame instead of an empty stage.
  const curler = await open(browser, '#/ilk-72-saat/su', { view: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } })
  await curler.page.waitForSelector('.guide-stage .exhibit-canvas[data-renderer]')
  await curler.page.locator('.guide-stage').evaluate(stage => stage.scrollIntoView({ block: 'center' }))
  await curler.page.waitForTimeout(2200)
  const stageBox = await curler.page.locator('.guide-stage').boundingBox()
  const edge = await curler.page.locator('.flip-zone-next').boundingBox()
  const touch = await curler.context.newCDPSession(curler.page)
  const from = { x: edge.x + edge.width - 4, y: stageBox.y + stageBox.height * .55 }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] })
  for (let step = 1; step <= 6; step++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x - step * 14, y: from.y }] })
  await curler.page.waitForTimeout(150)
  const leaf = await curler.page.evaluate(() => {
    const painted = canvas => {
      if (!canvas || !canvas.width) return 0
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      let count = 0
      for (let i = 3; i < data.length; i += 4 * 97) if (data[i]) count++
      return count
    }
    const front = document.querySelector('.flip-front canvas.exhibit-canvas')
    const page = document.querySelector('.flip-page').getBoundingClientRect()
    const box = front.getBoundingClientRect()
    const centre = { x: box.left + box.width / 2 - page.left, y: box.top + box.height / 2 - page.top }
    const points = [...document.querySelector('.flip-front').style.clipPath.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map(m => ({ x: +m[1], y: +m[2] }))
    let inside = false
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const a = points[i], b = points[j]
      if ((a.y > centre.y) !== (b.y > centre.y) && centre.x < (b.x - a.x) * (centre.y - a.y) / (b.y - a.y) + a.x) inside = !inside
    }
    return { front: painted(front), shown: inside, under: painted(document.querySelector('.flip-under .exhibit-surface canvas')), wide: document.documentElement.scrollWidth - innerWidth, scroll: Math.round(scrollY) }
  })
  check('390x844 the turning sheet carries the live 3D frame where the reader sees it', leaf.front > 50 && leaf.shown && leaf.wide <= 0, JSON.stringify(leaf))
  check('390x844 the page under the curl shows its model\'s first frame', leaf.under > 50, JSON.stringify(leaf))
  await shot(curler.page, 'mobile-mid-curl')
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await curler.context.close()

  // Turned before the idle moment that draws the neighbours' frames (here it never comes, as on a busy phone):
  // the curl asks the live scene for the frame there and then.
  const hastyContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await hastyContext.addInitScript(() => { window.requestIdleCallback = () => 0 })
  const hasty = await open(browser, '#/ilk-72-saat/su', { context: hastyContext })
  await hasty.page.waitForSelector('.guide-stage .exhibit-canvas[data-renderer="webgl2"]')
  await hasty.page.locator('.guide-stage').evaluate(stage => stage.scrollIntoView({ block: 'center' }))
  const hastyStage = await hasty.page.locator('.guide-stage').boundingBox()
  const hastyEdge = await hasty.page.locator('.flip-zone-next').boundingBox()
  const hastyTouch = await hasty.context.newCDPSession(hasty.page)
  const hastyFrom = { x: hastyEdge.x + hastyEdge.width - 4, y: hastyStage.y + hastyStage.height * .55 }
  await hastyTouch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [hastyFrom] })
  for (let step = 1; step <= 6; step++) await hastyTouch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: hastyFrom.x - step * 14, y: hastyFrom.y }] })
  await hasty.page.waitForTimeout(150)
  const under = await hasty.page.evaluate(() => {
    const canvas = document.querySelector('.flip-under .exhibit-surface canvas')
    if (!canvas || !canvas.width) return 0
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    let count = 0
    for (let i = 3; i < data.length; i += 4 * 97) if (data[i]) count++
    return count
  })
  check('390x844 a page turned at once still shows the next model under the curl', under > 50, 'painted ' + under)
  await shot(hasty.page, 'mobile-hasty-curl')
  await hastyTouch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await hasty.context.close()

  // A fresh night page carries the river plan over; the handoff note says so (Android CI reads it).
  const night = await open(browser, '#/ilk-72-saat/ilk-gece')
  await night.page.click('[data-mode="free"]')
  const note = await night.page.locator('.camp-handoff').innerText()
  check('the night handoff note lists the exit of the carried-over plan', note.includes('Çıkış · Güney sahanlığı'))
  await night.context.close()

  // The camp board works from its two button rows alone: move the exit, try the rain, read the hint.
  const camp = await open(browser, '#/ilk-72-saat/barinak')
  await camp.page.click('[data-mode="free"]')
  await camp.page.click('[data-piece="exit"]')
  await camp.page.click('[data-site="E"]')
  await camp.page.click('.camp-rain')
  const board = await camp.page.evaluate(() => ({
    exit: document.querySelector('[data-piece="exit"]').textContent,
    flooded: [...document.querySelectorAll('.camp-site[data-flooded]')].map(site => site.dataset.site).join(''),
    issue: document.querySelector('.camp-site[data-issue]')?.dataset.site,
    status: document.querySelector('.camp-board .quest-status').textContent,
    pictures: document.querySelectorAll('.camp-board canvas:not(.bench-canvas), .camp-board svg, .camp-board img').length,
    model: !!document.querySelector('.camp-board .bench-canvas[data-renderer]'),
  }))
  check('the camp board moves pieces, floods sites and explains the problem; its picture is the 3D model, not a painted map',
    board.exit === 'Çıkış · E' && board.flooded === 'AE' && board.issue === 'E' && board.status.length > 10 && !board.pictures && board.model, JSON.stringify(board))
  await camp.page.click('.camp-reset')
  await camp.context.close()

  // Live motion: a bench whose state moves (the gear pair) keeps drawing with no input while it can be
  // seen, and stops in a hidden tab, under reduced motion, once closed and when scrolled off screen.
  const benchFrames = page => page.evaluate(() => Number(document.querySelector('.lesson-free .bench-canvas')?.dataset.frames || 0))
  const drawn = async (page, ms = 800) => {
    const first = await benchFrames(page)
    await page.waitForTimeout(ms)
    return (await benchFrames(page)) - first
  }
  const gears = await open(browser, '#/cark-makine/disli-orani', { view: { reducedMotion: 'no-preference' } })
  await gears.page.click('[data-mode="free"]')
  const gearBench = gears.page.locator('.lesson-free .bench-canvas[data-renderer]')
  await gearBench.waitFor({ state: 'visible', timeout: 8000 })
  await gears.page.waitForSelector('.lesson-free .bench-canvas[data-live="on"]', { timeout: 5000 })
  const motionA = await gearBench.screenshot()
  const runFrames = await drawn(gears.page)
  const motionB = await gearBench.screenshot()
  check('a live bench keeps moving with no input', runFrames >= 8 && !motionA.equals(motionB), runFrames + ' kare / 0,8 s')
  await gears.page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await gears.page.waitForTimeout(150)
  const hiddenFrames = await drawn(gears.page)
  await gears.page.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const backFrames = await drawn(gears.page)
  check('a live bench stops drawing while the tab is hidden and goes on when it is shown', hiddenFrames === 0 && backFrames >= 8, hiddenFrames + ' / ' + backFrames)
  await gears.page.emulateMedia({ reducedMotion: 'reduce' })
  await gears.page.waitForTimeout(150)
  const reducedFrames = await drawn(gears.page, 1000)
  const reducedState = await gearBench.getAttribute('data-live')
  const reducedA = await gearBench.screenshot()
  await gears.page.waitForTimeout(400)
  const reducedSame = reducedA.equals(await gearBench.screenshot())
  check('under reduced motion a live bench draws no frame without input', reducedFrames === 0 && reducedSame && reducedState === 'held', reducedFrames + ' · ' + reducedState)
  await gears.page.emulateMedia({ reducedMotion: 'no-preference' })
  check('the bench moves again once reduced motion is lifted', (await drawn(gears.page)) >= 8)
  const closedCanvas = await gearBench.elementHandle()
  await gears.page.click('[data-mode="guide"]')
  await gears.page.waitForSelector('.guide-stage .exhibit-canvas[data-renderer]')
  const closedBefore = await closedCanvas.evaluate(canvas => Number(canvas.dataset.frames))
  await gears.page.waitForTimeout(800)
  const closedAfter = await closedCanvas.evaluate(canvas => ({ frames: Number(canvas.dataset.frames), attached: canvas.isConnected }))
  check('a closed bench draws nothing more', !closedAfter.attached && closedAfter.frames === closedBefore, JSON.stringify(closedAfter))
  await gears.context.close()
  // On a phone the live debi stream draws at most about 30 frames a second, and nothing once scrolled away.
  const stream = await open(browser, '#/atolye-su-gucu/debi', { view: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' } })
  await stream.page.click('[data-mode="free"]')
  const streamBench = stream.page.locator('.lesson-free .bench-canvas[data-renderer]')
  await streamBench.waitFor({ state: 'visible', timeout: 8000 })
  await streamBench.evaluate(canvas => canvas.scrollIntoView({ block: 'center' }))
  await stream.page.waitForSelector('.lesson-free .bench-canvas[data-live="on"]', { timeout: 5000 })
  const phoneFrames = await drawn(stream.page, 1000)
  check('390x844 a live bench moves on its own at no more than about 30 frames a second', phoneFrames >= 6 && phoneFrames <= 36, phoneFrames + ' kare / s')
  const away = await streamBench.evaluate(canvas => {
    // Scroll whichever box holds the page so the model leaves the screen, down if there is room, up otherwise.
    for (const to of [1e6, 0]) {
      for (let node = canvas.parentElement; node; node = node.parentElement) if (node.scrollHeight > node.clientHeight + 4) node.scrollTop = to
      scrollTo(0, to)
      const box = canvas.getBoundingClientRect()
      if (box.bottom <= 0 || box.top >= innerHeight) return true
    }
    return false
  })
  await stream.page.waitForTimeout(200)
  const awayFrames = await drawn(stream.page)
  check('390x844 a live bench scrolled off screen draws nothing', away && awayFrames === 0, away + ' · ' + awayFrames)
  await stream.context.close()

  // Design system (1.10.0): the self-hosted typefaces really render Turkish text, both colour themes keep every
  // visible text readable, and a phone never scrolls sideways in either theme.
  for (const scheme of ['light', 'dark']) {
    for (const width of [1440, 390]) {
      const phoneView = width < 940 ? { viewport: { width, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}
      const look = await open(browser, '#/cark-makine/disli-orani', { view: { colorScheme: scheme, ...phoneView } })
      const label = scheme + ' ' + width + ' px'
      if (scheme === 'dark') {
        // Emulated after load too, as the device would switch while the book is open.
        await look.page.emulateMedia({ colorScheme: 'dark' })
      }
      const theme = await look.page.evaluate(() => ({
        bg: getComputedStyle(document.body).backgroundColor,
        scheme: getComputedStyle(document.documentElement).colorScheme,
        leaf: getComputedStyle(document.querySelector('.spread .leaf')).backgroundColor,
      }))
      const expected = scheme === 'dark' ? { bg: 'rgb(20, 26, 22)', leaf: 'rgb(28, 36, 31)' } : { bg: 'rgb(243, 236, 219)', leaf: 'rgb(250, 246, 236)' }
      check(label + ': the page uses the ' + scheme + ' tokens', theme.bg === expected.bg && theme.leaf === expected.leaf && theme.scheme === scheme, JSON.stringify(theme))
      if (scheme === 'light' && width === 1440) {
        const fonts = await look.page.evaluate(async () => {
          await document.fonts.ready
          const sample = 'ğüşıöçİĞŞ'
          await Promise.all(['400 17px "Source Serif 4"', '700 17px "Source Serif 4"', '600 14px "IBM Plex Sans Condensed"'].map(font => document.fonts.load(font, sample)))
          const faces = [...document.fonts].filter(face => /Source Serif 4|IBM Plex Sans Condensed/.test(face.family))
          const loaded = faces.filter(face => face.status === 'loaded').map(face => face.family.replace(/"/g, '') + ' ' + face.weight + ' ' + face.style + ' ' + (/U\+0*100-/i.test(face.unicodeRange) ? 'latin-ext' : 'latin'))
          // A canvas measures the sample with the web font and with the fallback alone: equal widths would mean fallback.
          const ctx = document.createElement('canvas').getContext('2d')
          const width = font => { ctx.font = font; return ctx.measureText(sample + ' ' + sample.toUpperCase()).width }
          return {
            loaded,
            serif: document.fonts.check('400 17px "Source Serif 4"', sample) && Math.abs(width('400 17px "Source Serif 4", serif') - width('400 17px serif')) > 1,
            label: document.fonts.check('600 14px "IBM Plex Sans Condensed"', sample) && Math.abs(width('600 14px "IBM Plex Sans Condensed", sans-serif') - width('600 14px sans-serif')) > 1,
            body: getComputedStyle(document.querySelector('.spread .lead')).fontFamily,
            tab: getComputedStyle(document.querySelector('.spread .manual-tab')).fontFamily,
            heading: document.querySelector('.spread h1').textContent,
          }
        })
        const need = ['Source Serif 4 400 normal latin', 'Source Serif 4 400 normal latin-ext', 'Source Serif 4 700 normal latin', 'Source Serif 4 700 normal latin-ext',
          'IBM Plex Sans Condensed 600 normal latin', 'IBM Plex Sans Condensed 600 normal latin-ext']
        check('Turkish text (ğüşıöçİĞŞ) renders in Source Serif 4 and IBM Plex Sans Condensed, not a fallback', need.every(face => fonts.loaded.includes(face)) && fonts.serif && fonts.label &&
          /^"?Source Serif 4/.test(fonts.body) && /^"?IBM Plex Sans Condensed/.test(fonts.tab), JSON.stringify({ missing: need.filter(face => !fonts.loaded.includes(face)), serif: fonts.serif, label: fonts.label, body: fonts.body }))
      }
      // Open Kendin dene with a part card, so the card, the stage bar and the quest are measured too.
      await look.page.click('.spread [data-mode="free"]')
      await look.page.locator('.spread .bench-modes button').first().waitFor({ state: 'visible', timeout: 8000 })
      const readable = []
      for (const view of [1, 2, 3]) {
        await look.page.evaluate(index => document.querySelectorAll('.spread .bench-modes button')[index].click(), view)
        await look.page.waitForSelector(['', '.spread .bench-parts .part-chip', '.spread .bench-bom .bom', '.spread .bench-build .build-step'][view], { timeout: 8000 })
        if (view === 1) await look.page.evaluate(() => document.querySelector('.spread .part-chip').click())
        await look.page.waitForTimeout(200)
        readable.push(await look.page.evaluate(() => {
          const channel = value => { value /= 255; return value <= .03928 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4 }
          const parse = text => (text.match(/[\d.]+/g) || []).map(Number)
          const lum = ([r, g, b]) => .2126 * channel(r) + .7152 * channel(g) + .0722 * channel(b)
          const ground = element => {
            for (let node = element; node; node = node.parentElement) {
              const colour = parse(getComputedStyle(node).backgroundColor)
              if (colour.length === 3 || (colour.length === 4 && colour[3] >= .9)) return colour
            }
            return parse(getComputedStyle(document.body).backgroundColor)
          }
          const fails = []
          let lowest = 99
          for (const element of document.querySelectorAll('.top, .spread .leaf:not(.is-face) *')) {
            const own = [...element.childNodes].some(node => node.nodeType === 3 && node.textContent.trim())
            if (!own || element.closest('[hidden], :disabled, .sr-only, .flip-stage, canvas')) continue
            const box = element.getBoundingClientRect()
            const style = getComputedStyle(element)
            if (!box.width || !box.height || style.visibility === 'hidden' || Number(style.opacity) < 1) continue
            const fg = parse(style.color), bg = ground(element)
            const [high, low] = [lum(fg), lum(bg)].sort((a, b) => b - a)
            const ratio = (high + .05) / (low + .05)
            const size = parseFloat(style.fontSize), bold = Number(style.fontWeight) >= 700
            const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5
            lowest = Math.min(lowest, ratio)
            if (ratio < need) fails.push(element.className + ' "' + element.textContent.trim().slice(0, 24) + '" ' + ratio.toFixed(2))
          }
          return { lowest: Number(lowest.toFixed(2)), fails: fails.slice(0, 6) }
        }))
      }
      check(label + ': every visible text meets WCAG AA contrast in the Parçalar, Malzeme and Montaj views', readable.every(view => !view.fails.length),
        'lowest ' + readable.map(view => view.lowest).join(' / ') + ' ' + readable.flatMap(view => view.fails).join(' | '))
      if (width < 940) {
        const overflow = await look.page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        check(label + ': no horizontal scroll with the Montaj view open', overflow <= 0, String(overflow))
      }
      await shot(look.page, 'theme-' + scheme + '-' + width)
      await look.context.close()
    }
  }

  // The old sprite preview route is gone; the query string opens the book as usual.
  const old = await open(browser, '', { query: '?atlas=1' })
  check('?atlas=1 no longer opens a sprite preview', await old.page.evaluate(() => !document.querySelector('.atlas-preview') && !!document.querySelector('.spread h1')))
  await old.context.close()
} finally {
  await browser.close()
}
check('no console errors', errors.length === 0, errors.slice(0, 3).join(' | '))
const failed = results.filter(result => !result.ok).length
console.log(failed ? failed + ' / ' + results.length + ' failed' : 'all ' + results.length + ' checks passed')
process.exit(failed ? 1 : 0)
