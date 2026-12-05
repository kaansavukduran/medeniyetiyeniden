import './style.css'
import { chapters, plannedChapters, type Chapter, type Page } from './content'
import { drawScene, sceneNames, sceneWidth, sceneHeight } from './scene'
import { decodeProgress, markSolved, storageKey } from './state'
import { campMarkup, connectCamp } from './camp-board'
import { labMarkup, connectLab } from './workbench'
import { trackDrag } from './drag'
import { curriculum, nextRoutes } from './curriculum'

declare const __BOOK_VERSION__: string

const app = document.querySelector<HTMLDivElement>('#app')!
const loading = document.querySelector<HTMLDivElement>('#loading')!
const loadProgress = document.querySelector<HTMLProgressElement>('#load-progress')!
const loadStatus = document.querySelector<HTMLParagraphElement>('#load-status')!
const loadRetry = document.querySelector<HTMLButtonElement>('#load-retry')!
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const guides = { aion: new Image(), omer: new Image() }
const spriteFor = (page: Page) => guides[page.guide ?? 'aion']
const releases = 'https://github.com/kaansavukduran/medeniyetiyeniden/releases'
const entries = chapters.flatMap(chapter => chapter.pages.map(page => ({ chapter, page, key: chapter.id + '/' + page.id })))

let stored: string | null = null
try { stored = localStorage.getItem(storageKey) } catch { /* private storage can be disabled */ }
let progress = decodeProgress(stored)
let activeIndex = 0
let frameRequest = 0
let sceneObserver: ResizeObserver | undefined
let booting = false

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)) } catch { /* reading remains available */ }
}

const escape = (value: string) => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]!))
const href = (index: number) => '#/' + entries[index].key
const arrow = (backward = false) => backward ? '←' : '→'
function navigation(current: Chapter, page: Page) {
  return plannedChapters.map((name, index) => {
    const chapter = chapters[index]
    const number = String(index + 1).padStart(2, '0')
    if (!chapter) return '<li class="planned"><span class="chapter-number">' + number + '</span><span>' + escape(name) + '</span><span class="pending" aria-label="Hazırlanıyor">·</span></li>'
    const target = entries.findIndex(entry => entry.chapter === chapter)
    // quest progress: begin
    const done = chapter.pages.filter(candidate => progress.solved.includes(chapter.id + '/' + candidate.id)).length
    const tally = done === chapter.pages.length ? '<span class="chapter-progress is-complete" aria-label="Tamamlandı">✓</span>'
      : '<span class="chapter-progress"><span class="sr-only">Tamamlanan </span>' + done + ' / ' + chapter.pages.length + '</span>'
    // quest progress: end
    const pages = chapter === current ? '<ol class="page-list">' + chapter.pages.map(candidate => {
      const entry = entries.findIndex(value => value.page === candidate)
      const solved = progress.solved.includes(chapter.id + '/' + candidate.id) // quest progress
      return '<li><a href="' + href(entry) + '"' + (candidate === page ? ' aria-current="page"' : '') + '><span class="page-dot' + (solved ? ' is-solved' : '') + '" aria-hidden="true"></span><span>' + escape(candidate.title) + (solved ? '<span class="sr-only"> · tamamlandı</span>' : '') + '</span></a></li>'
    }).join('') + '</ol>' : ''
    return '<li class="chapter-group' + (chapter === current ? ' current' : '') + '"><a class="chapter-link" href="' + href(target) + '"><span class="chapter-number">' + number + '</span><span>' + escape(chapter.title) + '</span>' + tally + '</a>' + pages + '</li>'
  }).join('')
}

