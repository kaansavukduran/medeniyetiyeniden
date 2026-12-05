import './style.css'
import { atlas } from './atlas'
import { campOf, entries, href, indexOfKey, leafMarkup, navigation, pagerMarkup } from './book'
import { connectCamp } from './camp-board'
import { artBase, connectPlate, loadPlate, preloadPlates, sheetOf, type PlateHandle, type Sprites } from './plate'
import { decodeProgress, markSolved, storageKey } from './state'
import { connectTurner } from './turning'
import type { Flip, FlipDirection } from './flip'
import { connectLab } from './workbench'

declare const __BOOK_VERSION__: string

const app = document.querySelector<HTMLDivElement>('#app')!
const loading = document.querySelector<HTMLDivElement>('#loading')!
const loadBar = document.querySelector<HTMLElement>('#load-progress')!
const loadStatus = document.querySelector<HTMLParagraphElement>('#load-status')!
const loadRetry = document.querySelector<HTMLButtonElement>('#load-retry')!
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const spreadLayout = matchMedia('(min-width: 940px)')
const sprites: Sprites = { aion: new Image(), omer: new Image() }
const releases = 'https://github.com/kaansavukduran/medeniyetiyeniden/releases'
const atlasMode = new URLSearchParams(location.search).get('atlas') === '1'

let stored: string | null = null
try { stored = localStorage.getItem(storageKey) } catch { /* private storage can be disabled */ }
const progress = decodeProgress(stored)
let activeIndex = -1
let booting = false
let flip: Flip | undefined
let plate: PlateHandle | undefined
let cleanups: (() => void)[] = []
let pendingTarget = -1
let pendingMode: HistoryMode = 'push'
let book: HTMLElement
let toc: HTMLDetailsElement

type HistoryMode = 'push' | 'replace' | 'none'

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)) } catch { /* reading remains available */ }
}

function shell() {
  const base = import.meta.env.BASE_URL
  app.innerHTML =
    '<a class="skip" href="#main-content">İçeriğe geç</a>' +
    '<header class="top"><div class="top-inner"><a class="brand" href="' + href(0) + '"><img src="' + base + 'art/fragaria-128.png" width="26" height="26" alt="">' +
    '<span class="brand-studio">Fragaria Interactive</span></a><p class="book-title">Medeniyeti Yeniden İnşa Etme El Kitabı</p>' +
    '<details id="toc" class="toc"><summary>İçindekiler</summary><div class="toc-panel"><ol class="chapters"></ol></div></details>' +
    '<nav class="downloads" aria-label="Kitap ve indirmeler"><a href="' + base + 'el-kitabi.pdf" target="_blank" rel="noopener"><span class="wide-only">Teknik&nbsp;</span>PDF</a>' +
    '<a href="' + releases + '" target="_blank" rel="noopener">İndir</a><span class="version">v' + __BOOK_VERSION__ + '</span></nav></div></header>' +
    '<main id="main-content" tabindex="-1"><div class="book"></div></main>'
  book = app.querySelector<HTMLElement>('.book')!
  toc = app.querySelector<HTMLDetailsElement>('#toc')!
}

function solvedAt(index: number) {
  return progress.solved.includes(entries[index].key)
}

function refreshToc() {
  app.querySelector<HTMLElement>('.chapters')!.innerHTML = navigation(entries[activeIndex], progress)
}

/** A leaf that is taller than the page scrolls inside itself; a soft paper fade marks more below. */
function connectScrollHint(leaf: HTMLElement) {
  const body = leaf.querySelector<HTMLElement>('.leaf-body')!
  const update = () => leaf.classList.toggle('has-more', body.scrollTop + body.clientHeight < body.scrollHeight - 4)
  body.addEventListener('scroll', update, { passive: true })
  body.addEventListener('toggle', update, true)
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : undefined
  observer?.observe(body)
  for (const child of body.children) observer?.observe(child)
  update()
  cleanups.push(() => observer?.disconnect())
}

function connectWalkthrough(root: HTMLElement, index: number) {
  const { page } = entries[index]
  const panel = root.querySelector<HTMLDetailsElement>('.walkthrough')!
  const line = panel.querySelector<HTMLElement>('.guide-line')!
  const previousStep = panel.querySelector<HTMLButtonElement>('.guide-back')!
  const playSteps = panel.querySelector<HTMLButtonElement>('.guide-play')!
  const nextStep = panel.querySelector<HTMLButtonElement>('.guide-next')!
  const steps = [...root.querySelectorAll<HTMLLIElement>('.manual-steps li')]
  let current = 0
  let timer = 0
  const pause = () => {
    window.clearInterval(timer)
    timer = 0
    playSteps.textContent = 'Oynat'
  }
  const show = () => {
    const last = current === steps.length - 1
    line.textContent = (current + 1) + ' / ' + steps.length + ' · ' + page.card.steps[current]
    previousStep.disabled = current === 0
    nextStep.disabled = last
    if (last) pause()
    steps.forEach((item, step) => item.toggleAttribute('data-guide-current', panel.open && step === current))
    if (panel.open) plate?.demonstrate(current)
  }
  panel.addEventListener('toggle', () => {
    if (!panel.open) pause()
    show()
  })
  previousStep.addEventListener('click', () => { pause(); current--; show() })
  nextStep.addEventListener('click', () => { pause(); current++; show() })
  playSteps.addEventListener('click', () => {
    if (timer) return pause()
    if (current === steps.length - 1) current = 0
    show()
    playSteps.textContent = 'Duraklat'
    timer = window.setInterval(() => {
      if (!panel.isConnected || !panel.open) return pause()
      current++
      show()
    }, 4600)
  })
  cleanups.push(pause)
}

