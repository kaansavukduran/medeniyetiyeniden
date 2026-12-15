import type { GuidedLesson } from './types'
import { fieldGuides } from './field'
import { mechanicalGuides } from './mechanical'
import { infrastructureGuides } from './infrastructure'
import { scienceGuides } from './science'
import { digitalGuides } from './digital'
import type { openStudio } from '../exhibits/studio'
import './player.css'
import { frameSource, hasFrame, keepFrames, storeFrame } from '../frames'
import { reloadIfStale } from '../update'
import { describeScene } from '../workbench'

export const guides: Record<string, GuidedLesson> = {
  ...fieldGuides, ...mechanicalGuides, ...infrastructureGuides, ...scienceGuides, ...digitalGuides,
}

export function guideMarkup(key: string) {
  const lesson = guides[key]
  return `<section class="lesson-view" aria-label="Görsel ders">
    <div class="lesson-modes" role="group" aria-label="Çalışma biçimi">
      <button type="button" data-mode="guide" aria-pressed="true">Açıklamalı örnek</button>
      <button type="button" data-mode="free" aria-pressed="false">${key.endsWith('/mil-yatak') ? '3B modeli dene' : 'Kendin dene'}</button>
    </div>
    <div class="guide-home"><div class="guide-player">
      <header class="guide-heading"><span class="guide-counter">Evre 1 / ${lesson.steps.length}</span>
        <span><button type="button" class="guide-detail" aria-pressed="false">Yakınlaş</button>
        <button type="button" class="guide-zoom" aria-haspopup="dialog">Büyüt</button></span></header>
      <div class="guide-stage">
        <div class="exhibit-surface"></div>
        <div class="exhibit-toolbar" aria-label="Sahne görünümü"><span class="exhibit-hint">Sahne hazırlanıyor…</span></div>
      </div>
      <p class="guide-reading"><span class="guide-reading-mark" aria-hidden="true">◆</span><span>${lesson.reading(0)}</span></p>
      <div class="guide-controls">
        <input type="range" class="guide-time" min="0" max="${lesson.steps.length - 1}" step="0.01" value="0" aria-label="Anlatımın konumu">
        <div class="guide-transport">
          <button type="button" class="guide-back" aria-label="Önceki evre" disabled>‹</button>
          <button type="button" class="guide-play">Oynat</button>
          <button type="button" class="guide-next" aria-label="Sonraki evre">›</button>
          <select class="guide-rate" aria-label="Anlatım hızı"><option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
        </div>
      </div>
      <div class="guide-caption"><h2>${lesson.steps[0].title}</h2><p>${lesson.steps[0].text}</p></div>
    </div></div>
    <dialog class="guide-dialog" aria-label="Büyütülmüş görsel ders"></dialog>
  </section>`
}

/**
 * `activateFree` runs when "Kendin dene" opens, `leaveFree` when the reader returns to the guided
 * scene. The guided scene's WebGL context is released while the practice half (and its own bench
 * scene) is shown, and opened again on return, so the page holds one live context at a time.
 */