function chapterRouteMarkup(chapter: Chapter) {
  const route = curriculum[chapter.id]
  if (!route) return ''
  const links = (keys: string[]) => keys.map(id => {
    const index = entries.findIndex(entry => entry.chapter.id === id)
    return index < 0 ? '' : '<a href="' + href(index) + '">' + escape(entries[index].chapter.title) + '</a>'
  }).filter(Boolean).join(', ')
  const prerequisites = links(route.prerequisites)
  const next = links(nextRoutes(chapter.id))
  return '<details class="chapter-route"><summary>Bölüm yol haritası</summary><dl>' +
    (prerequisites ? '<dt>Önce öğren</dt><dd>' + prerequisites + '</dd>' : '') +
    '<dt>Kuracağın düzen</dt><dd>' + escape(route.result) + '</dd><dt>Bakım</dt><dd>' + escape(route.upkeep) + '</dd>' +
    (next ? '<dt>Sonraki uygulamalar</dt><dd>' + next + '</dd>' : '') + '</dl></details>'
}

function sourceMarkup(page: Page) {
  const link = (source: { label: string; url: string }) => '<a href="' + escape(source.url) + '" target="_blank" rel="noopener noreferrer">' + escape(source.label) + ' <span aria-hidden="true">↗</span></a>'
  const links = page.sources?.length ? '<ul class="source-list">' + page.sources.map(source => '<li>' + link(source) + '</li>').join('') + '</ul>' : ''
  const history = page.history ? '<details class="history"><summary>Tarihten bir not</summary><p>' + escape(page.history.text) + '</p><p class="source-list">' + link(page.history.source) + '</p></details>' : ''
  return history + (links ? '<details><summary>Kaynaklar</summary>' + links + '</details>' : '')
}

function diagramsMarkup(page: Page) {
  return (page.diagrams ?? []).map(diagram => '<figure class="technical-diagram"><img src="' + import.meta.env.BASE_URL +
    'art/diagrams/' + escape(diagram.image) + '" alt="' + escape(diagram.caption) + '" loading="lazy" width="620" height="92"></figure>').join('')
}

const spreadLayout = matchMedia('(min-width: 940px)')

function connectScene(page: Page, canvas: HTMLCanvasElement) {
  const viewport = canvas.parentElement!
  const figure = viewport.parentElement!
  const world = document.createElement('canvas')
  world.width = sceneWidth
  world.height = sceneHeight
  const screen = canvas.getContext('2d')!
  // Keep at least the guide and the subject in view on narrow, low-density screens.
  const centers: Partial<Record<Page['theme'], number>> = { river: 346, shelter: 442, fire: 436, supplies: 408, field: 388, watermill: 388 }
  const center = centers[page.theme] ?? 380
  const minimumView = 520
  let visible = 0
  let crop = 0
  const blit = () => {
    if (visible) screen.drawImage(world, crop, 0, visible, sceneHeight, 0, 0, canvas.width, canvas.height)
  }
  const resize = () => {
    const dpr = window.devicePixelRatio || 1
    const pixels = Math.floor(viewport.clientWidth * dpr)
    if (!pixels) return
    const scale = Math.max(1, Math.floor(pixels / sceneWidth))
    visible = Math.min(sceneWidth, Math.max(minimumView, Math.floor(pixels / scale)))
    crop = Math.max(0, Math.min(sceneWidth - visible, center - Math.floor(visible / 2)))
    const width = Math.min(pixels, visible * scale)
    const height = Math.max(1, Math.round(sceneHeight * width / visible))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    canvas.style.width = width / dpr + 'px'
    canvas.style.height = height / dpr + 'px'
    figure.style.setProperty('--illustration-width', canvas.style.width)
    screen.imageSmoothingEnabled = false
    blit()
  }
  const draw = (result: 'idle' | 'success' | 'retry', elapsed = 0) => {
    drawScene(world, page, spriteFor(page), result, elapsed)
    blit()
  }
  draw('idle')
  resize()
  sceneObserver = new ResizeObserver(resize)
  sceneObserver.observe(viewport)

  return () => {
    cancelAnimationFrame(frameRequest)
    if (motion.matches) {
      draw('success')
      return
    }
    const start = performance.now()
    const animate = (time: number) => {
      if (!canvas.isConnected) return
      if (motion.matches) {
        draw('success')
        return
      }
      const elapsed = time - start
      draw('success', elapsed)
      if (elapsed < 560) frameRequest = requestAnimationFrame(animate)
    }
    frameRequest = requestAnimationFrame(animate)
  }
}

