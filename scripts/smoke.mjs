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
  // Chapter 1 pages show a turnable 3D figure instead of the painted plate and the 2D model.
  await page.waitForSelector('.fig3d.is-ready', { timeout: 10000 })
  const mounted = await page.evaluate(() => ({
    live: !!document.querySelector('.fig3d-stage svg[data-live] [data-name]'),
    plate: !!document.querySelector('.plate-canvas'),
    model: !!document.querySelector('canvas.model'),
    readout: document.querySelector('.fig3d-readout')?.textContent ?? '',
  }))
  check('the gozlem figure mounts without the 2D plate or model', mounted.live && !mounted.plate && !mounted.model, mounted.readout)
  const turnOf = () => page.evaluate(() => window.__isoTurn.get().turn)
  const stage = await page.locator('.fig3d-stage').boundingBox()
  const before = await turnOf()
  await page.mouse.move(stage.x + stage.width * 0.3, stage.y + stage.height * 0.5)
  await page.mouse.down()
  for (let step = 1; step <= 8; step++) await page.mouse.move(stage.x + stage.width * 0.3 + step * 20, stage.y + stage.height * 0.5)
  await page.mouse.up()
  await page.waitForTimeout(700)
  const dragged = await turnOf()
  check('dragging the figure turns the object, not the page', Math.abs(dragged - before) > 20 && (await key(page)) === '#/ilk-72-saat/gozlem' && !(await page.evaluate(() => !!document.querySelector('.flip-layer'))),
    Math.round(before) + '° -> ' + Math.round(dragged) + '°')
  await page.focus('.fig3d-stage')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(700)
  const keyedTurn = await turnOf()
  check('ArrowRight on the focused figure turns the object, not the page', Math.abs(keyedTurn - dragged) > 5 && (await key(page)) === '#/ilk-72-saat/gozlem', Math.round(keyedTurn) + '°')
  await page.click('.quest-check')
  check('a wrong observation gives a hint', await page.locator('.quest-status[data-tone="hint"]').count() === 1)
  await page.focus('#dial-0')
  await page.keyboard.press('ArrowRight')
  await page.focus('#dial-1')
  await page.keyboard.press('ArrowRight')
  await page.click('.branch-target >> nth=1')
  const record = await page.evaluate(() => {
    const dl = document.querySelector('.field-record')
    return !!dl && !dl.hidden && dl.textContent.includes('İkinci dalda') && document.querySelector('#dial-2').checked
  })
  check('the second branch fills in its close-up and field record and counts as the second trace', record)
  await page.click('.quest-check')
  await page.waitForTimeout(1200)
  const follows = await page.evaluate(() => window.__isoTurn.get())
  check('the observation quest solves and the figure follows the bench', await page.locator('.bench.quest-done').count() === 1 && follows.seen === 11 && follows.meaning === 11 && follows.gauge > 9,
    JSON.stringify({ seen: follows.seen, meaning: follows.meaning, gauge: follows.gauge }))
  await shot(page, 'desktop-1440-solved')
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
    return !!document.querySelector('.flip-layer') && !!back && getComputedStyle(back).visibility === 'visible' && !!document.querySelector('.flip-under .fig3d-stage svg, .flip-back .leaf')
  })
  check('corner drag shows a real curl overlay mid-drag', curl)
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

  // A quest can be failed, then solved, and the contents remember it.
  const quest = await open(browser, '#/cark-makine/disli-orani')
  const painted = await quest.page.evaluate(() => !document.querySelector('.fig3d') && document.querySelector('.plate-canvas')?.width > 300 && !!document.querySelector('canvas.model'))
  check('pages without a figure keep the painted plate and the 2D model', painted)
  await shot(quest.page, 'gears-before')
  await quest.page.click('.quest-check')
  check('a wrong answer gives a hint', await quest.page.locator('.quest-status[data-tone="hint"]').count() === 1)
  await quest.page.focus('#dial-0')
  await quest.page.keyboard.press('ArrowRight')
  await quest.page.keyboard.press('ArrowRight')
  const values = await quest.page.evaluate(() => [...document.querySelectorAll('.bench-controls input')].map(input => input.value))
  await quest.page.click('.quest-check')
  check('giriş 16, çıkış 24, 6 tur solves the gear quest', await quest.page.locator('.bench.quest-done').count() === 1, values.join(', '))
  await quest.page.waitForTimeout(700)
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
  check('the contents show the quest solved after reload', solved === 1, 'bölüm ' + tally.replace(/\s+/g, ' '))
  await shot(quest.page, 'toc-open')
  await quest.page.keyboard.press('Escape')
  const closed = await quest.page.evaluate(top => document.querySelector('#toc-panel').hidden && document.activeElement?.id === 'toc-button' &&
    document.querySelector('.spread').getBoundingClientRect().top === top, dialog.bookTop)
  check('Escape closes the contents and returns focus to its button; the book never moved', closed)
  await quest.context.close()

  // Phone: the quest starts on the first screen and nothing scrolls sideways.
  const phone = await open(browser, '#/cark-makine/disli-orani', { view: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } })
  const layout = await phone.page.evaluate(() => ({
    task: document.querySelector('.quest-task').getBoundingClientRect().top,
    wide: document.documentElement.scrollWidth - innerWidth,
  }))
  check('390x844 shows the quest task on the first screen', layout.task < 844, 'top ' + Math.round(layout.task))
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
  await phone.context.close()

  // Phone on a figure page: the quest task is still on the first screen.
  const phoneFigure = await open(browser, '#/ilk-72-saat/gozlem', { view: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } })
  await phoneFigure.page.waitForSelector('.fig3d.is-ready', { timeout: 10000 })
  const phoneLayout = await phoneFigure.page.evaluate(() => ({ task: document.querySelector('.quest-task').getBoundingClientRect().top, wide: document.documentElement.scrollWidth - innerWidth }))
  check('390x844 figure page shows the quest task on the first screen and no horizontal scroll', phoneLayout.task < 844 && phoneLayout.wide <= 0, 'top ' + Math.round(phoneLayout.task) + ', ' + phoneLayout.wide)
  await shot(phoneFigure.page, 'mobile-390-figure-first')
  await phoneFigure.context.close()

  // Reduced motion: the figure does not drift.
  const calm = await open(browser, '#/ilk-72-saat/su', { view: { reducedMotion: 'reduce' } })
  await calm.page.waitForSelector('.fig3d.is-ready', { timeout: 10000 })
  await calm.page.waitForTimeout(1200)
  check('under reduced motion the figure holds still', await calm.page.evaluate(() => window.__isoTurn.get().turn) === 0)
  await calm.context.close()

  // A fresh night page carries the river plan over; the handoff note says so (Android CI reads it).
  const night = await open(browser, '#/ilk-72-saat/ilk-gece')
  const note = await night.page.locator('.camp-handoff').innerText()
  check('the night handoff note lists the exit of the carried-over plan', note.includes('Çıkış · Güney sahanlığı'))
  await night.context.close()

  // The atlas preview is a separate lazy chunk.
  const preview = await open(browser, '', { query: '?atlas=1', ready: '.atlas-preview canvas' })
  const sheets = await preview.page.locator('.atlas-sheet').count()
  check('?atlas=1 shows the one shipped 192 px guide sheet, Baykuş Ömer', sheets === 1 && (await preview.page.locator('.atlas-sheet h2').first().innerText()).includes('Ömer') && (await preview.page.locator('.atlas-sheet h2').first().innerText()).includes('192'))
  await shot(preview.page, 'atlas')
  await preview.context.close()
} finally {
  await browser.close()
}
check('no console errors', errors.length === 0, errors.slice(0, 3).join(' | '))
const failed = results.filter(result => !result.ok).length
console.log(failed ? failed + ' / ' + results.length + ' failed' : 'all ' + results.length + ' checks passed')
process.exit(failed ? 1 : 0)
