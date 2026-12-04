import './style.css'
import { chapters, plannedChapters, type Chapter, type Page } from './content'
import { drawModel, drawScene, modelHeight, modelWidth, sceneNames, sceneWidth, sceneHeight } from './scene'
import { decodeProgress, readAnswer, storageKey } from './state'
import { campMarkup, connectCamp } from './camp-board'
import { campMaps, checkCamp } from './camp'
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
const itemCount = (chapter: Chapter) => chapter.pages.filter(page => progress.solved.includes(chapter.id + '/' + page.id)).length

function navigation(current: Chapter, page: Page) {
  return plannedChapters.map((name, index) => {
    const chapter = chapters[index]
    const number = String(index + 1).padStart(2, '0')
    if (!chapter) return '<li class="planned"><span class="chapter-number">' + number + '</span><span>' + escape(name) + '</span><span class="pending" aria-label="Hazırlanıyor">·</span></li>'
    const target = entries.findIndex(entry => entry.chapter === chapter)
    const complete = itemCount(chapter) === chapter.pages.length
    const pages = chapter === current ? '<ol class="page-list">' + chapter.pages.map(candidate => {
      const entry = entries.findIndex(value => value.page === candidate)
      const solved = progress.solved.includes(entries[entry].key)
      return '<li><a href="' + href(entry) + '"' + (candidate === page ? ' aria-current="page"' : '') + '><span class="page-dot' + (solved ? ' solved' : '') + '" aria-hidden="true"></span><span>' + escape(candidate.title) + '</span></a></li>'
    }).join('') + '</ol>' : ''
    return '<li class="chapter-group' + (chapter === current ? ' current' : '') + '"><a class="chapter-link" href="' + href(target) + '"><span class="chapter-number">' + number + '</span><span>' + escape(chapter.title) + '</span>' + (complete ? '<span class="check-mark" aria-label="Tamamlandı">✓</span>' : '') + '</a>' + pages + '</li>'
  }).join('')
}

const feedbackMarkup = '<p id="feedback" class="feedback" role="status"></p>'

