/*
 * The "Kendin dene" stage: the page's bench scene (src/benches/NN-*.ts) driven by the live quest
 * values. Same lights, renderer choice (WebGL 2, else Canvas 2D) and camera as the guided scene.
 * It renders when something changed: a new value eases in over about half a second, a solved or
 * failed check plays a short cue, a drag or an arrow key turns the camera. A scene whose current state
 * moves on its own (it sets `view.live`) is drawn continuously, at most about 30 frames a second on a
 * phone, while the model is on screen, the tab is shown, no page is curling over it and the reader
 * has not asked for reduced motion. A device that cannot draw it cheaply keeps a still frame. Without
 * a live state, idle, it is a still frame. Offscreen or in a hidden tab it does not render at all.
 */
import { Box3, OrthographicCamera, Scene, Vector3 } from 'three'
import { Kit, type BenchExhibit, type BenchView } from './kit'
import { disposeTree, legibleText, lightScene, makeCanvas } from './stage'
import { liveBudgetMs, liveFrameMs } from './motion'

const chapters = import.meta.glob<Record<string, BenchExhibit>>('../benches/*.ts', { eager: true, import: 'default' })
const scenes: Record<string, BenchExhibit> = Object.assign({}, ...Object.values(chapters))
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const settleMs = 520
const missMs = 1100
/** A live bench that falls behind draws about 15 frames a second; slower than about 9 it stays still. */
const slowGapMs = 66
const maxPaceMs = 110
const warmup = 5

