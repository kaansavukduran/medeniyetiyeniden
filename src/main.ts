import './style.css'
import { atlas } from './atlas'
import { campOf, entries, href, indexOfKey, leafMarkup, navigation, pagerMarkup } from './book'
import { connectCamp } from './camp-board'
import { artBase, connectPlate, loadPlate, preloadPlates, type PlateHandle, type Sprites } from './plate'
import { decodeProgress, markSolved, storageKey } from './state'
import { connectTurner } from './turning'
import type { Flip, FlipDirection } from './flip'
import { connectLab } from './workbench'
import { hasFigure, loadFigure, mountFigure, preloadFigures, type FigureHandle } from './figure3d'

declare const __BOOK_VERSION__: string

const app = document.querySelector<HTMLDivElement>('#app')!
const loading = document.querySelector<HTMLDivElement>('#loading')!
const loadBar = document.querySelector<HTMLElement>('#load-progress')!
const loadStatus = document.querySelector<HTMLParagraphElement>('#load-status')!
const loadRetry = document.querySelector<HTMLButtonElement>('#load-retry')!
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const spreadLayout = matchMedia('(min-width: 940px)')
const sprites: Sprites = { omer: new Image() }
const releases = 'https://github.com/kaansavukduran/medeniyetiyeniden/releases'
const atlasMode = new URLSearchParams(location.search).get('atlas') === '1'

let stored: string | null = null
try { stored = localStorage.getItem(storageKey) } catch { /* private storage can be disabled */ }
const progress = decodeProgress(stored)
let activeIndex = -1
let booting = false
let flip: Flip | undefined
let plate: PlateHandle | undefined
let figure: FigureHandle | undefined
let cleanups: (() => void)[] = []
let pendingTarget = -1
let pendingMode: HistoryMode = 'push'
let book: HTMLElement
let tocButton: HTMLButtonElement
let tocPanel: HTMLElement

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
    '<div class="toc"><button id="toc-button" class="toc-button" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="toc-panel">İçindekiler</button>' +
    '<div id="toc-panel" class="toc-panel" role="dialog" aria-label="İçindekiler" tabindex="-1" hidden><ol class="chapters"></ol></div></div>' +
    '<nav class="downloads" aria-label="Kitap ve indirmeler"><a href="' + base + 'el-kitabi.pdf" target="_blank" rel="noopener"><span class="wide-only">Teknik&nbsp;</span>PDF</a>' +
    '<a href="' + releases + '" target="_blank" rel="noopener">İndir</a><span class="version">v' + __BOOK_VERSION__ + '</span></nav></div></header>' +
    '<main id="main-content" tabindex="-1"><div class="book"></div></main>'
  book = app.querySelector<HTMLElement>('.book')!
  tocButton = app.querySelector<HTMLButtonElement>('#toc-button')!
  tocPanel = app.querySelector<HTMLElement>('#toc-panel')!
  tocButton.addEventListener('click', () => (tocPanel.hidden ? openToc() : closeToc(true)))
  // Focus that leaves the overlay (Tab past its last link) closes it.
  tocPanel.addEventListener('focusout', event => {
    const next = event.relatedTarget as Node | null
    if (next && !tocPanel.contains(next) && next !== tocButton) closeToc(false)
  })
}

const tocOpen = () => !!tocPanel && !tocPanel.hidden

/** The contents are an overlay over the book: it never moves the page beneath. */
function openToc() {
  tocPanel.hidden = false
  tocButton.setAttribute('aria-expanded', 'true')
  const current = tocPanel.querySelector<HTMLElement>('.page-list a[aria-current="page"]')
  if (current) {
    current.focus({ preventScroll: true })
    // Bring the open page into view inside the panel only.
    tocPanel.scrollTop = Math.max(0, current.offsetTop - tocPanel.clientHeight / 2)
  } else tocPanel.focus({ preventScroll: true })
}

function closeToc(returnFocus: boolean) {
  if (!tocOpen()) return
  tocPanel.hidden = true
  tocButton.setAttribute('aria-expanded', 'false')
  if (returnFocus) tocButton.focus({ preventScroll: true })
}

function solvedAt(index: number) {
  return progress.solved.includes(entries[index].key)
}

function refreshToc() {
  app.querySelector<HTMLElement>('.chapters')!.innerHTML = navigation(entries[activeIndex], progress)
}

/**
 * A box that is taller than its space scrolls inside itself; a soft paper fade on `marker` marks
 * more below. Used for the right leaf and for the manual's tab panel on the left leaf.
 */
function connectScrollHint(marker: HTMLElement, body: HTMLElement) {
  const update = () => marker.classList.toggle('has-more', body.scrollTop + body.clientHeight < body.scrollHeight - 4)
  body.addEventListener('scroll', update, { passive: true })
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : undefined
  observer?.observe(body)
  for (const child of body.children) observer?.observe(child)
  update()
  cleanups.push(() => observer?.disconnect())
  return update
}