function connectQuest(root: HTMLElement, index: number) {
  const { page, key } = entries[index]
  // quest progress: begin
  const solved = solvedAt(index)
  const onSolved = () => {
    if (!markSolved(progress, key)) return
    save()
    refreshToc()
  }
  // quest progress: end
  const onChecked = (ok: boolean) => plate?.react(ok ? 'success' : 'retry')
  const onWork = () => plate?.work()
  const camp = campOf(page)
  if (camp) {
    connectCamp(root.querySelector<HTMLElement>('.camp-board')!, camp, { image: sprites[page.guide ?? 'aion'], sheet: sheetOf(page) }, {
      saved: progress.camp?.[camp], stock: progress.camp?.stock, solved, onSolved, onChecked, onWork, persist: draft => {
        progress.camp = progress.camp ?? {}
        progress.camp[camp] = draft
        save()
      },
    })
  } else {
    connectLab(root.querySelector<HTMLElement>('.bench')!, page.lab as Parameters<typeof connectLab>[1], { solved, onSolved, onChecked, onWork, saveStock: stock => {
      progress.camp = progress.camp ?? {}
      progress.camp.stock = stock
      save()
    } })
  }
}

function teardown() {
  flip?.destroy()
  flip = undefined
  plate?.stop()
  plate = undefined
  cleanups.forEach(cleanup => cleanup())
  cleanups = []
}

function render(index: number, setFocus: boolean) {
  teardown()
  const double = spreadLayout.matches
  const { page } = entries[index]
  book.innerHTML = '<div class="spread ' + (double ? 'is-double' : 'is-single') + '">' +
    (double ? leafMarkup(index, 'notes') + leafMarkup(index, 'play') : leafMarkup(index, 'single')) + '</div>' + pagerMarkup(index)
  document.title = page.title + ' · Medeniyeti Yeniden İnşa'
  refreshToc()
  const spread = book.querySelector<HTMLElement>('.spread')!
  plate = connectPlate(page, spread.querySelector<HTMLCanvasElement>('.plate-canvas')!, sprites)
  // The page curl shows the neighbours' banners; have their illustrations decoded by then.
  preloadPlates([index - 1, index + 1].filter(near => near >= 0 && near < entries.length).map(near => entries[near].page))
  connectQuest(spread, index)
  connectWalkthrough(spread, index)
  if (double) spread.querySelectorAll<HTMLElement>('.leaf').forEach(connectScrollHint)
  flip = connectTurner({
    spread, index, sprites,
    double: () => spreadLayout.matches,
    reducedMotion: () => motion.matches,
    solved: solvedAt,
    target: direction => pendingTarget >= 0 ? pendingTarget : index + direction,
    land: target => land(target, pendingMode, true),
  })
  if (setFocus) {
    if (!double) window.scrollTo(0, 0)
    app.querySelector('h1')!.focus({ preventScroll: true })
  }
}

function land(index: number, mode: HistoryMode, focus: boolean) {
  pendingTarget = -1
  pendingMode = 'push'
  activeIndex = index
  const hash = href(index)
  if (location.hash !== hash) {
    if (mode === 'push') history.pushState(null, '', hash)
    else history.replaceState(null, '', hash)
  }
  progress.lastPage = entries[index].key
  save()
  render(index, focus)
}

/** Turn to any entry: adjacent pages curl once, farther jumps curl once and land on the target. */
function navigate(index: number, mode: HistoryMode) {
  if (index < 0 || index >= entries.length) return
  toc.open = false
  if (index === activeIndex) {
    app.querySelector<HTMLElement>('h1')?.focus()
    return
  }
  if (!flip || flip.busy()) {
    if (!flip?.busy()) land(index, mode, true)
    return
  }
  pendingTarget = index
  pendingMode = mode
  const direction: FlipDirection = index > activeIndex ? 1 : -1
  void flip.turn(direction).then(done => {
    if (!done && pendingTarget === index) land(index, mode, true)
  })
}