function render(index: number, setFocus: boolean) {
  cancelAnimationFrame(frameRequest)
  sceneObserver?.disconnect()
  const { chapter, page } = entries[index]
  const { lab } = page
  const camp = lab === 'camp' || lab === 'night' ? (lab === 'camp' ? 'practice' : 'transfer') : undefined
  const inChapter = chapter.pages.indexOf(page) + 1
  const chapterIndex = chapters.indexOf(chapter)
  const prior = index > 0 ? '<a class="pager-link drag-handle" draggable="false" rel="prev" href="' + href(index - 1) + '"><span aria-hidden="true">' + arrow(true) + '</span> Önceki sayfa</a>' : ''
  const next = index + 1 < entries.length ? '<a class="pager-link next drag-handle" draggable="false" rel="next" href="' + href(index + 1) + '">' +
    (entries[index + 1].chapter === chapter ? 'Sonraki sayfa' : 'Sonraki bölüm') + ' <span aria-hidden="true">' + arrow() + '</span></a>' : ''
  const scene = inChapter === 1 ?
    '<figure class="scene"><div class="scene-viewport"><canvas id="scene" width="' + sceneWidth + '" height="' + sceneHeight + '" aria-hidden="true"></canvas></div><figcaption><span class="location">' + escape(sceneNames[page.theme]) + '</span><span class="voice">' + escape(page.story) + '</span></figcaption></figure>'
    : ''
  const labContent = lab === 'camp' || lab === 'night' ? campMarkup(lab === 'camp' ? 'practice' : 'transfer') : labMarkup(lab)
  app.innerHTML =
    '<a class="skip" href="#main-content">İçeriğe geç</a>' +
    '<header class="top"><div class="top-inner"><a class="brand" href="' + href(0) + '"><img src="' + import.meta.env.BASE_URL + 'art/fragaria-128.png" width="26" height="26" alt=""><span>Fragaria Interactive</span></a><nav class="downloads" aria-label="Kitap ve indirmeler"><a href="' + import.meta.env.BASE_URL + 'el-kitabi.pdf" target="_blank" rel="noopener">Teknik PDF</a><a href="' + releases + '" target="_blank" rel="noopener">İndir</a><span class="version">v' + __BOOK_VERSION__ + '</span></nav></div></header>' +
    '<div class="shell"><div class="book-tools"><p class="book-brand">Medeniyeti Yeniden İnşa Etme El Kitabı</p><details id="toc" class="toc"><summary>İçindekiler</summary><ol class="chapters">' + navigation(chapter, page) + '</ol></details></div>' +
    '<main id="main-content" tabindex="-1"><div class="spread"><section class="leaf leaf-notes"><div class="context"><a href="' + href(entries.findIndex(entry => entry.chapter === chapter)) + '">' + String(chapterIndex + 1).padStart(2, '0') + ' · ' + escape(chapter.title) + '</a><span>' + inChapter + ' / ' + chapter.pages.length + '</span></div>' +
    '<h1 tabindex="-1">' + escape(page.title) + '</h1><p class="lead">' + escape(page.lesson) + '</p>' +
    '<a class="secondary camp-jump" href="#duzenek">Düzeneğe geç</a>' +
    '<section class="manual-steps" aria-labelledby="steps-title"><h2 id="steps-title">Uygulama adımları</h2><p class="materials"><strong>Gerekenler</strong> ' + escape(page.card.materials) + '</p><ol>' +
    page.card.steps.map(step => '<li>' + escape(step) + '</li>').join('') + '</ol></section>' +
    '<section class="reading" aria-label="Teknik ayrıntılar ve tarih"><details><summary>Kontroller ve durma koşulu</summary><div class="card-body"><dl><dt>Çalışan düzende gözleyeceğin şey</dt><dd>' + escape(page.card.measure) +
    '</dd><dt>Sorun çıkarsa</dt><dd>' + escape(page.card.troubleshoot) + '</dd><dt>Durma koşulu</dt><dd>' + escape(page.card.stop) + '</dd></dl>' + diagramsMarkup(page) + '</div></details>' +
    (inChapter === 1 ? chapterRouteMarkup(chapter) : '') + sourceMarkup(page) + '</section></section>' +
    '<section class="leaf leaf-play" id="duzenek" tabindex="-1" aria-label="Kurulmuş örnek ve düzenek">' +
    '<section class="example"><h2>Kurulmuş örnek</h2><p>' + escape(page.example) + '</p></section>' +
    '<section class="activity" aria-label="Gösterim ve serbest deneme">' +
    '<div class="guide-demo"><button class="secondary guide-show" type="button" aria-expanded="false" aria-controls="guide-steps">Adımları göster</button>' +
    '<div class="guide-steps" id="guide-steps" hidden><canvas class="guide-face" width="128" height="128" aria-hidden="true"></canvas><div><p class="guide-line" role="status"></p>' +
    '<div class="form-actions"><button class="secondary guide-back" type="button">Önceki adım</button><button class="secondary guide-play" type="button">Oynat</button><button class="secondary guide-next" type="button">Sonraki adım</button></div></div></div></div>' +
    labContent + '</section>' + scene +
    '</section></div><nav class="pager" aria-label="Sayfa çevir"><div>' + prior + '</div><div>' + next + '</div></nav></main></div>'
  document.title = page.title + ' · Medeniyeti Yeniden İnşa'
  const sceneCanvas = app.querySelector<HTMLCanvasElement>('#scene')
  const react = sceneCanvas ? connectScene(page, sceneCanvas) : undefined
  const show = app.querySelector<HTMLButtonElement>('.guide-show')!
  const guidePanel = app.querySelector<HTMLElement>('.guide-steps')!
  const line = guidePanel.querySelector<HTMLElement>('.guide-line')!
  const previousStep = guidePanel.querySelector<HTMLButtonElement>('.guide-back')!
  const playSteps = guidePanel.querySelector<HTMLButtonElement>('.guide-play')!
  const nextStep = guidePanel.querySelector<HTMLButtonElement>('.guide-next')!
  const face = guidePanel.querySelector('canvas')!.getContext('2d')!
  const steps = [...app.querySelectorAll<HTMLLIElement>('.manual-steps li')]
  let currentStep = 0
  let timer = 0
  function pauseSteps() {
    window.clearInterval(timer)
    timer = 0
    playSteps.textContent = 'Oynat'
  }
  function showStep() {
    const guide = spriteFor(page)
    face.clearRect(0, 0, 128, 128)
    face.imageSmoothingEnabled = false
    face.drawImage(guide, (currentStep === steps.length - 1 ? 2 : currentStep % 2) * 128, 0, 128, 128, 0, 0, 128, 128)
    line.textContent = (currentStep + 1) + ' / ' + steps.length + ' · ' + page.card.steps[currentStep]
    previousStep.disabled = currentStep === 0
    nextStep.disabled = currentStep === steps.length - 1
    if (nextStep.disabled) pauseSteps()
    steps.forEach((item, index) => item.toggleAttribute('data-guide-current', !guidePanel.hidden && index === currentStep))
    if (!guidePanel.hidden) react?.()
  }
  show.addEventListener('click', () => {
    guidePanel.hidden = !guidePanel.hidden
    if (guidePanel.hidden) pauseSteps()
    show.setAttribute('aria-expanded', String(!guidePanel.hidden))
    show.textContent = guidePanel.hidden ? 'Adımları göster' : 'Gösterimi kapat'
    showStep()
  })
  previousStep.addEventListener('click', () => { pauseSteps(); currentStep--; showStep() })
  nextStep.addEventListener('click', () => { pauseSteps(); currentStep++; showStep() })
  playSteps.addEventListener('click', () => {
    if (timer) {
      pauseSteps()
      return
    }
    if (currentStep === steps.length - 1) currentStep = 0
    showStep()
    playSteps.textContent = 'Duraklat'
    timer = window.setInterval(() => {
      if (!guidePanel.isConnected || guidePanel.hidden) {
        pauseSteps()
        return
      }
      currentStep++
      showStep()
    }, 4600)
  })
  // quest progress: begin
  const solved = progress.solved.includes(entries[index].key)
  const onSolved = () => {
    if (!markSolved(progress, entries[index].key)) return
    save()
    const list = app.querySelector<HTMLElement>('.chapters')
    if (list) list.innerHTML = navigation(chapter, page)
  }
  // quest progress: end
  if (camp) {
    connectCamp(app.querySelector<HTMLElement>('.camp-board')!, camp, spriteFor(page), {
      saved: progress.camp?.[camp], stock: progress.camp?.stock, solved, onSolved, persist: draft => {
        progress.camp = progress.camp ?? {}
        progress.camp[camp] = draft
        save()
      },
    })
  } else if (lab !== 'camp' && lab !== 'night') {
    connectLab(app.querySelector<HTMLElement>('.bench')!, lab, { solved, onSolved, saveStock: stock => {
      progress.camp = progress.camp ?? {}
      progress.camp.stock = stock
      save()
    } })
  }
  connectPageGrip(app.querySelector<HTMLAnchorElement>('.pager-link[rel="prev"]'), index - 1, -1)
  connectPageGrip(app.querySelector<HTMLAnchorElement>('.pager-link[rel="next"]'), index + 1, 1)
  if (setFocus) {
    window.scrollTo(0, 0)
    app.querySelector('h1')!.focus({ preventScroll: true })
  }
}