/**
 * The manual's tab strip: roving tabindex, arrows, Home and End. The panel area keeps its place,
 * so nothing around it moves when the reader switches tabs. Every page opens on "Adımlar".
 */
function connectTabs(root: HTMLElement, double: boolean) {
  const list = root.querySelector<HTMLElement>('.manual-tabs')
  if (!list) return
  const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
  const panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
  const stage = root.querySelector<HTMLElement>('.tab-stage')!
  const frame = root.querySelector<HTMLElement>('.tab-frame')!
  const hint = double ? connectScrollHint(frame, stage) : undefined
  const select = (index: number, focus: boolean) => {
    const top = list.getBoundingClientRect().top
    tabs.forEach((tab, number) => {
      const on = number === index
      tab.setAttribute('aria-selected', String(on))
      tab.tabIndex = on ? 0 : -1
      panels[number].classList.toggle('is-active', on)
    })
    stage.scrollTop = 0
    if (focus) tabs[index].focus({ preventScroll: true })
    // Single page: the strip stays where the reader saw it, whatever the new panel's height.
    if (!double) {
      const shift = list.getBoundingClientRect().top - top
      if (Math.abs(shift) > .5) window.scrollBy(0, shift)
    }
    hint?.()
  }
  tabs.forEach((tab, index) => tab.addEventListener('click', () => select(index, false)))
  list.addEventListener('keydown', event => {
    const current = tabs.indexOf(document.activeElement as HTMLButtonElement)
    if (current < 0 || event.altKey || event.ctrlKey || event.metaKey) return
    const last = tabs.length - 1
    const next = event.key === 'ArrowRight' ? (current === last ? 0 : current + 1)
      : event.key === 'ArrowLeft' ? (current === 0 ? last : current - 1)
        : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1
    if (next < 0) return
    event.preventDefault()
    select(next, true)
  })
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
  const onChecked = (ok: boolean) => {
    plate?.react(ok ? 'success' : 'retry')
    figure?.react(ok)
  }
  const onWork = () => plate?.work()
  const onValues = (values: number[]) => figure?.set(values)
  const camp = campOf(page)
  const card = root.querySelector<HTMLElement>('.fig3d')
  if (card && hasFigure(key)) {
    // The figure mirrors the bench; a click on one of its parts presses the matching button.
    figure = mountFigure(card, key, [], {
      reducedMotion: () => motion.matches,
      paused: () => !!flip?.busy(),
      onPick: name => {
        const button = camp ? root.querySelector<HTMLButtonElement>('.camp-site[data-site="' + name + '"]')
          : root.querySelectorAll<HTMLButtonElement>('.branch-target')[name === 'branch2' ? 1 : 0]
        button?.click()
      },
    })
  }
  if (camp) {
    connectCamp(root.querySelector<HTMLElement>('.camp-board')!, camp, {
      saved: progress.camp?.[camp], stock: progress.camp?.stock, solved, onSolved, onChecked, onWork, onValues, persist: draft => {
        progress.camp = progress.camp ?? {}
        progress.camp[camp] = draft
        save()
      },
    })
  } else {
    connectLab(root.querySelector<HTMLElement>('.bench')!, page.lab as Parameters<typeof connectLab>[1], { solved, onSolved, onChecked, onWork, onValues, saveStock: stock => {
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
  figure?.destroy()
  figure = undefined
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
  const banner = spread.querySelector<HTMLCanvasElement>('.plate-canvas')
  plate = banner ? connectPlate(page, banner, sprites) : undefined
  // The page curl shows the neighbours' banners or figures; have them ready by then.
  const near = [index - 1, index + 1].filter(other => other >= 0 && other < entries.length).map(other => entries[other])
  preloadPlates(near.filter(other => !hasFigure(other.key)).map(other => other.page))
  preloadFigures(near.map(other => other.key))
  connectQuest(spread, index)
  connectTabs(spread, double)
  if (double) {
    const play = spread.querySelector<HTMLElement>('.leaf-play')!
    connectScrollHint(play, play.querySelector<HTMLElement>('.leaf-body')!)
  }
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
  closeToc(false)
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
    // Only Baykuş Ömer has a sheet; pages without a guide show the scene alone.
    const names = atlasMode ? Object.keys(sprites) as (keyof Sprites)[]
      : [...new Set(entries.map(({ page }) => page.guide).filter((name): name is keyof Sprites => !!name))]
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
      const first = entries[Math.max(0, indexOfKey(address))]
      if (hasFigure(first.key)) await loadFigure(first.key).catch(() => undefined)
      else await loadPlate(first.page)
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
  } else if (tocOpen() && !(event.target as HTMLElement).closest('.toc')) {
    closeToc(false)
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
  if (event.key === 'Escape' && tocOpen()) {
    event.preventDefault()
    closeToc(true)
    return
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || tocOpen()) return
  // Arrows inside the manual's tab strip, the quest and form fields belong to them, not to the page turn.
  if ((event.target as HTMLElement | null)?.closest('[role="tablist"], .activity, .fig3d-stage, input, textarea, select, [contenteditable]')) return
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
