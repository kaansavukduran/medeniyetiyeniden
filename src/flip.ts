/*
 * Page-curl engine: drag a page by its outer corner or edge and the sheet folds along the pointer,
 * showing its reverse and revealing the page underneath. Knows nothing about the book itself.
 *
 *   import { connectFlip } from './flip'
 *   const flip = connectFlip({
 *     spread,                       // the CURRENT .spread element (position: relative; it is)
 *     double: () => spreadLayout.matches,
 *     canTurn: direction => ...,    // 1 = next, -1 = previous
 *     faces: direction => ({ front, back, under }),
 *     commit: direction => ...,     // render the new page WITHOUT the old turn animation
 *     reducedMotion: () => motion.matches,
 *   })
 *   flip.turn(1)                    // Promise<boolean>: true once committed, false if refused/cancelled
 *   flip.busy()                     // a turn (drag or animation) is in progress
 *   flip.hint(1)                    // lift the next-page corner a little (e.g. while the pager link has focus); hint(0) clears
 *   flip.setStack(0.4)              // page-edge stacks on the outer sides: 0 = at the start, 1 = at the end
 *   flip.destroy()                  // removes zones, stacks, listeners and any running turn
 *
 * Layout model. The turning sheet is one page of `spread`:
 *   double()  -> two equal halves of spread.clientWidth; forward turns the right half (spine on
 *                its left), backward turns the left half (spine on its right).
 *   !double() -> the whole spread is one page; forward folds toward the left edge, backward is
 *                the mirror image (folds toward the right edge).
 *   A single page taller than the window turns as its visible part: the sheet is the strip of the
 *   page between the window's top and bottom edges, the outgoing page keeps its place on screen and
 *   the page underneath shows its top, where the reader lands.
 * Sizes are read once when a turn starts (spread.clientWidth / clientHeight), never during a drag.
 *
 * Faces. faces(direction) is called once per turn, when the turn starts (pointerdown on a grab
 * zone, or turn()). Each element must be a static, inert copy whose box fills a page
 * (it is placed in a page-sized, overflow-hidden box and given width/min-height 100%):
 *   front: what the turning page shows now (outgoing).
 *   back:  what is printed on the reverse of that sheet, laid out as it will appear once the turn
 *          is done. Double, forward: the NEXT spread's left page. Double, backward: the PREVIOUS
 *          spread's right page. Single: whatever should appear on the reverse (e.g. the next page
 *          or a plain paper leaf). The engine positions it with a rotation, so it is never mirrored.
 *   under: the page revealed beneath the turning page. Double, forward: the next spread's right
 *          page. Double, backward: the previous spread's left page. Single: the next/previous page.
 * The opposite page of a double spread stays the live one; the flap simply covers it.
 *
 * commit(direction) is called exactly once per completed turn, after the overlay has been removed
 * and the engine is idle, so the host may re-render (and even destroy this engine and connect a
 * new one to the new spread) inside it. The host should call connectFlip again after every render
 * that replaces `spread`, and destroy() the previous instance.
 *
 * Grab zones are appended to `spread`: one full-height strip on each outer edge
 * (max(44px, 12% of the page width) wide, `touch-action: none`). The top and bottom
 * max(56px, 18% of page width) of a strip grab the corner, the rest grabs the edge at that height.
 * A tap on a zone plays the whole turn. Everything outside the zones is never touched.
 *
 * Stacking: zones use z-index 5, the overlay z-index 6, stacks z-index 0 outside the spread box.
 * The overlay is aria-hidden, pointer-events: none, its copies get tabindex=-1 (and inert when
 * supported), and it is removed when the turn ends.
 */
import './flip.css'
import {
  arc, computeFold, easeInOut, easeOutSettle, grabPoint, landing, len, matrixCss, polygonCss,
  shouldComplete, speed, stripCss, sub, dot, type Fold, type Pt,
} from './flip-geometry'

export type FlipDirection = -1 | 1

export interface FlipFaces { front: HTMLElement; back: HTMLElement; under: HTMLElement }

