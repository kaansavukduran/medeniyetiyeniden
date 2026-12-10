/*
 * Runtime of the book's 3D figures. A figure is built at build time (figures/, scripts/figures.mjs)
 * into public/figures/<chapter>--<page>.json: the stage markup at rest and the kit's turn data.
 * Here it is fetched (cached, neighbours preloaded for the page curl), mounted with the vendored
 * Anatomy runtime (vendor/anatomy/kit/turn.mjs) and driven by one requestAnimationFrame loop:
 * an eased orbit (drag, arrow keys, Home), a gentle idle drift that stops for good on the first
 * interaction, eased mechanism transitions from the page's drive module, a slow full turn on
 * success and a short shake on a failed try. Nothing moves under reduced motion.
 */
import './figure-kit.css'
import './figure3d.css'
import { figures, hasFigure } from './figures-index'

export { hasFigure }

type GroupValue = number | { t: number[]; q?: number[]; R?: number[] } | null
export type GroupValues = Record<string, GroupValue>

export interface DriveModule {
  follow: (bench: number[]) => GroupValues
  readout?: (bench: number[]) => string
  motion?: (from: GroupValues, to: GroupValues, t: number) => GroupValues
  /** Data attributes for the stage (for CSS states such as rain), from the bench values. */
  attributes?: (bench: number[]) => Record<string, string>
  /** Seconds a change of bench values takes to play (default 0.7). */
  duration?: number
  /** Rest-world points (in the root group) the reader can click: name -> [x, y, z]. */
  targets?: Record<string, [number, number, number]>
}

export interface FigureData {
  v: number
  id: string
  title: string
  label: string
  hint: string
  width: number
  height: number
  stage: string
  turn: unknown
}

interface Controller {
  set(values: Record<string, unknown>): unknown
  anchor(group: string, point: number[]): { screen: number[] }
  destroy(): void
}

interface TurnRuntime { mount(stage: HTMLElement, data: unknown, options: { onHold?: () => void }): Controller }

const ROOT = 'turn'
const drives = import.meta.glob<DriveModule>('../figures/*/*.drive.ts')
const loaded = new Map<string, Promise<FigureData>>()
const ready = new Map<string, FigureData>()
let runtime: Promise<TurnRuntime> | undefined

const base = () => (import.meta.env?.BASE_URL ?? './')
export const figureUrl = (key: string) => base() + 'figures/' + figures[key].file
export const figureTitle = (key: string) => figures[key]?.title ?? ''

export function loadFigure(key: string): Promise<FigureData> {
  let promise = loaded.get(key)
  if (!promise) {
    promise = fetch(figureUrl(key)).then(response => {
      if (!response.ok) throw new Error('figure ' + key + ': ' + response.status)
      return response.json() as Promise<FigureData>
    }).then(data => {
      ready.set(key, data)
      return data
    })
    promise.catch(() => loaded.delete(key))
    loaded.set(key, promise)
  }
  return promise
}

/** Fetch the figures of the given page keys ahead of the page curl. Errors are ignored. */
export function preloadFigures(keys: string[]) {
  for (const key of keys) if (hasFigure(key)) loadFigure(key).catch(() => undefined)
}

/** The rest picture of a figure for static copies (the page curl), if it has been fetched. */
export function figureStage(key: string) {
  return ready.get(key)?.stage
}

function loadRuntime() {
  runtime = runtime ?? import('../vendor/anatomy/kit/turn.mjs').then(module => module.TURN as TurnRuntime)
  return runtime
}

function loadDrive(key: string) {
  const [chapter, page] = key.split('/')
  const loader = drives['../figures/' + chapter + '/' + page + '.drive.ts']
  if (!loader) return Promise.reject(new Error('no drive module for ' + key))
  return loader()
}

const escapeHtml = (value: string) => value.replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]!))

/**
 * Markup of a figure card. With `static` the stage holds the rest picture when it is already
 * fetched (page-curl copies); otherwise it is filled when the figure mounts.
 */
export function figureMarkup(key: string, options: { number: string; title: string; caption: string }) {
  const stage = figureStage(key) ?? ''
  return '<figure class="fig3d" data-figure="' + key + '"><div class="fig3d-card">' +
    '<div class="fig3d-head"><span class="fig3d-no">' + escapeHtml(options.number) + '</span><span class="fig3d-title">' + escapeHtml(options.title) + '</span></div>' +
    '<div class="fig3d-stage iso iso-turn" data-theme="light" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0"' +
    ' aria-label="' + escapeHtml(options.title + '. Döndürmek için sürükle veya sol ve sağ ok tuşlarını kullan. Home başa döndürür.') + '">' + stage + '</div>' +
    '<div class="fig3d-foot"><span class="fig3d-hint">Sürükleyip döndür. Ok tuşları da çevirir.</span><span class="fig3d-readout" aria-live="off"></span></div>' +
    '</div><figcaption class="voice">' + escapeHtml(options.caption) + '</figcaption></figure>'
}