// The paper faces are visual copies. Only the new spread receives input and focus.
function copyFace(source: HTMLElement) {
  const copy = source.cloneNode(true) as HTMLElement
  copy.removeAttribute('id')
  copy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'))
  const sourceCanvases = source.querySelectorAll('canvas')
  copy.querySelectorAll('canvas').forEach((canvas, index) => {
    canvas.getContext('2d')?.drawImage(sourceCanvases[index], 0, 0)
  })
  return copy
}

function turnPaper(oldFace: HTMLElement, direction: number) {
  const spread = app.querySelector<HTMLElement>('.spread')!
  const double = spreadLayout.matches
  const backSource = double ? spread.querySelector<HTMLElement>(direction > 0 ? '.leaf-notes' : '.leaf-play')! : spread
  const reverse = copyFace(backSource)
  const overlay = document.createElement('div')
  overlay.className = 'page-turn' + (double ? ' spread-turn' : '') + (direction < 0 ? ' backward' : '')
  overlay.inert = true
  overlay.setAttribute('aria-hidden', 'true')
  const sheet = document.createElement('div')
  sheet.className = 'turn-sheet'
  for (const [face, name] of [[oldFace, 'front'], [reverse, 'back']] as const) {
    const side = document.createElement('div')
    side.className = 'turn-face ' + name
    side.append(face)
    sheet.append(side)
  }
  overlay.append(sheet)
  spread.append(overlay)
  const animation = sheet.getAnimations?.()[0]
  if (animation) void animation.finished.then(() => overlay.remove(), () => overlay.remove())
  else overlay.remove()
}