export function connectGuide(root: HTMLElement, key: string, activateFree: (position: number) => void, leaveFree: () => void = () => undefined, neighbours: string[] = []) {
  const lesson = guides[key]
  const last = lesson.steps.length - 1
  const view = root.querySelector<HTMLElement>('.lesson-view')!
  const home = view.querySelector<HTMLElement>('.guide-home')!
  const player = home.firstElementChild as HTMLElement
  const free = root.querySelector<HTMLElement>('.lesson-free')!
  const dialog = view.querySelector<HTMLDialogElement>('dialog')!
  const zoom = player.querySelector<HTMLButtonElement>('.guide-zoom')!
  const detail = player.querySelector<HTMLButtonElement>('.guide-detail')!
  const surface = player.querySelector<HTMLElement>('.exhibit-surface')!
  const hint = player.querySelector<HTMLElement>('.exhibit-hint')!
  let studio: ReturnType<typeof openStudio> | undefined
  let disposed = false
  let encountered = false
  // Set once the 3D scene opened or failed; playback starts on the first view after that.
  let staged = false
  let inView = false
  let userControlled = false
  const play = player.querySelector<HTMLButtonElement>('.guide-play')!
  const prev = player.querySelector<HTMLButtonElement>('.guide-back')!
  const next = player.querySelector<HTMLButtonElement>('.guide-next')!
  const rate = player.querySelector<HTMLSelectElement>('.guide-rate')!
  const time = player.querySelector<HTMLInputElement>('.guide-time')!
  const reading = player.querySelector<HTMLElement>('.guide-reading span:last-child')!
  const heading = player.querySelector<HTMLElement>('.guide-caption h2')!
  const description = player.querySelector<HTMLElement>('.guide-caption p')!
  const counter = player.querySelector<HTMLElement>('.guide-counter')!
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let position = 0
  let running = false
  let request = 0
  let previousTime = 0
  let lastPaint = 0
  let stepShown = -1
  let drawn = -1
  function draw(value: number) {
    position = Math.max(0, Math.min(last, value))
    const step = Math.round(position)
    const drawingPosition = motion.matches ? step : position
    studio?.draw(drawingPosition, drawingPosition * 3.9)
    if (drawingPosition !== drawn) {
      reading.textContent = lesson.reading(drawingPosition)
      drawn = drawingPosition
    }
    if (stepShown !== step) {
      const item = lesson.steps[step]
      heading.textContent = item.title
      description.textContent = item.text
      counter.textContent = 'Evre ' + (step + 1) + ' / ' + lesson.steps.length
      time.setAttribute('aria-valuetext', counter.textContent + ' · ' + item.title)
      stepShown = step
    }
    time.value = String(position)
    prev.disabled = step === 0
    next.disabled = step === last
  }
  function stop() {
    cancelAnimationFrame(request)
    running = false
    play.textContent = position >= last ? 'Baştan oynat' : 'Oynat'
  }
  function seek(value: number) {
    userControlled = true
    draw(value)
    stop()
  }
  function tick(now: number) {
    if (!running) return
    if (now - lastPaint >= (studio?.renderer === 'canvas2d' ? 125 : 40)) {
      draw(position + (now - previousTime) * Number(rate.value) / 3900)
      previousTime = now
      lastPaint = now
    }
    if (position >= last) stop()
    else request = requestAnimationFrame(tick)
  }
  function start() {
    if (running) return
    if (position >= last) draw(0)
    running = true
    previousTime = lastPaint = performance.now()
    play.textContent = 'Duraklat'
    request = requestAnimationFrame(tick)
  }
  play.onclick = () => {
    userControlled = true
    if (running) stop()
    else start()
  }
  function autoStart() {
    if (staged && !encountered && !userControlled && inView && !home.hidden && !document.hidden && !motion.matches) {
      encountered = true
      start()
    }
  }
  const observer = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting
    if (inView) autoStart()
    else if (!dialog.open) stop()
  }, {threshold:.12})
  observer.observe(view.querySelector('.guide-stage')!)
  // Without any renderer the stage says so; the timeline, readings and captions keep working.
  function unavailable() {
    if (disposed) return
    studio?.dispose()
    studio = undefined
    surface.classList.add('is-unavailable')
    surface.innerHTML = '<p class="exhibit-missing">Bu cihazda 3B sahne açılamadı. Evreleri zaman çubuğu ve açıklamalarla izleyebilirsin.</p>'
    hint.textContent = '3B sahne açılamadı'
    detail.hidden = true
    staged = true
    draw(position)
    autoStart()
  }
  function openScene() {
    if (studio || disposed || surface.classList.contains('is-unavailable')) return
    void import('../exhibits/studio').then(({openStudio}) => {
      if (disposed || studio || home.hidden) return
      studio = openStudio(surface,key,seek,()=>{userControlled=true;stop()},unavailable)
      describeScene(surface.querySelector('canvas'), player, ['.guide-counter', '.guide-caption h2', '.guide-caption p', '.guide-reading span:last-child'])
      if (detail.getAttribute('aria-pressed') === 'true') studio.zoom(true)
      hint.textContent = key.endsWith('/odak') ? 'Ekranı rayda taşı · Sahneyi sürükle' : 'Sürükleyerek döndür'
      staged = true
      stepShown = -1
      draw(position)
      autoStart()
      frameSource(drawNeighbour)
      frameNeighbours()
    }).catch(() => { if (!reloadIfStale()) unavailable() })
  }
  // Once the scene is up and the browser is idle, draw the neighbours' first frames for the page curl.
  // A page turned before then asks for the frame at once (src/frames.ts `frameSource`).
  keepFrames(neighbours)
  const drawNeighbour = (other: string) => !disposed && studio && !home.hidden && neighbours.indexOf(other) >= 0 ? studio.snapshot(other) : undefined
  let idle = 0
  const skipped: string[] = []
  function frameNeighbours() {
    const missing = neighbours.filter(other => !hasFrame(other) && skipped.indexOf(other) < 0)
    if (!missing.length || studio?.renderer !== 'webgl2') return
    const later = (job: () => void) => {
      const w = window as Window & { requestIdleCallback?: (job: () => void, options: { timeout: number }) => number }
      return w.requestIdleCallback ? w.requestIdleCallback(job, { timeout: 1500 }) : window.setTimeout(job, 700)
    }
    window.clearTimeout(idle)
    idle = window.setTimeout(() => later(() => {
      if (disposed || !studio || home.hidden) return
      const other = missing[0]
      const frame = studio.snapshot(other)
      if (frame) storeFrame(other, frame)
      else skipped.push(other)
      if (missing.length > 1) frameNeighbours()
    }), 450)
  }
  function closeScene() {
    frameSource(undefined, drawNeighbour)
    studio?.dispose()
    studio = undefined
  }
  openScene()
  prev.onclick = () => seek(stepShown - 1)
  next.onclick = () => seek(stepShown + 1)
  time.oninput = () => seek(Number(time.value))
  time.onkeydown = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    seek(Math.round(position) + (event.key === 'ArrowLeft' ? -1 : 1))
  }
  // Some touch browsers suppress the compatibility click following a camera drag.
  // Handle a single stationary tap on lesson buttons, leaving native scrolling and zoom alone.
  const controlAt = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLButtonElement>('button:not(:disabled)') : null
  let touch: { id: number; x: number; y: number; control: HTMLButtonElement } | undefined
  view.addEventListener('touchstart', event => {
    const contact = event.touches[0]
    const control = controlAt(event.target)
    touch = event.touches.length === 1 && control
      ? { id: contact.identifier, x: contact.clientX, y: contact.clientY, control }
      : undefined
  }, { passive: true })
  view.addEventListener('touchmove', event => {
    const contact = event.touches[0]
    if (touch && (event.touches.length !== 1 || contact.identifier !== touch.id ||
        Math.hypot(contact.clientX - touch.x, contact.clientY - touch.y) > 9)) touch = undefined
  }, { passive: true })
  view.addEventListener('touchcancel', () => { touch = undefined }, { passive: true })
  view.addEventListener('touchend', event => {
    const start = touch
    touch = undefined
    const end = event.changedTouches[0]
    if (!start || !event.cancelable || event.touches.length || end.identifier !== start.id ||
        Math.hypot(end.clientX - start.x, end.clientY - start.y) > 9 ||
        controlAt(document.elementFromPoint(end.clientX, end.clientY)) !== start.control) return
    event.preventDefault()
    start.control.focus({ preventScroll: true })
    start.control.click()
  }, { passive: false })
  detail.onclick = () => {
    const enlarged = detail.getAttribute('aria-pressed') !== 'true'
    studio?.zoom(enlarged)
    detail.setAttribute('aria-pressed', String(enlarged))
  }
  zoom.onclick = () => {
    if (dialog.open) return dialog.close()
    stop()
    dialog.append(player)
    dialog.showModal()
    zoom.textContent = 'Küçült'
    zoom.focus()
  }
  dialog.onclose = () => {
    home.append(player)
    detail.setAttribute('aria-pressed', 'false')
    studio?.zoom(false)
    zoom.textContent = 'Büyüt'
    zoom.focus({ preventScroll: true })
  }
  const modes = [...view.querySelectorAll<HTMLButtonElement>('[data-mode]')]
  modes.forEach(button => button.onclick = () => {
    userControlled = true
    const exploring = button.dataset.mode === 'free'
    stop()
    home.hidden = exploring
    free.hidden = !exploring
    modes.forEach(other => other.setAttribute('aria-pressed', String(other === button)))
    if (exploring) {
      if (key.endsWith('/mil-yatak')) seek(Math.round(position))
      closeScene()
      activateFree(position)
    } else {
      leaveFree()
      openScene()
    }
  })
  const hidden = () => { if (document.hidden) stop() }
  const reduced = () => seek(Math.round(position))
  document.addEventListener('visibilitychange', hidden)
  motion.addEventListener('change', reduced)
  draw(0)
  return () => {
    stop()
    disposed = true
    window.clearTimeout(idle)
    observer.disconnect()
    frameSource(undefined, drawNeighbour)
    studio?.dispose()
    dialog.onclose = null
    if (dialog.open) dialog.close()
    document.removeEventListener('visibilitychange', hidden)
    motion.removeEventListener('change', reduced)
  }
}
