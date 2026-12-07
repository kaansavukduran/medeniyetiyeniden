import type { GuidedLesson } from './types'
import { fieldGuides } from './field'
import { mechanicalGuides } from './mechanical'
import { infrastructureGuides } from './infrastructure'
import { scienceGuides } from './science'
import { digitalGuides } from './digital'
import type { openStudio } from '../exhibits/studio'
import './player.css'

export const guides: Record<string, GuidedLesson> = {
  ...fieldGuides, ...mechanicalGuides, ...infrastructureGuides, ...scienceGuides, ...digitalGuides,
}

export function guideMarkup(key: string) {
  const lesson = guides[key]
  const first = lesson.frame(0)
  return `<section class="lesson-view" aria-label="Görsel ders">
    <div class="lesson-modes" role="group" aria-label="Çalışma biçimi">
      <button type="button" data-mode="guide" aria-pressed="true">Açıklamalı örnek</button>
      <button type="button" data-mode="free" aria-pressed="false">${key.endsWith('/mil-yatak') ? '3B modeli dene' : 'Kendin dene'}</button>
    </div>
    <div class="guide-home"><div class="guide-player">
      <header class="guide-heading"><span class="guide-counter">Evre 1 / ${lesson.steps.length}</span>
        <span><button type="button" class="guide-detail" aria-pressed="false">2× ayrıntı</button>
        <button type="button" class="guide-zoom" aria-haspopup="dialog">Büyüt</button></span></header>
      <div class="guide-stage">
        <div class="exhibit-surface" hidden></div>
        <div class="guide-viewport"><svg class="guide-drawing" viewBox="0 0 640 320" role="img" aria-label="${lesson.steps[0].title}">${first.svg}</svg></div>
        <div class="exhibit-toolbar" aria-label="Sahne görünümü"><span class="exhibit-hint">Sahne hazırlanıyor…</span>
          <button type="button" class="exhibit-switch" hidden>Teknik çizim</button></div>
      </div>
      <p class="guide-reading"><span class="guide-reading-mark" aria-hidden="true">◆</span><span>${first.reading}</span></p>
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

export function connectGuide(root: HTMLElement, key: string, activateFree: (position: number) => void) {
  const lesson = guides[key]
  const last = lesson.steps.length - 1
  const view = root.querySelector<HTMLElement>('.lesson-view')!
  const home = view.querySelector<HTMLElement>('.guide-home')!
  const player = home.firstElementChild as HTMLElement
  const free = root.querySelector<HTMLElement>('.lesson-free')!
  const dialog = view.querySelector<HTMLDialogElement>('dialog')!
  const zoom = player.querySelector<HTMLButtonElement>('.guide-zoom')!
  const detail = player.querySelector<HTMLButtonElement>('.guide-detail')!
  const viewport = player.querySelector<HTMLElement>('.guide-viewport')!
  const surface = player.querySelector<HTMLElement>('.exhibit-surface')!
  const hint = player.querySelector<HTMLElement>('.exhibit-hint')!
  const switcher = player.querySelector<HTMLButtonElement>('.exhibit-switch')!
  let studio: ReturnType<typeof openStudio> | undefined
  let disposed = false
  let useModel = false
  let encountered = false
  let inView = false
  let userControlled = false
  const play = player.querySelector<HTMLButtonElement>('.guide-play')!
  const prev = player.querySelector<HTMLButtonElement>('.guide-back')!
  const next = player.querySelector<HTMLButtonElement>('.guide-next')!
  const rate = player.querySelector<HTMLSelectElement>('.guide-rate')!
  const time = player.querySelector<HTMLInputElement>('.guide-time')!
  const svg = player.querySelector<SVGSVGElement>('.guide-drawing')!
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
      const frame = lesson.frame(drawingPosition)
      if (!useModel) {
        const targets = [...svg.querySelectorAll('[data-guide-step]')]
        const focused = targets.indexOf(document.activeElement!)
        svg.innerHTML = frame.svg
        const spots = [...svg.querySelectorAll<SVGElement>('[data-guide-step]')]
        svg.setAttribute('role', spots.length ? 'group' : 'img')
        spots.forEach(spot => {
          spot.tabIndex = 0
          spot.setAttribute('role', 'button')
          if (!spot.hasAttribute('aria-label')) spot.setAttribute('aria-label', lesson.steps[Number(spot.dataset.guideStep)].title)
        })
        if (focused >= 0 && !running) spots[focused]?.focus({ preventScroll: true })
      }
      reading.textContent = frame.reading
      drawn = drawingPosition
    }
    if (stepShown !== step) {
      const item = lesson.steps[step]
      heading.textContent = item.title
      description.textContent = item.text
      svg.setAttribute('aria-label', item.title + '. ' + item.text)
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
    if (now - lastPaint >= (useModel && studio?.renderer === 'canvas2d' ? 125 : 40)) {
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
    if (!encountered && !userControlled && studio && inView && !home.hidden && !document.hidden && !motion.matches) {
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
  function display(model: boolean) {
    useModel = model
    surface.hidden = !model
    viewport.hidden = model
    hint.textContent = model ? (key.endsWith('/odak') ? 'Ekranı rayda taşı · Sahneyi sürükle' : 'Sürükleyerek döndür') : 'Teknik çizim gösteriliyor'
    switcher.textContent = model ? 'Teknik çizim' : '3B sahne'
    detail.textContent = model ? 'Yakınlaş' : '2× ayrıntı'
    detail.setAttribute('aria-pressed','false')
    viewport.classList.remove('is-enlarged')
    studio?.zoom(false)
    drawn = -1
    draw(position)
  }
  function unavailable() {
    if (disposed) return
    studio?.dispose()
    studio = undefined
    switcher.hidden = true
    display(false)
    if (!motion.matches && inView && !userControlled && !home.hidden) start()
  }
  void import('../exhibits/studio').then(({openStudio}) => {
    if (disposed) return
    studio = openStudio(surface,key,seek,()=>{userControlled=true;stop()},unavailable)
    switcher.hidden = false
    display(true)
    autoStart()
  }).catch(unavailable)
  switcher.onclick = () => {
    userControlled = true
    stop()
    display(!useModel)
  }
  prev.onclick = () => seek(stepShown - 1)
  next.onclick = () => seek(stepShown + 1)
  time.oninput = () => seek(Number(time.value))
  time.onkeydown = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    seek(Math.round(position) + (event.key === 'ArrowLeft' ? -1 : 1))
  }
  const hotspot = (target: EventTarget | null) => target instanceof Element ? target.closest<SVGElement>('[data-guide-step]') : null
  // Some touch browsers suppress the compatibility click following a camera drag.
  // Handle a single stationary tap on lesson controls, leaving native scrolling and zoom alone.
  const controlAt = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLButtonElement | SVGElement>('button:not(:disabled),[data-guide-step]') : null
  let touch: { id: number; x: number; y: number; control: HTMLButtonElement | SVGElement } | undefined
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
    if (start.control instanceof HTMLButtonElement) {
      start.control.focus({ preventScroll: true })
      start.control.click()
    } else seek(Number(start.control.dataset.guideStep))
  }, { passive: false })
  svg.onclick = event => {
    const spot = hotspot(event.target)
    if (spot) seek(Number(spot.dataset.guideStep))
  }
  svg.onkeydown = event => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const object = (event.target as Element).closest('[data-guide-step]')
    if (object) {
      event.preventDefault()
      seek(Number(object.getAttribute('data-guide-step')))
    }
  }
  detail.onclick = () => {
    const enlarged = detail.getAttribute('aria-pressed') !== 'true'
    if (useModel) studio?.zoom(enlarged)
    else viewport.classList.toggle('is-enlarged',enlarged)
    detail.setAttribute('aria-pressed', String(enlarged))
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2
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
    viewport.classList.remove('is-enlarged')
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
      activateFree(position)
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
    observer.disconnect()
    studio?.dispose()
    dialog.onclose = null
    if (dialog.open) dialog.close()
    document.removeEventListener('visibilitychange', hidden)
    motion.removeEventListener('change', reduced)
  }
}