function connectPageGrip(handle: HTMLAnchorElement | null, target: number, direction: -1 | 1) {
  if (!handle) return
  trackDrag(handle, down => {
    if (motion.matches) return
    const spread = app.querySelector<HTMLElement>('.spread')!
    if (spread.querySelector('.drag-turn')) return
    const double = spreadLayout.matches
    const source = double ? spread.querySelector<HTMLElement>(direction === 1 ? '.leaf-play' : '.leaf-notes')! : spread
    const width = source.getBoundingClientRect().width
    if (!width) return
    const previous = activeIndex
    const page = entries[target].page
    const preview = '<div class="leaf turn-preview"><h2>' + escape(page.title) + '</h2><p>' + escape(page.lesson) + '</p></div>'
    const overlay = document.createElement('div')
    overlay.className = 'page-turn drag-turn' + (double ? ' spread-turn' : '') + (direction < 0 ? ' backward' : '')
    overlay.inert = true
    overlay.setAttribute('aria-hidden', 'true')
    overlay.innerHTML = '<div class="turn-under">' + preview + '</div><div class="turn-sheet"><div class="turn-face front"></div>' +
      '<div class="turn-face back">' + preview + '</div></div>'
    overlay.querySelector('.front')!.append(copyFace(source))
    spread.append(overlay)
    const sheet = overlay.querySelector<HTMLElement>('.turn-sheet')!
    const transform = (amount: number) => 'rotateY(' + (-direction * 179 * amount) + 'deg)'
    return (event, ended, cancelled) => {
      if (!overlay.isConnected) return
      const ratio = Math.max(0, Math.min(1, (down.clientX - event.clientX) * direction / width))
      sheet.style.transform = transform(ratio)
      if (!ended) return
      const turn = !cancelled && ratio >= .29
      const done = () => {
        if (!overlay.isConnected) return
        overlay.remove()
        if (turn && activeIndex === previous) go(href(target), false)
      }
      if (typeof sheet.animate === 'function') {
        void sheet.animate([{ transform: transform(ratio) }, { transform: transform(turn ? 1 : 0) }],
          { duration: 200, easing: 'ease-out', fill: 'forwards' }).finished.then(done, done)
      } else done()
    }
  })
}