function route() {
  if (!location.hash.startsWith('#/')) return
  const index = indexOfKey(location.hash.slice(2))
  if (index < 0) land(activeIndex, 'replace', false)
  else if (index !== activeIndex) navigate(index, 'none')
}

function setLoad(done: number, total: number) {
  loadBar.setAttribute('aria-valuemax', String(total))
  loadBar.setAttribute('aria-valuenow', String(done))
  loadBar.style.setProperty('--load', String(done / total))
  const lit = Math.round(done / total * loadBar.children.length)
  ;[...loadBar.children].forEach((segment, index) => segment.classList.toggle('is-lit', index < lit))
}

function reveal() {
  app.hidden = false
  if (motion.matches) {
    loading.hidden = true
    return
  }
  loading.classList.add('is-leaving')
  app.classList.add('is-arriving')
  window.setTimeout(() => {
    loading.hidden = true
    loading.classList.remove('is-leaving')
    app.classList.remove('is-arriving')
  }, 320)
}

async function start() {
  if (booting) return
  booting = true
  loadRetry.hidden = true
  loadBar.hidden = false
  loadStatus.textContent = 'Kitap hazırlanıyor…'
  try {
    const names = atlasMode ? Object.keys(sprites) as (keyof Sprites)[] : [...new Set(entries.map(({ page }) => page.guide ?? 'aion'))]
    const total = names.length + 1
    let done = 0
    setLoad(0, total)
    await Promise.all(names.map(async name => {
      const sprite = sprites[name]
      sprite.src = artBase + atlas[name].file + '?v=' + __BOOK_VERSION__
      await sprite.decode()
      setLoad(++done, total)
    }))
    // The first page's illustration is part of the first screen; a failed one falls back to the drawn scene.
    if (!atlasMode && entries.length) {
      const address = location.hash.startsWith('#/') ? location.hash.slice(2) : progress.lastPage
      await loadPlate(entries[Math.max(0, indexOfKey(address))].page)
    }
    if (atlasMode) {
      const { mountAtlasPreview } = await import('./atlas-preview')
      mountAtlasPreview(app, sprites)
    } else {
      if (!entries.length) throw new Error('Kitap sayfaları bulunamadı.')
      shell()
      // Lay the book out under the loading screen so the curl measures real page sizes.
      app.hidden = false
      const address = location.hash.startsWith('#/') ? location.hash.slice(2) : progress.lastPage
      land(Math.max(0, indexOfKey(address)), 'replace', false)
    }
    setLoad(total, total)
    reveal()
  } catch {
    loadBar.hidden = true
    loadStatus.textContent = 'Kitap açılırken bir sorun oluştu.'
    loadRetry.hidden = false
  } finally {
    booting = false
  }
}

app.addEventListener('click', event => {
  const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a')
  if (anchor?.classList.contains('skip')) {
    event.preventDefault()
    app.querySelector<HTMLElement>('#main-content')!.focus()
  } else if (anchor?.getAttribute('href')?.startsWith('#/') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault()
    navigate(indexOfKey(anchor.hash.slice(2)), 'push')
  } else if (toc?.open && !(event.target as HTMLElement).closest('.toc')) {
    toc.open = false
  }
})
// Pager corners lift the paper corner they stand for while they have focus or the pointer.
const hintFor = (target: EventTarget | null) => {
  const corner = (target as HTMLElement | null)?.closest?.('.corner')
  return corner ? (corner.classList.contains('corner-next') ? 1 : -1) : 0
}
app.addEventListener('focusin', event => flip?.hint(hintFor(event.target)))
app.addEventListener('focusout', () => flip?.hint(0))
app.addEventListener('mouseover', event => flip?.hint(hintFor(event.target)))
window.addEventListener('keydown', event => {
  if (app.hidden || atlasMode || !book || event.defaultPrevented) return
  if (event.key === 'Escape' && toc.open) {
    toc.open = false
    toc.querySelector('summary')!.focus()
    return
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || toc.open) return
  if ((event.target as HTMLElement | null)?.closest('.activity, input, textarea, select, [contenteditable]')) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  const target = activeIndex + (event.key === 'ArrowLeft' ? -1 : 1)
  if (target < 0 || target >= entries.length) return
  event.preventDefault()
  navigate(target, 'push')
})
window.addEventListener('hashchange', () => {
  if (!app.hidden && book) route()
})
spreadLayout.addEventListener?.('change', () => {
  if (book && activeIndex >= 0) render(activeIndex, false)
})
document.querySelector('#build-version')!.textContent = 'v' + __BOOK_VERSION__
loadRetry.addEventListener('click', () => void start())
void start()

// Offline copy for the web build only: never in development, never inside the Tauri shells.
if (import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !('__TAURI_INTERNALS__' in window)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js?v=' + encodeURIComponent(__BOOK_VERSION__), { scope: './' }).catch(() => undefined)
  })
}