function challengeMarkup(page: Page) {
  const challenge = page.challenge
  const prompt = '<legend>' + escape(challenge.prompt) + '</legend>'
  if (challenge.kind === 'camp') return campMarkup(escape(challenge.prompt), challenge.map, feedbackMarkup)
  if (challenge.kind === 'choice') {
    return '<fieldset>' + prompt + '<div class="choices">' + challenge.options.map((option, index) =>
      '<button class="choice" type="button" data-choice="' + index + '"><span class="choice-key" aria-hidden="true">' + String.fromCharCode(65 + index) + '</span>' + escape(option.text) + '</button>'
    ).join('') + '</div></fieldset>'
  }
  if (challenge.kind === 'order') {
    const order = challenge.items.map((_, index) => index).sort((a, b) => a % 2 - b % 2 || b - a)
    return '<fieldset>' + prompt + '<ol class="picked" id="picked" aria-label="Seçilen sıra"></ol><div class="choices">' + order.map(index =>
      '<button class="choice" type="button" data-order="' + index + '">' + escape(challenge.items[index]) + '</button>'
    ).join('') + '</div><div class="form-actions"><button class="secondary" id="clear-order" type="button">Sırayı temizle</button><button class="primary" id="check-order" type="button" disabled>Sırayı kontrol et</button></div></fieldset>'
  }
  if (challenge.kind === 'model') {
    return '<form id="model-form"><fieldset>' + prompt +
      '<canvas class="model" id="model" width="' + modelWidth + '" height="' + modelHeight + '" aria-hidden="true"></canvas>' +
      challenge.controls.map((control, index) => '<label class="model-control" for="control-' + index + '">' +
        '<span>' + escape(control.label) + '</span><input id="control-' + index + '" type="range" min="' + control.min + '" max="' +
        control.max + '" value="' + control.value + '"><output for="control-' + index + '">' + control.value + ' ' +
        escape(control.unit) + '</output></label>').join('') +
      '<button class="primary" type="submit">Düzeneği sına</button></fieldset></form>'
  }
  const ledger = challenge.ledger
  const rows = ledger ? '<dl class="stock-ledger">' + ledger.map((row, index) =>
    '<dt>' + escape(row.label) + '</dt><dd>' + (index > 0 && row.amount > 0 ? '+' : '') + row.amount + ' ' + escape(challenge.unit) + '</dd>'
  ).join('') + '</dl>' : ''
  const currentStock = ledger ? progress.camp?.stock : undefined
  return '<form id="number-form"><fieldset>' + prompt + rows + '<div class="number-row"><label for="answer">' +
    (ledger ? 'Kalan güvenli su' : 'Yanıt') + (challenge.unit ? ' (' + escape(challenge.unit) + ')' : '') +
    '</label><input id="answer" name="answer" inputmode="decimal" required autocomplete="off"' +
    (currentStock === undefined ? '' : ' value="' + currentStock + '"') + '><button class="primary" type="submit">' +
    (ledger ? 'Stoku kaydet' : 'Kontrol et') + '</button></div></fieldset></form>'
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
  return history + (page.challenge.kind === 'camp' && links ? '<details><summary>Kaynaklar</summary>' + links + '</details>' : links)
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

  return (success: boolean) => {
    cancelAnimationFrame(frameRequest)
    if (!success || motion.matches) {
      draw(success ? 'success' : 'retry')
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
  const { chapter, page, key } = entries[index]
  const challenge = page.challenge
  const isCamp = challenge.kind === 'camp'
  const hasHandoff = isCamp && challenge.map === 'transfer'
  const inChapter = chapter.pages.indexOf(page) + 1
  const chapterIndex = chapters.indexOf(chapter)
  const prior = index > 0 ? '<a class="pager-link" rel="prev" href="' + href(index - 1) + '"><span aria-hidden="true">' + arrow(true) + '</span> Önceki sayfa</a>' : ''
  const next = index + 1 < entries.length ? '<a class="pager-link next" rel="next" href="' + href(index + 1) + '">' + (entries[index + 1].chapter === chapter ? 'Sonraki sayfa' : 'Sonraki bölüm') + ' <span aria-hidden="true">' + arrow() + '</span></a>' : ''
  const practice = progress.camp?.practice
  const practiceName = practice?.rain && !checkCamp('practice', practice) ? campMaps.practice.sites[practice.placements.shelter!].label : ''
  const scene = challenge.kind === 'camp' ?
    '<p class="camp-story">' + escape(page.story) + '</p>' +
    (challenge.map === 'transfer' && practiceName ? '<p class="camp-prior">Önceki kamp · ' + escape(practiceName) + '. Yeni krokinin arazi işaretlerini yeniden incele.</p>' : '') :
    '<figure class="scene"><div class="scene-viewport"><canvas id="scene" width="' + sceneWidth + '" height="' + sceneHeight + '" aria-hidden="true"></canvas></div><figcaption><span class="location">' + escape(sceneNames[page.theme]) + '</span><span class="voice">' + escape(page.story) + '</span></figcaption></figure>'
  app.innerHTML =
    '<a class="skip" href="#main-content">İçeriğe geç</a>' +
    '<header class="top"><div class="top-inner"><a class="brand" href="' + href(0) + '"><img src="' + import.meta.env.BASE_URL + 'art/fragaria-128.png" width="26" height="26" alt=""><span>Fragaria Interactive</span></a><nav class="downloads" aria-label="Kitap ve indirmeler"><a href="' + import.meta.env.BASE_URL + 'el-kitabi.pdf" target="_blank" rel="noopener">Teknik PDF <span aria-hidden="true">↗</span></a><a href="' + releases + '" target="_blank" rel="noopener">İndir <span aria-hidden="true">↗</span></a><span class="version">v' + __BOOK_VERSION__ + '</span></nav></div></header>' +
    '<div class="shell"><div class="book-tools"><p class="book-brand">Medeniyeti Yeniden İnşa Etme El Kitabı</p><details id="toc" class="toc"><summary>İçindekiler</summary><ol class="chapters">' + navigation(chapter, page) + '</ol></details></div>' +
    '<main id="main-content" tabindex="-1"><div class="spread"><section class="leaf leaf-notes"><div class="context"><a href="' + href(entries.findIndex(entry => entry.chapter === chapter)) + '">' + String(chapterIndex + 1).padStart(2, '0') + ' · ' + escape(chapter.title) + '</a><span>' + inChapter + ' / ' + chapter.pages.length + '</span></div>' +
    '<h1 tabindex="-1">' + escape(page.title) + '</h1><p class="lead">' + escape(page.lesson) + '</p>' +
    (isCamp ? '<a class="secondary camp-jump" href="#tatbikat">Tatbikata geç</a>' : '') +
    '<section class="reading" aria-label="Teknik uygulama ve tarih">' + (inChapter === 1 ? chapterRouteMarkup(chapter) : '') + '<details class="card"><summary>Uygulama kartı</summary><div class="card-body"><p><strong>Gerekenler</strong> ' + escape(page.card.materials) + '</p><ol>' + page.card.steps.map(step => '<li>' + escape(step) + '</li>').join('') + '</ol><dl><dt>Başarı kontrolü</dt><dd>' + escape(page.card.measure) + '</dd><dt>Sorun çıkarsa</dt><dd>' + escape(page.card.troubleshoot) + '</dd><dt>Durma koşulu</dt><dd>' + escape(page.card.stop) + '</dd></dl>' + diagramsMarkup(page) + '</div></details>' + sourceMarkup(page) + '</section></section>' +
    '<section class="leaf leaf-play">' + scene +
    '<section class="activity" aria-label="Uygulama">' + challengeMarkup(page) +
    (isCamp ? '' : feedbackMarkup) + '<button class="secondary retry" id="retry" type="button" hidden>Yeniden dene</button></section>' +
    (inChapter === chapter.pages.length ? '<p id="chapter-progress" class="chapter-progress">' + itemCount(chapter) + ' / ' + chapter.pages.length + ' uygulama tamamlandı</p>' : '') +
    '</section></div><nav class="pager" aria-label="Sayfa çevir"><div>' + prior + '</div><div>' + next + '</div></nav></main></div>'
  document.title = page.title + ' · Medeniyeti Yeniden İnşa'
  const sceneCanvas = app.querySelector<HTMLCanvasElement>('#scene')
  const react = sceneCanvas ? connectScene(page, sceneCanvas) : undefined
  const feedback = app.querySelector<HTMLParagraphElement>('#feedback')!
  const activity = feedback.closest('.activity')!
  const retry = app.querySelector<HTMLButtonElement>('#retry')!
  let solved = false

  const respond = (correct: boolean, message: string) => {
    feedback.textContent = (correct ? '✓ ' : '') + message
    feedback.className = 'feedback ' + (correct ? 'correct' : 'incorrect')
    react?.(correct)
    if (!correct) return
    solved = true
    if (!hasHandoff) {
      retry.hidden = false
      const hadActivityFocus = app.contains(document.activeElement) && document.activeElement?.closest('.activity')
      for (const item of activity.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button:not(#retry), input')) item.disabled = true
      if (hadActivityFocus) {
        feedback.tabIndex = -1
        feedback.focus({ preventScroll: true })
      }
    }
    if (progress.solved.includes(key)) return
    progress.solved.push(key)
    save()
    app.querySelector('.chapters')!.innerHTML = navigation(chapter, page)
    const meter = app.querySelector('#chapter-progress')
    if (meter) meter.textContent = itemCount(chapter) + ' / ' + chapter.pages.length + ' uygulama tamamlandı'
  }

  if (challenge.kind === 'camp') {
    connectCamp(app.querySelector<HTMLFormElement>('#camp-form')!, challenge.map, spriteFor(page), progress.camp?.[challenge.map], progress.camp?.stock, draft => {
      progress.camp = progress.camp ?? {}
      progress.camp[challenge.map] = draft
      save()
    }, respond, () => {
      feedback.textContent = ''
      feedback.className = 'feedback'
    })
  } else if (challenge.kind === 'choice') {
    app.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(button => button.addEventListener('click', () => {
      if (solved) return
      const option = challenge.options[Number(button.dataset.choice)]
      app.querySelector('[data-selected]')?.removeAttribute('data-selected')
      button.dataset.selected = option.correct ? 'correct' : 'incorrect'
      respond(option.correct, option.feedback)
    }))
  } else if (challenge.kind === 'order') {
    const picked = app.querySelector<HTMLOListElement>('#picked')!
    const check = app.querySelector<HTMLButtonElement>('#check-order')!
    const options = Array.from(app.querySelectorAll<HTMLButtonElement>('[data-order]'))
    const selected: number[] = []
    options.forEach(button => button.addEventListener('click', () => {
      const value = Number(button.dataset.order)
      selected.push(value)
      const item = document.createElement('li')
      item.textContent = challenge.items[value]
      picked.append(item)
      button.disabled = true
      check.disabled = selected.length !== challenge.items.length
      ;(options.find(candidate => !candidate.disabled) ?? check).focus({ preventScroll: true })
    }))
    app.querySelector('#clear-order')!.addEventListener('click', () => {
      selected.length = 0
      picked.replaceChildren()
      options.forEach(button => button.disabled = false)
      check.disabled = true
      feedback.textContent = ''
      options[0].focus({ preventScroll: true })
    })
    check.addEventListener('click', () => {
      const correct = selected.length === challenge.items.length && selected.every((value, index) => value === index)
      respond(correct, correct ? challenge.feedback : challenge.hint + ' Sırayı temizleyip tekrar deneyebilirsin.')
    })
  } else if (challenge.kind === 'model') {
    const controls = [...app.querySelectorAll<HTMLInputElement>('.model-control input')]
    const modelCanvas = app.querySelector<HTMLCanvasElement>('#model')!
    const values = () => controls.map(control => control.valueAsNumber)
    const update = () => {
      drawModel(modelCanvas, challenge.model, values())
      controls.forEach((control, index) => {
        const output = control.parentElement!.querySelector('output')!
        output.textContent = control.value + ' ' + challenge.controls[index].unit
      })
    }
    controls.forEach(control => control.addEventListener('input', update))
    update()
    app.querySelector('#model-form')!.addEventListener('submit', event => {
      event.preventDefault()
      const correct = values().every((value, index) => value === challenge.controls[index].target)
      respond(correct, correct ? challenge.feedback : challenge.hint)
    })
  } else {
    app.querySelector('#number-form')!.addEventListener('submit', event => {
      event.preventDefault()
      const input = app.querySelector<HTMLInputElement>('#answer')!
      const value = readAnswer(input.value)
      const correct = value !== null && Math.abs(value - challenge.answer) < 0.00001
      if (correct && challenge.ledger && value !== null) {
        progress.camp = progress.camp ?? {}
        progress.camp.stock = challenge.answer
        save()
      }
      respond(correct, correct ? challenge.feedback : value === null ? 'Bir sayı gir. Ondalıklar için virgül kullanabilirsin.' : challenge.hint)
    })
  }

  retry.addEventListener('click', () => {
    render(index, false)
    app.querySelector<HTMLElement>('.activity button, .activity input')?.focus()
  })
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

function route(focus = false) {
  const address = location.hash.startsWith('#/') ? location.hash.slice(2) : progress.lastPage
  const index = entries.findIndex(entry => entry.key === address)
  const next = index < 0 ? 0 : index
  const direction = next - activeIndex
  app.querySelector('.page-turn')?.remove()
  const source = app.querySelector<HTMLElement>(spreadLayout.matches
    ? (direction > 0 ? '.leaf-play' : '.leaf-notes')
    : '.spread')
  const outgoing = direction && source && !motion.matches ? copyFace(source) : null
  activeIndex = next
  if (location.hash !== href(next)) history.replaceState(null, '', href(next))
  progress.lastPage = entries[next].key
  save()
  render(next, focus)
  if (outgoing) turnPaper(outgoing, direction)
}

function go(hash: string) {
  if (hash === location.hash) {
    app.querySelector('h1')?.focus()
    return
  }
  history.pushState(null, '', hash)
  route(true)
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
    const target = app.querySelector<HTMLElement>('#tatbikat')!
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