export interface FlipHost {
  spread: HTMLElement
  double: () => boolean
  canTurn: (direction: FlipDirection) => boolean
  faces: (direction: FlipDirection) => FlipFaces
  commit: (direction: FlipDirection) => void
  reducedMotion: () => boolean
}

export interface Flip {
  turn(direction: FlipDirection): Promise<boolean>
  busy(): boolean
  hint(direction: FlipDirection | 0): void
  setStack(leftRatio: number): void
  destroy(): void
}

interface Turn {
  direction: FlipDirection
  layer: HTMLElement
  front: HTMLElement
  back: HTMLElement
  cast: HTMLElement
  underShade: HTMLElement
  backShade: HTMLElement
  castShade: HTMLElement
  spines: HTMLElement[]
  w: number
  h: number
  spineX: number
  bookLeft: number
  bookRight: number
  grab: Pt
  target: Pt
  fold: Fold | null
  frame: number
  animation: number
  resolve?: (done: boolean) => void
}

interface Press {
  id: number
  zone: HTMLElement
  x: number
  y: number
  offset: Pt
  dragging: boolean
  samples: { t: number; x: number }[]
  turn: Turn | null
}

const FOCUSABLE = 'a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]'
const supportsInert = typeof HTMLElement !== 'undefined' && 'inert' in HTMLElement.prototype

function div(className: string, parent?: HTMLElement) {
  const element = document.createElement('div')
  element.className = className
  parent?.append(element)
  return element
}

function now() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now()
}

