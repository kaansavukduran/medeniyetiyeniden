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

const browser = await chromium.launch()
try {
  // Desktop: the open book fits and turns.
  const { context, page } = await open(browser, '#/ilk-72-saat/gozlem')
  const fit = await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight])
  check('1440x900 has no document scroll', fit[0] <= fit[1], fit.join(' / '))
  const plate = await page.evaluate(() => performance.getEntriesByType('resource').some(entry => entry.name.includes('/art/atlas/river.webp')) &&
    document.querySelector('.plate-canvas').width > 300)
  check('the scene banner shows the illustrated river plate', plate)
  await page.click('.branch-target >> nth=1')
  const record = await page.evaluate(() => {
    const dl = document.querySelector('.field-record')
    return !!dl && !dl.hidden && dl.textContent.includes('İkinci dalda') && document.querySelector('#dial-2').checked
  })
  check('the second branch opens its close-up and field record and counts as the second trace', record)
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
    return !!document.querySelector('.flip-layer') && !!back && getComputedStyle(back).visibility === 'visible' && !!document.querySelector('.flip-under .plate-canvas, .flip-back .leaf')
  })
  check('corner drag shows a real curl overlay mid-drag', curl)
  await shot(page, 'desktop-mid-curl')
  for (let step = 13; step <= 22; step++) await page.mouse.move(start.x - step * 40, start.y - step * 10)
  await page.mouse.up()
  await settle(page)
  check('corner drag turns to the next page', (await key(page)) === '#/ilk-72-saat/su', await key(page))
  check('focus lands on the new title', await page.evaluate(() => document.activeElement?.tagName === 'H1'))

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
  await quest.page.click('#toc > summary')
  const solved = await quest.page.locator('.page-list a[href$="cark-makine/disli-orani"] .page-dot.is-solved').count()
  const tally = await quest.page.locator('.chapter-group.current .chapter-progress').innerText()
  check('the contents show the quest solved after reload', solved === 1, 'bölüm ' + tally.replace(/\s+/g, ' '))
  await shot(quest.page, 'toc-open')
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
  await phone.context.close()

  // A fresh night page carries the river plan over; the handoff note says so (Android CI reads it).
  const night = await open(browser, '#/ilk-72-saat/ilk-gece')
  await night.page.click('.camp-handoff > summary')
  const note = await night.page.locator('.camp-handoff').innerText()
  check('the night handoff note lists the exit of the carried-over plan', note.includes('Çıkış · Güney sahanlığı'))
  await night.context.close()

  // The atlas preview is a separate lazy chunk.
  const preview = await open(browser, '', { query: '?atlas=1', ready: '.atlas-preview canvas' })
  const sheets = await preview.page.locator('.atlas-sheet').count()
  check('?atlas=1 shows both shipped 192 px guide sheets', sheets === 2 && (await preview.page.locator('.atlas-sheet h2').first().innerText()).includes('192'))
  await shot(preview.page, 'atlas')
  await preview.context.close()
} finally {
  await browser.close()
}
check('no console errors', errors.length === 0, errors.slice(0, 3).join(' | '))
const failed = results.filter(result => !result.ok).length
console.log(failed ? failed + ' / ' + results.length + ' failed' : 'all ' + results.length + ' checks passed')
process.exit(failed ? 1 : 0)