export interface FigureHandle {
  /** Show these bench values (eased; instant under reduced motion). */
  set(values: number[]): void
  /** A finished try: true celebrates with one slow turn, false nudges. */
  react(ok: boolean): void
  destroy(): void
}

export interface MountOptions {
  reducedMotion: () => boolean
  /** True while the page curl runs: the figure holds still and draws nothing. */
  paused?: () => boolean
  /** A click (not a drag) landed near a named target of the drive module. */
  onPick?: (name: string) => void
}

const TRANSITION = .7
const IDLE_SPEED = 7
const smooth = (x: number) => x * x * (3 - 2 * x)

function mix(from: GroupValues, to: GroupValues, t: number): GroupValues {
  const out: GroupValues = {}
  for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const a = from[key]
    const b = to[key]
    if (typeof a === 'number' || typeof b === 'number') out[key] = ((a as number) ?? 0) + (((b as number) ?? 0) - ((a as number) ?? 0)) * t
    else if (a && b) out[key] = { ...b, t: a.t.map((value, i) => value + (b.t[i] - value) * t) }
    else out[key] = t < 1 ? a ?? null : b ?? null
  }
  return out
}

export function mountFigure(card: HTMLElement, key: string, initial: number[], options: MountOptions): FigureHandle {
  const stage = card.querySelector<HTMLElement>('.fig3d-stage')!
  const readout = card.querySelector<HTMLElement>('.fig3d-readout')!
  let destroyed = false
  let bench = initial.slice()
  let controller: Controller | undefined
  let drive: DriveModule | undefined
  let frame = 0
  let timer = 0
  let last = 0
  let visible = true
  let touched = false
  let angle = 0
  let target = 0
  let ease = .16
  let shake = -1
  let current: GroupValues = {}
  let from: GroupValues = {}
  let to: GroupValues = {}
  let progress = 1
  let drawnAngle = NaN
  let drawnValues = ''
  const calm = () => options.reducedMotion()

  const describe = () => {
    const degrees = Math.round(((angle % 360) + 360) % 360)
    stage.setAttribute('aria-valuenow', String(degrees))
    stage.setAttribute('aria-valuetext', degrees + ' derece')
    const text = (drive?.readout ? drive.readout(bench) + ' · ' : '') + degrees + '°'
    const attributes = drive?.attributes?.(bench) ?? {}
    for (const name of Object.keys(attributes)) if (stage.dataset[name] !== attributes[name]) stage.dataset[name] = attributes[name]
    if (readout.textContent !== text) readout.textContent = text
  }

  const draw = () => {
    if (!controller) return
    const offset = shake >= 0 ? 6 * Math.sin(shake * 26) * Math.exp(-shake * 6) : 0
    const values = { ...current, [ROOT]: angle + offset }
    const signature = JSON.stringify(current)
    if (values[ROOT] === drawnAngle && signature === drawnValues) return
    drawnAngle = values[ROOT] as number
    drawnValues = signature
    controller.set(values)
    describe()
  }

  const tick = (now: number) => {
    frame = 0
    if (destroyed || !controller) return
    if (options.paused?.()) {
      last = 0
      timer = window.setTimeout(run, 200)
      return
    }
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
    last = now
    const still = calm()
    if (!touched && !still) target += IDLE_SPEED * dt
    angle = still ? target : angle + (target - angle) * (1 - Math.exp(-dt / ease))
    if (Math.abs(target - angle) < 1e-3) {
      angle = target
      ease = .16
    }
    if (progress < 1) {
      progress = still ? 1 : Math.min(1, progress + dt / (drive?.duration ?? TRANSITION))
      current = drive?.motion ? drive.motion(from, to, progress) : mix(from, to, smooth(progress))
    }
    if (shake >= 0) {
      shake = still ? -1 : shake + dt
      if (shake > .9) shake = -1
    }
    draw()
    const moving = (!touched && !still) || angle !== target || progress < 1 || shake >= 0
    if (moving && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }

  function run() {
    timer = 0
    if (!frame && !destroyed && controller && visible && !document.hidden) {
      last = 0
      frame = requestAnimationFrame(tick)
    }
  }

  const hold = () => {
    if (!touched) {
      touched = true
      ease = .16
    }
  }

  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    if (visible) run()
  }, { rootMargin: '120px 0px' }) : undefined
  observer?.observe(stage)
  const onVisibility = () => { if (!document.hidden) run() }
  document.addEventListener('visibilitychange', onVisibility)

  // Drag turns the object about its vertical axis; a click without a drag picks a target part.
  let drag: { x: number; y: number; base: number; id: number; captured: boolean } | undefined
  const onDown = (event: PointerEvent) => {
    if (event.button > 0) return
    event.stopPropagation()
    drag = { x: event.clientX, y: event.clientY, base: target, id: event.pointerId, captured: false }
  }
  const onMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return
    const dx = event.clientX - drag.x
    if (!drag.captured && Math.abs(dx) > 4) {
      drag.captured = true
      hold()
      try { stage.setPointerCapture(event.pointerId) } catch { /* the pointer may be gone */ }
      stage.setAttribute('data-drag', '')
    }
    if (!drag.captured) return
    event.preventDefault()
    const width = stage.getBoundingClientRect().width || 400
    target = drag.base + dx / width * 300
    run()
  }
  const onUp = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return
    const picked = !drag.captured
    drag = undefined
    stage.removeAttribute('data-drag')
    try { stage.releasePointerCapture(event.pointerId) } catch { /* not captured */ }
    if (picked) pick(event.clientX, event.clientY)
  }
  const onCancel = () => {
    drag = undefined
    stage.removeAttribute('data-drag')
  }
  const pick = (clientX: number, clientY: number) => {
    if (!controller || !drive?.targets || !options.onPick) return
    const svg = stage.querySelector<SVGSVGElement>('svg[data-live]')
    if (!svg) return
    const box = svg.getBoundingClientRect()
    const view = svg.viewBox.baseVal
    const x = view.x + (clientX - box.left) / box.width * view.width
    const y = view.y + (clientY - box.top) / box.height * view.height
    let best = ''
    let distance = 26
    for (const [name, point] of Object.entries(drive.targets)) {
      const [sx, sy] = controller.anchor(ROOT, point).screen
      const d = Math.hypot(sx - x, sy - y)
      if (d < distance) { distance = d; best = name }
    }
    if (best) {
      hold()
      options.onPick(best)
    }
  }
  const onKey = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const step = event.shiftKey ? 45 : 15
    let next: number | undefined
    if (event.key === 'ArrowLeft') next = Math.round(target / 15) * 15 - step
    if (event.key === 'ArrowRight') next = Math.round(target / 15) * 15 + step
    if (event.key === 'Home') next = 360 * Math.round(target / 360)
    if (next === undefined) return
    event.preventDefault()
    event.stopPropagation()
    hold()
    target = next
    run()
  }
  stage.addEventListener('pointerdown', onDown)
  stage.addEventListener('pointermove', onMove)
  stage.addEventListener('pointerup', onUp)
  stage.addEventListener('pointercancel', onCancel)
  stage.addEventListener('lostpointercapture', onCancel)
  stage.addEventListener('keydown', onKey)

  Promise.all([loadFigure(key), loadRuntime(), loadDrive(key)]).then(([data, turn, module]) => {
    if (destroyed) return
    drive = module
    if (!stage.querySelector('svg[data-live]')) stage.innerHTML = data.stage
    controller = turn.mount(stage, data.turn, { onHold: hold })
    current = drive.follow(bench)
    to = current
    card.classList.add('is-ready')
    draw()
    run()
  }).catch(() => {
    if (!destroyed) card.classList.add('is-failed')
  })

  return {
    set(values) {
      bench = values.slice()
      if (!drive) return
      from = current
      to = drive.follow(bench)
      progress = calm() ? 1 : 0
      if (progress >= 1) current = to
      draw()
      describe()
      run()
    },
    react(ok) {
      if (calm() || !controller) return
      if (ok) {
        hold()
        ease = .55
        target += 360
      } else shake = 0
      run()
    },
    destroy() {
      destroyed = true
      if (frame) cancelAnimationFrame(frame)
      if (timer) clearTimeout(timer)
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onCancel)
      stage.removeEventListener('lostpointercapture', onCancel)
      stage.removeEventListener('keydown', onKey)
      controller?.destroy()
      controller = undefined
    },
  }
}