export function connectFlip(host: FlipHost): Flip {
  const { spread } = host
  let turn: Turn | null = null
  let press: Press | null = null
  let destroyed = false
  const zones = { 1: div('flip-zone flip-zone-next'), [-1]: div('flip-zone flip-zone-prev') } as Record<FlipDirection, HTMLElement>
  const stacks = [div('flip-stack flip-stack-left'), div('flip-stack flip-stack-right')]
  for (const element of [...stacks, zones[1], zones[-1]]) {
    element.setAttribute('aria-hidden', 'true')
    spread.append(element)
  }
  stacks.forEach(stack => { stack.hidden = true })

  function pageWidth() {
    return host.double() ? spread.clientWidth / 2 : spread.clientWidth
  }

  function cornerSize(w: number, h: number) {
    return Math.min(Math.max(56, w * 0.18), h / 3)
  }

  function refreshZones() {
    if (destroyed) return
    const w = pageWidth()
    const width = Math.round(Math.max(44, w * 0.12))
    const corner = Math.round(cornerSize(w, spread.clientHeight))
    for (const direction of [1, -1] as const) {
      const zone = zones[direction]
      zone.style.width = width + 'px'
      zone.style.setProperty('--flip-corner', Math.min(corner, 40) + 'px')
      zone.hidden = !host.canTurn(direction)
    }
  }

  function begin(direction: FlipDirection, localY: number | null): Turn | null {
    const double = host.double()
    const w = pageWidth()
    const full = spread.clientHeight
    if (!(w > 0 && full > 0)) return null
    // A single page taller than the window turns as the part the reader sees. A sheet the height of
    // the whole page would fold along a line from one end of it to the other, and its blank reverse
    // would cover what the reader was looking at.
    let top = 0
    let h = full
    if (!double) {
      const box = spread.getBoundingClientRect()
      const from = Math.min(full, Math.max(0, -box.top))
      const to = Math.min(full, Math.max(0, window.innerHeight - box.top))
      if (to - from >= 160 && to - from < full - 1) {
        top = from
        h = to - from
      }
    }
    const faces = host.faces(direction)
    const spineX = direction > 0 ? 0 : w
    const pageX = double && direction > 0 ? w : 0
    let y = localY === null ? null : localY - top
    if (top || h < full) {
      // The visible part's own corner, or the edge where the reader pressed.
      if (y === null) y = h
    } else if (y === null) {
      // Automatic turns lift the bottom corner, or the lowest visible part of a very tall page.
      const box = spread.getBoundingClientRect()
      const visibleBottom = Math.min(h, window.innerHeight - box.top)
      const visibleTop = Math.max(0, -box.top)
      y = visibleBottom >= h - 1 ? h : Math.max(visibleTop, visibleBottom - 48)
    }
    const grab = grabPoint(y, w, h, spineX, cornerSize(w, h))

    const layer = div('flip-layer' + (direction < 0 ? ' flip-backward' : ''))
    layer.setAttribute('aria-hidden', 'true')
    if (supportsInert) (layer as HTMLElement & { inert: boolean }).inert = true
    const page = div('flip-page', layer)
    page.style.cssText = 'left:' + pageX + 'px;top:' + top + 'px;width:' + w + 'px;height:' + h + 'px'
    const box = (name: string, face: HTMLElement, shift = 0) => {
      const element = div('flip-box ' + name, page)
      div('flip-face', element).append(face)
      if (h < full) {
        // The outgoing page stays exactly where it is on screen; the page underneath shows its top.
        face.style.height = full + 'px'
        if (shift) face.style.transform = 'translateY(' + -shift + 'px)'
      }
      face.querySelectorAll<HTMLElement>(FOCUSABLE).forEach(node => node.setAttribute('tabindex', '-1'))
      face.removeAttribute('id')
      return element
    }
    const length = Math.ceil(3 * Math.hypot(w, h))
    const strip = (name: string, parent: HTMLElement) => {
      const element = div('flip-strip ' + name, parent)
      element.style.width = length + 'px'
      return element
    }
    const under = box('flip-under', faces.under)
    const underShade = strip('flip-under-shade', under)
    const spines = [div('flip-spine', under)]
    const front = box('flip-front', faces.front, top)
    spines.push(div('flip-spine', front))
    const cast = div('flip-cast', page)
    const castShade = strip('flip-cast-shade', cast)
    const back = box('flip-back', faces.back)
    div('flip-tint', back)
    const backShade = strip('flip-back-shade', back)
    spread.append(layer)
    const next: Turn = {
      direction, layer, front, back, cast, underShade, backShade, castShade, spines, w, h, spineX,
      bookLeft: double ? (direction > 0 ? -w : 0) : 0,
      bookRight: double ? (direction > 0 ? w : 2 * w) : w,
      grab, target: grab, fold: null, frame: 0, animation: 0,
    }
    paint(next)
    return next
  }

  function paint(t: Turn) {
    const fold = computeFold({ w: t.w, h: t.h, spineX: t.spineX, grab: t.grab, target: t.target, bookLeft: t.bookLeft, bookRight: t.bookRight })
    t.fold = fold
    if (!fold) {
      t.front.style.clipPath = 'none'
      t.back.style.visibility = 'hidden'
      t.cast.style.visibility = 'hidden'
      t.underShade.style.opacity = '0'
      for (const spine of t.spines) spine.style.opacity = '0'
      return
    }
    const p = fold.progress
    const lifted = Math.sin(Math.PI * p)
    let flapDepth = 0
    for (const point of fold.flap) flapDepth = Math.max(flapDepth, dot(sub(point, fold.origin), fold.normal))
    const travel = len(sub(fold.corner, t.grab))
    t.front.style.clipPath = polygonCss(fold.front)
    t.back.style.visibility = 'visible'
    t.back.style.transform = matrixCss(fold.backMatrix)
    t.back.style.clipPath = polygonCss(fold.backClip)
    t.backShade.style.transform = stripCss(fold.backOrigin, fold.backNormal, stripLength(t), flapDepth)
    t.cast.style.visibility = 'visible'
    t.cast.style.clipPath = polygonCss(fold.castClip)
    t.castShade.style.transform = stripCss(fold.edgeOrigin, fold.edgeNormal, stripLength(t), 8 + 30 * lifted)
    t.castShade.style.opacity = Math.min(1, travel / 40 * Math.sqrt(lifted) + 0.15).toFixed(3)
    // Start the crease shadow 2px under the flap so no light seam shows along the fold.
    const seam = { x: fold.origin.x + 2 * fold.normal.x, y: fold.origin.y + 2 * fold.normal.y }
    t.underShade.style.transform = stripCss(seam, { x: -fold.normal.x, y: -fold.normal.y }, stripLength(t),
      Math.min(t.w * 0.32, 10 + travel * 0.3))
    t.underShade.style.opacity = (Math.min(1, travel / 30) * (1 - 0.8 * p * p)).toFixed(3)
    const spine = (Math.min(1, p * 3) * 0.9).toFixed(3)
    for (const element of t.spines) element.style.opacity = spine
  }

  function stripLength(t: Turn) {
    return Math.ceil(3 * Math.hypot(t.w, t.h))
  }

  function schedule(t: Turn) {
    if (t.frame) return
    t.frame = requestAnimationFrame(() => {
      t.frame = 0
      if (turn === t) paint(t)
    })
  }

  function animate(t: Turn, to: Pt, duration: number, ease: (x: number) => number, lift: number, done: () => void) {
    cancelAnimationFrame(t.animation)
    cancelAnimationFrame(t.frame)
    t.frame = 0
    const from = t.target
    const started = now()
    const step = () => {
      if (turn !== t) return
      const x = Math.min(1, (now() - started) / duration)
      // Position follows the easing; the lift follows raw time so it peaks mid-turn.
      const e = ease(x)
      const base = arc(from, to, e, 0)
      t.target = { x: base.x, y: base.y - lift * Math.sin(Math.PI * x) }
      paint(t)
      if (x < 1) t.animation = requestAnimationFrame(step)
      else done()
    }
    t.animation = requestAnimationFrame(step)
  }

  function finish(t: Turn, complete: boolean) {
    if (turn !== t) return
    cancelAnimationFrame(t.animation)
    cancelAnimationFrame(t.frame)
    t.layer.remove()
    turn = null
    if (press?.turn === t) press = null
    const resolve = t.resolve
    if (complete) host.commit(t.direction)
    if (!destroyed) refreshZones()
    resolve?.(complete)
  }

  function settle(t: Turn, complete: boolean) {
    const to = complete ? landing(t.grab, t.spineX) : t.grab
    const remaining = Math.min(1, len(sub(to, t.target)) / (2 * t.w))
    animate(t, to, 200 + 220 * remaining, easeOutSettle, 0, () => finish(t, complete))
  }

  function autoTurn(t: Turn) {
    const to = landing(t.grab, t.spineX)
    const remaining = Math.min(1, len(sub(to, t.target)) / (2 * t.w))
    const bottom = t.grab.y >= t.h - 0.5
    const top = t.grab.y <= 0.5
    const lift = Math.min(t.h * 0.22, t.w * 0.45) * (top ? -1 : 1) * (bottom || top ? 1 : 0.5) * remaining
    animate(t, to, Math.max(240, 440 * remaining), easeInOut, lift, () => finish(t, true))
  }

  function turnTo(direction: FlipDirection): Promise<boolean> {
    if (destroyed || turn || press || !host.canTurn(direction)) return Promise.resolve(false)
    if (host.reducedMotion()) {
      host.commit(direction)
      return Promise.resolve(true)
    }
    const t = begin(direction, null)
    if (!t) {
      host.commit(direction)
      return Promise.resolve(true)
    }
    turn = t
    return new Promise(resolve => {
      t.resolve = resolve
      autoTurn(t)
    })
  }

  function cancelNow() {
    const t = turn
    if (press) {
      try { press.zone.releasePointerCapture(press.id) } catch { /* already released */ }
      press = null
    }
    if (t) {
      cancelAnimationFrame(t.animation)
      cancelAnimationFrame(t.frame)
      t.layer.remove()
      turn = null
      t.resolve?.(false)
    }
  }

  function local(event: PointerEvent) {
    const box = spread.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  function onDown(this: HTMLElement, event: PointerEvent) {
    if (destroyed || turn || press || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    const direction: FlipDirection = this === zones[1] ? 1 : -1
    if (!host.canTurn(direction)) return
    event.preventDefault()
    const zone = this
    try { zone.setPointerCapture(event.pointerId) } catch { /* pointer already gone */ }
    let t: Turn | null = null
    let offset = { x: 0, y: 0 }
    if (!host.reducedMotion()) {
      t = begin(direction, local(event).y)
      if (t) {
        turn = t
        // A press lifts the corner a few pixels, like a thumb under the paper.
        offset = {
          x: direction > 0 ? -12 : 12,
          y: t.grab.y >= t.h - 0.5 ? -8 : t.grab.y <= 0.5 ? 8 : 0,
        }
        t.target = { x: t.grab.x + offset.x, y: t.grab.y + offset.y }
        schedule(t)
      }
    }
    press = { id: event.pointerId, zone, x: event.clientX, y: event.clientY, offset, dragging: false, samples: [{ t: now(), x: event.clientX }], turn: t }
  }

  function onMove(event: PointerEvent) {
    const p = press
    if (!p || event.pointerId !== p.id) return
    const dx = event.clientX - p.x
    const dy = event.clientY - p.y
    p.samples.push({ t: now(), x: event.clientX })
    if (p.samples.length > 12) p.samples.shift()
    if (!p.dragging && Math.hypot(dx, dy) >= 6) p.dragging = true
    const t = p.turn
    if (t && turn === t && p.dragging) {
      t.target = { x: t.grab.x + p.offset.x + dx, y: t.grab.y + p.offset.y + dy }
      schedule(t)
    }
  }

  function release(event: PointerEvent, cancelled: boolean) {
    const p = press
    if (!p || event.pointerId !== p.id) return
    press = null
    try { p.zone.releasePointerCapture(p.id) } catch { /* already released */ }
    const direction: FlipDirection = p.zone === zones[1] ? 1 : -1
    const towardSpine = direction > 0 ? -1 : 1
    const velocity = cancelled ? 0 : speed(p.samples, now(), towardSpine)
    const t = p.turn
    if (!t) {
      // Reduced motion (or nothing to measure): a tap or a decisive drag turns without the curl.
      if (cancelled || turn) return
      const w = pageWidth() || 1
      const moved = (event.clientX - p.x) * towardSpine / w
      if (!p.dragging || shouldComplete(moved / 2, velocity)) host.commit(direction)
      return
    }
    if (turn !== t) return
    if (cancelled) return settle(t, false)
    if (!p.dragging) return autoTurn(t)
    if (t.frame) { cancelAnimationFrame(t.frame); t.frame = 0; paint(t) }
    settle(t, shouldComplete(t.fold ? t.fold.progress : 0, velocity))
  }

  const onUp = (event: PointerEvent) => release(event, false)
  const onCancel = (event: PointerEvent) => release(event, true)
  const onResize = () => {
    cancelNow()
    refreshZones()
  }
  const stopDrag = (event: Event) => event.preventDefault()

  for (const zone of [zones[1], zones[-1]]) {
    zone.addEventListener('pointerdown', onDown)
    zone.addEventListener('pointermove', onMove)
    zone.addEventListener('pointerup', onUp)
    zone.addEventListener('pointercancel', onCancel)
    zone.addEventListener('lostpointercapture', onCancel)
    zone.addEventListener('dragstart', stopDrag)
    zone.addEventListener('contextmenu', stopDrag)
  }
  window.addEventListener('resize', onResize)
  refreshZones()

  return {
    turn: turnTo,
    busy: () => !!turn || !!press,
    hint(direction) {
      zones[1].classList.toggle('flip-hint', direction === 1)
      zones[-1].classList.toggle('flip-hint', direction === -1)
    },
    setStack(leftRatio) {
      const ratio = Math.min(1, Math.max(0, leftRatio || 0))
      const depth = 9
      const left = Math.round(1 + ratio * depth)
      const right = Math.round(1 + (1 - ratio) * depth)
      stacks[0].style.width = left + 'px'
      stacks[1].style.width = right + 'px'
      stacks.forEach(stack => { stack.hidden = false })
    },
    destroy() {
      if (destroyed) return
      cancelNow()
      destroyed = true
      window.removeEventListener('resize', onResize)
      for (const element of [zones[1], zones[-1], ...stacks]) element.remove()
    },
  }
}