function route(focus = false, animatePage = true) {
  const address = location.hash.startsWith('#/') ? location.hash.slice(2) : progress.lastPage
  const index = entries.findIndex(entry => entry.key === address)
  const next = index < 0 ? 0 : index
  const direction = next - activeIndex
  app.querySelector('.page-turn')?.remove()
  const source = app.querySelector<HTMLElement>(spreadLayout.matches
    ? (direction > 0 ? '.leaf-play' : '.leaf-notes')
    : '.spread')
  const outgoing = animatePage && direction && source && !motion.matches ? copyFace(source) : null
  activeIndex = next
  if (location.hash !== href(next)) history.replaceState(null, '', href(next))
  progress.lastPage = entries[next].key
  save()
  render(next, focus)
  if (outgoing) turnPaper(outgoing, direction)
}

function go(hash: string, animatePage = true) {
  if (hash === location.hash) {
    app.querySelector('h1')?.focus()
    return
  }
  history.pushState(null, '', hash)
  route(true, animatePage)
}

async function start() {
  if (booting) return
  booting = true
  loadRetry.hidden = true
  loadProgress.hidden = false
  loadStatus.textContent = 'Kitap hazırlanıyor…'
  try {
    const names = new Set(entries.map(({ page }) => page.guide ?? 'aion'))
    await Promise.all([...names].map(name => {
      const sprite = guides[name]
      sprite.src = import.meta.env.BASE_URL + 'art/' + name + '.png?v=' + __BOOK_VERSION__
      return sprite.decode()
    }))
    if (!entries.length) throw new Error('Kitap sayfaları bulunamadı.')
    route(false)
    loading.hidden = true
    app.hidden = false
  } catch {
    loadProgress.hidden = true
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
  } else if (anchor?.classList.contains('camp-jump')) {
    event.preventDefault()
    const target = app.querySelector<HTMLElement>('#duzenek')!
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start' })
  } else if (anchor?.getAttribute('href')?.startsWith('#/') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault()
    go(anchor.hash)
  }
})
window.addEventListener('keydown', event => {
  if (app.hidden || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if ((event.target as HTMLElement | null)?.closest('.activity, input, textarea, select, [contenteditable]')) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  const target = activeIndex + (event.key === 'ArrowLeft' ? -1 : 1)
  if (target < 0 || target >= entries.length) return
  event.preventDefault()
  go(href(target))
})
window.addEventListener('hashchange', () => {
  if (!app.hidden && location.hash !== href(activeIndex)) route(true)
})
document.querySelector('#build-version')!.textContent = 'v' + __BOOK_VERSION__
loadRetry.addEventListener('click', () => void start())
void start()