export function openBench(surface: HTMLElement, key: string, initial: number[], onFailure: () => void) {
  const build = scenes[key]
  if (!build) return
  const scene = new Scene()
  const kit = new Kit()
  const pose = build(kit)
  const count = initial.length
  const view: BenchView = {
    values: [...initial], extra: [], shown: [...initial], from: [...initial], progress: initial.map(() => 1),
    solved: 0, miss: 0, seconds: 0, live: false,
  }
  const started = initial.map(() => 0)
  pose(view)
  scene.add(kit.root)
  const sun = lightScene(scene)
  const camera = new OrthographicCamera(-6, 6, 4, -4, .1, 80)
  const { canvas, gpu, cpu } = makeCanvas('Döndürülebilir üç boyutlu düzenek')
  canvas.classList.add('bench-canvas')
  surface.textContent = ''
  surface.append(canvas)
  const size = new Box3().setFromObject(kit.root)
  const center = size.isEmpty() ? new Vector3(0, 1.4, 0) : size.getCenter(new Vector3())
  const target = new Vector3(clamp(center.x, -.6, .6), clamp(center.y, 1.1, 1.75), clamp(center.z, -.4, .4))
  const viewSize = Math.max(4.4, Math.min(5.9, (size.max.x - size.min.x) * .5 + .4))
  const text = legibleText(kit)
  // One shared cue for the model: "Görev tamam" on success, a short red note after a failed check. It sits in
  // the stage's own bar below the model (workbench.ts `benchStageMarkup`), so it never covers a sign.
  const own = !surface.parentElement?.querySelector('.bench-cue')
  const cue = surface.parentElement?.querySelector<HTMLElement>('.bench-cue') ?? document.createElement('p')
  if (own) {
    cue.className = 'bench-cue'
    cue.setAttribute('aria-hidden', 'true')
    surface.append(cue)
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const initialAzimuth = .37, initialElevation = .5
  let azimuth = initialAzimuth, elevation = initialElevation
  let width = 0, height = 0, visible = true, disposed = false, frame = 0, last = 0
  let solvedTarget = 0, missAt = -1e9, missTimer = 0
  // Live motion: `urgent` asks for the next display frame (a change to show); `running` keeps drawing a live state.
  const renderer = gpu ? 'webgl2' : 'canvas2d'
  let frameGap = liveFrameMs(renderer, devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches)
  const budget = liveBudgetMs(renderer)
  let urgent = false, running = false, costly = false
  let drawnAt = 0, frames = 0, liveFrames = 0, cost = 0, pace = 0
  // A sheet curling over the page covers the model with its copy (src/turning.ts): no need to draw under it.
  const curling = () => !!document.querySelector('.flip-layer')
  const canRun = () => view.live && !motion.matches && !costly && !document.hidden && visible

  function animating(now: number) {
    return started.some(time => now - time < settleMs) || Math.abs(view.solved - solvedTarget) > .001 || (!motion.matches && now - missAt < missMs)
  }
  function step(now: number) {
    const still = motion.matches
    for (let i = 0; i < count; i++) {
      const t = still ? 1 : clamp((now - started[i]) / settleMs, 0, 1)
      view.progress[i] = smooth(t)
      view.shown[i] = view.from[i] + (view.values[i] - view.from[i]) * view.progress[i]
    }
    const gap = solvedTarget - view.solved
    view.solved = still || Math.abs(gap) < .02 ? solvedTarget : view.solved + gap * .16
    view.miss = still ? (now - missAt < missMs ? 1 : 0) : clamp(1 - (now - missAt) / missMs, 0, 1)
    if (!still && (animating(now) || running)) view.seconds += Math.min(100, now - (last || now)) / 1000
    last = now
  }
  function render(now: number) {
    frame = 0
    if (disposed || !visible || !width || !height || !canvas.isConnected || document.hidden) {
      running = false
      last = 0
      return
    }
    const moving = !motion.matches && animating(now)
    // A live state with nothing new to show waits for its next frame, and for a curling page to land.
    if (running && !urgent && !moving && (now - drawnAt < frameGap - 4 || curling())) {
      frame = requestAnimationFrame(render)
      return
    }
    urgent = false
    const begun = performance.now()
    step(now)
    const half = Math.max(viewSize, 2.75 * width / height)
    camera.left = -half; camera.right = half; camera.top = half * height / width; camera.bottom = -camera.top
    camera.position.set(target.x + 15 * Math.sin(azimuth) * Math.cos(elevation), target.y + 15 * Math.sin(elevation), target.z + 15 * Math.cos(azimuth) * Math.cos(elevation))
    camera.lookAt(target); camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    text.restore()
    view.live = false
    pose(view)
    const tone = view.solved > .01 ? 'good' : view.miss > .01 ? 'bad' : ''
    if (cue.dataset.tone !== tone) {
      cue.dataset.tone = tone
      cue.textContent = tone === 'good' ? '✓ Görev tamam' : tone === 'bad' ? 'Henüz değil' : ''
    }
    // A failed check shakes the model sideways for a moment; with reduced motion the note stays still.
    kit.root.position.x = motion.matches ? 0 : Math.sin(view.seconds * 34) * .07 * view.miss
    const fit = text.fit(camera, width, height)
    canvas.dataset.textPx = fit.font.toFixed(1)
    canvas.dataset.textOverlaps = String(fit.overlaps)
    if (gpu) gpu.render(scene, camera)
    else cpu!.draw(scene, camera)
    const spent = performance.now() - begun
    const interval = now - drawnAt
    drawnAt = now
    canvas.dataset.frames = String(++frames)
    // A gap longer than a quarter second is a pause (a curling page, a hidden tab), not the device's pace.
    if (running && !moving && interval < 250) {
      // What a live frame costs here, and how often one actually comes. A device that cannot keep up
      // first draws half as often; one that still falls behind, or spends too long drawing, keeps a still frame.
      // The first few frames of a live state build its shaders and are not counted.
      const counted = liveFrames++ - warmup
      cost = counted > 0 ? cost * .8 + spent * .2 : spent
      pace = counted > 0 ? pace * .8 + interval * .2 : interval
      if (counted >= 10) {
        if (cost > budget || pace > maxPaceMs) costly = true
        else if (pace > Math.max(frameGap, 16.7) * 1.6 && frameGap < slowGapMs) {
          frameGap = slowGapMs
          liveFrames = 0
        }
      }
      canvas.dataset.frameMs = cost.toFixed(1)
      canvas.dataset.frameGap = String(frameGap)
    }
    running = canRun()
    canvas.dataset.live = !view.live ? 'off' : running ? 'on' : costly ? 'costly' : 'held'
    if (moving || running) {
      last = now
      frame = requestAnimationFrame(render)
    } else last = 0
  }
  function schedule() {
    urgent = true
    if (!frame && !disposed) frame = requestAnimationFrame(render)
  }
  function resize() {
    const box = canvas.getBoundingClientRect()
    if (!box.width || !box.height) return
    width = box.width; height = box.height
    const ratio = Math.min(devicePixelRatio || 1, gpu ? 1.65 : 1)
    if (gpu) { gpu.setPixelRatio(ratio); gpu.setSize(width, height, false) }
    else { canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio) }
    schedule()
  }
  const resizer = new ResizeObserver(resize)
  resizer.observe(canvas)
  const intersect = new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; if (visible) schedule() })
  intersect.observe(canvas)
  const shown = () => { if (!document.hidden) schedule() }
  document.addEventListener('visibilitychange', shown)
  let drag: { id: number; x: number; y: number; a: number; e: number; moved: boolean } | undefined
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: azimuth, e: elevation, moved: false }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = e => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 3) return
    drag.moved = true
    azimuth = drag.a - dx / width * 4.1
    elevation = clamp(drag.e + dy / height * 1.9, .09, 1.2)
    schedule()
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { drag = undefined }
  canvas.onkeydown = e => {
    const delta: Record<string, [number, number]> = { ArrowLeft: [-.17, 0], ArrowRight: [.17, 0], ArrowUp: [0, .13], ArrowDown: [0, -.13] }
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Home') { azimuth = initialAzimuth; elevation = initialElevation }
    else if (delta[e.key]) { azimuth += delta[e.key][0]; elevation = clamp(elevation + delta[e.key][1], .09, 1.2) }
    else return
    // The arrows turn the model, never the book's page.
    e.preventDefault()
    e.stopPropagation()
    schedule()
  }
  const lost = (e: Event) => { e.preventDefault(); if (!disposed) onFailure() }
  canvas.addEventListener('webglcontextlost', lost)
  const reduced = () => schedule()
  motion.addEventListener('change', reduced)
  resize()
  return {
    get renderer() { return gpu ? 'webgl2' : 'canvas2d' },
    /** New control values (and page extras); `solved` is true while a checked quest is met. */
    set(values: number[], extra: number[], solved: boolean) {
      const now = performance.now()
      for (let i = 0; i < count; i++) {
        if (values[i] === view.values[i]) continue
        view.from[i] = view.values[i]
        view.values[i] = values[i]
        started[i] = now
      }
      view.extra = [...extra]
      solvedTarget = solved ? 1 : 0
      if (solved) missAt = -1e9
      schedule()
    },
    /** A check that did not meet the quest. */
    miss() {
      missAt = performance.now()
      clearTimeout(missTimer)
      // With reduced motion the note is drawn once and cleared once.
      missTimer = window.setTimeout(schedule, missMs + 30)
      schedule()
    },
    dispose() {
      disposed = true
      resizer.disconnect(); intersect.disconnect(); cancelAnimationFrame(frame); clearTimeout(missTimer)
      motion.removeEventListener('change', reduced)
      document.removeEventListener('visibilitychange', shown)
      canvas.removeEventListener('webglcontextlost', lost)
      disposeTree(scene); sun.shadow.dispose(); gpu?.dispose(); gpu?.forceContextLoss(); canvas.remove()
      if (own) cue.remove()
      else { cue.textContent = ''; cue.dataset.tone = '' }
    },
  }
}

export type BenchStage = NonNullable<ReturnType<typeof openBench>>
