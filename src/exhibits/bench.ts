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
import { Box3, OrthographicCamera, Raycaster, Scene, Vector2, Vector3 } from 'three'
import { Kit, type BenchExhibit, type BenchView, type Sign } from './kit'
import { disposeTree, legibleText, lightScene, makeCanvas } from './stage'
import { liveBudgetMs, liveFrameMs } from './motion'
import { explodeMs, stageOrder, type BenchPart } from './parts'
import { drawn, takeApart } from './takeapart'

const chapters = import.meta.glob<Record<string, BenchExhibit>>('../benches/*.ts', { eager: true, import: 'default' })
const scenes: Record<string, BenchExhibit> = Object.assign({}, ...Object.values(chapters))
const partLists = import.meta.glob<Record<string, BenchPart[]>>('../benches/parts/*.ts', { eager: true, import: 'default' })
const sceneParts: Record<string, BenchPart[]> = Object.assign({}, ...Object.values(partLists))
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!))
/** A press that moves less than this many pixels is a tap that selects; a longer one turns the model. */
const tapPx = 6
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
  kit.claim()
  scene.add(kit.root)
  const rig = takeApart(kit, sceneParts[key] ?? [])
  const labels = new Map<string, Sign>()
  for (const part of rig.parts) {
    const sign = kit.sign(0, 0, 0, .34)
    sign.sprite.userData.part = ''
    labels.set(part.id, sign)
  }
  const sun = lightScene(scene)
  const camera = new OrthographicCamera(-6, 6, 4, -4, .1, 80)
  const { canvas, gpu, cpu } = makeCanvas('Döndürülebilir üç boyutlu düzenek')
  canvas.classList.add('bench-canvas')
  canvas.dataset.parts = String(rig.built().length)
  canvas.dataset.colour = 'off'
  canvas.dataset.selected = ''
  surface.textContent = ''
  surface.append(canvas)
  const size = new Box3().setFromObject(kit.root)
  const center = size.isEmpty() ? new Vector3(0, 1.4, 0) : size.getCenter(new Vector3())
  const target = new Vector3(clamp(center.x, -.6, .6), clamp(center.y, 1.1, 1.75), clamp(center.z, -.4, .4))
  const viewSize = Math.max(4.4, Math.min(5.9, (size.max.x - size.min.x) * .5 + .4))
  const text = legibleText(kit)
  // Taking apart: the separation clock runs from 0 (assembled) to `apartMs` (every stage out).
  const apartMs = explodeMs(stageOrder(rig.parts).length)
  let apart = false, clock = 0, clockAt = 0
  let selected = '', hover = '', colour = false
  const ray = new Raycaster(), pointer = new Vector2()
  const corner = new Vector3(), right = new Vector3(), up = new Vector3(), whole = new Box3()
  const panel = partPanel()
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
    return started.some(time => now - time < settleMs) || Math.abs(view.solved - solvedTarget) > .001 || (!motion.matches && now - missAt < missMs) ||
      (apart ? clock < apartMs : clock > 0)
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
    // With reduced motion the parts are out or back at once.
    const passed = still ? apartMs : Math.min(100, now - (clockAt || now))
    clock = clamp(clock + (apart ? passed : -passed), 0, apartMs)
    clockAt = clock > 0 && clock < apartMs ? now : 0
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
    text.restore()
    rig.restore()
    view.live = false
    pose(view)
    rig.separate(clock)
    const spread = apartMs ? smooth(clock / apartMs) : 0
    const boxes = rig.measure()
    frame3d(boxes, spread)
    const tone = view.solved > .01 ? 'good' : view.miss > .01 ? 'bad' : ''
    if (cue.dataset.tone !== tone) {
      cue.dataset.tone = tone
      cue.textContent = tone === 'good' ? '✓ Görev tamam' : tone === 'bad' ? 'Henüz değil' : ''
    }
    // A failed check shakes the model sideways for a moment; with reduced motion the note stays still.
    kit.root.position.x = motion.matches ? 0 : Math.sin(view.seconds * 34) * .07 * view.miss
    const fit = labelParts(boxes, spread)
    canvas.dataset.textPx = fit.font.toFixed(1)
    canvas.dataset.textOverlaps = String(fit.overlaps)
    canvas.dataset.explode = spread.toFixed(2)
    canvas.dataset.outside = String(outside(boxes))
    rig.paint({ selected, hover, colour })
    if (gpu) gpu.render(scene, camera)
    else cpu!.draw(scene, camera)
    rig.unpaint()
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
  /**
   * The camera for this frame. Assembled, the frame is the one the scene was tuned for. As the parts
   * come out it widens and moves so the separated model, all of it, stays in view.
   */
  function frame3d(boxes: Map<string, Box3>, spread: number) {
    let half = Math.max(viewSize, 2.75 * width / height)
    const aim = target.clone()
    const place = () => {
      camera.left = -half; camera.right = half; camera.top = half * height / width; camera.bottom = -camera.top
      camera.position.set(aim.x + 15 * Math.sin(azimuth) * Math.cos(elevation), aim.y + 15 * Math.sin(elevation), aim.z + 15 * Math.cos(azimuth) * Math.cos(elevation))
      camera.lookAt(aim); camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    }
    place()
    if (spread <= 0) return
    whole.makeEmpty()
    boxes.forEach(box => { if (!box.isEmpty()) whole.union(box) })
    if (whole.isEmpty()) return
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    up.setFromMatrixColumn(camera.matrixWorld, 1)
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? whole.max.x : whole.min.x, i & 2 ? whole.max.y : whole.min.y, i & 4 ? whole.max.z : whole.min.z).sub(target)
      const x = corner.dot(right), y = corner.dot(up)
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y)
    }
    const need = Math.max((maxX - minX) / 2, (maxY - minY) / 2 * width / height) * 1.08
    half += Math.max(0, need - half) * spread
    aim.addScaledVector(right, (maxX + minX) / 2 * spread).addScaledVector(up, (maxY + minY) / 2 * spread)
    place()
  }
  /** Part labels: all of them once the parts are a third of the way out, else only the pointed and the selected part. */
  function labelParts(boxes: Map<string, Box3>, spread: number) {
    const show = (all: boolean) => {
      for (const part of rig.parts) {
        const sign = labels.get(part.id)!, box = boxes.get(part.id)!
        const on = !box.isEmpty() && (all || part.id === hover || part.id === selected)
        sign.set(on ? part.name : '', 'plain', part.color)
        if (on) sign.sprite.position.set((box.min.x + box.max.x) / 2 - kit.root.position.x, box.max.y + .28, (box.min.z + box.max.z) / 2)
      }
    }
    const all = spread > .35
    show(all)
    let fit = text.fit(camera, width, height)
    // A narrow stage that cannot fit every label keeps the pointed and the selected one; the list names the rest.
    if (all && fit.overlaps) {
      text.restore()
      show(false)
      fit = text.fit(camera, width, height)
    }
    return fit
  }
  /** Parts whose box reaches more than a few pixels past the frame. */
  function outside(boxes: Map<string, Box3>) {
    let count = 0
    boxes.forEach(box => {
      if (box.isEmpty()) return
      for (let i = 0; i < 8; i++) {
        corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera)
        if (Math.abs(corner.x) > 1 + 6 / width || Math.abs(corner.y) > 1 + 6 / height) { count++; return }
      }
    })
    return count
  }
  function partAt(x: number, y: number) {
    const box = canvas.getBoundingClientRect()
    if (!box.width || !box.height) return ''
    pointer.set((x - box.left) / box.width * 2 - 1, -(y - box.top) / box.height * 2 + 1)
    ray.setFromCamera(pointer, camera)
    return rig.pick(ray)
  }
  function select(id: string) {
    if (id === selected) return
    selected = id
    panel.show()
    canvas.dataset.selected = id
    schedule()
  }
  function separate(on: boolean) {
    if (!apartMs || on === apart) return
    apart = on
    panel.show()
    schedule()
  }
  function code(on: boolean) {
    colour = on
    canvas.dataset.colour = on ? 'on' : 'off'
    panel.show()
    schedule()
  }
  /** The part tools under the stage: separate, colour code, the part list and the card of the selected part. */
  function partPanel() {
    const figure = surface.closest('figure') ?? surface.parentElement
    const box = document.createElement('div')
    box.className = 'bench-parts'
    const list = rig.parts
    box.innerHTML = '<div class="part-tools" role="group" aria-label="Parça görünümü">' +
      '<button type="button" class="part-explode" aria-pressed="false" aria-keyshortcuts="E">Parçalara ayır</button>' +
      '<button type="button" class="part-colour" aria-pressed="false" aria-keyshortcuts="C">Renk kodu</button></div>' +
      '<div class="part-list" role="group" aria-label="Parçalar">' + list.map(part => '<button type="button" class="part-chip" data-part="' + part.id +
        '" aria-pressed="false"><span class="part-swatch" style="background:' + part.color + '"></span>' + escapeHtml(part.name) + '</button>').join('') + '</div>' +
      '<section class="part-card" hidden aria-live="polite"><div class="part-head"><span class="part-swatch"></span>' +
      '<p class="part-name"><strong></strong> <span class="part-group"></span></p>' +
      '<button type="button" class="part-close" aria-label="Seçimi kaldır" title="Seçimi kaldır (Esc)">×</button></div>' +
      '<p class="part-plain"></p><p class="part-like"><b>Benzetme · </b><span></span></p><p class="part-without"><b>Olmasaydı · </b><span></span></p>' +
      '<details class="part-detail"><summary>Ayrıntı</summary><p></p></details></section>'
    const tip = document.createElement('span')
    tip.className = 'part-tip'
    tip.hidden = true
    surface.append(tip)
    if (list.length) figure?.append(box)
    const explode = box.querySelector<HTMLButtonElement>('.part-explode')!
    const paint = box.querySelector<HTMLButtonElement>('.part-colour')!
    const chips = [...box.querySelectorAll<HTMLButtonElement>('.part-chip')]
    const card = box.querySelector<HTMLElement>('.part-card')!
    explode.onclick = () => separate(!apart)
    paint.onclick = () => code(!colour)
    box.querySelector<HTMLButtonElement>('.part-close')!.onclick = () => { select(''); chips[0]?.focus({ preventScroll: true }) }
    chips.forEach(chip => { chip.onclick = () => select(chip.dataset.part === selected ? '' : chip.dataset.part!) })
    const keys = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || !list.length) return
      if ((e.target as HTMLElement | null)?.closest('input, select, textarea, summary')) return
      const key = e.key.toLowerCase()
      if (key === 'e') separate(!apart)
      else if (key === 'c') code(!colour)
      else if (e.key === 'Escape' && selected) select('')
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    figure?.addEventListener('keydown', keys)
    return {
      show() {
        explode.setAttribute('aria-pressed', String(apart))
        explode.textContent = apart ? 'Birleştir' : 'Parçalara ayır'
        paint.setAttribute('aria-pressed', String(colour))
        chips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.part === selected)))
        const part = list.find(item => item.id === selected)
        card.hidden = !part
        if (!part) return
        card.querySelectorAll<HTMLElement>('.part-swatch').forEach(swatch => { swatch.style.background = part.color })
        card.querySelector('.part-name strong')!.textContent = part.name
        card.querySelector('.part-group')!.textContent = part.group
        card.querySelector('.part-plain')!.textContent = part.plain
        card.querySelector('.part-like span')!.textContent = part.like
        card.querySelector('.part-without span')!.textContent = part.without
        card.querySelector('.part-detail p')!.textContent = part.detail
        card.querySelector('details')!.open = false
      },
      tip(id: string, x: number, y: number) {
        const part = list.find(item => item.id === id)
        tip.hidden = !part
        if (!part) return
        tip.textContent = part.name
        const where = surface.getBoundingClientRect()
        tip.style.left = Math.min(x - where.left + 14, where.width - 150) + 'px'
        tip.style.top = Math.max(4, y - where.top - 30) + 'px'
      },
      remove() {
        figure?.removeEventListener('keydown', keys)
        box.remove()
        tip.remove()
      },
    }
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
  let hoverAt: { x: number; y: number } | undefined, hoverFrame = 0
  function pointAt() {
    hoverFrame = 0
    if (!hoverAt || drag || disposed) return
    const id = partAt(hoverAt.x, hoverAt.y)
    panel.tip(id, hoverAt.x, hoverAt.y)
    canvas.style.cursor = id ? 'pointer' : ''
    if (id !== hover) { hover = id; schedule() }
  }
  function leave() {
    hoverAt = undefined
    panel.tip('', 0, 0)
    canvas.style.cursor = ''
    if (hover) { hover = ''; schedule() }
  }
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: azimuth, e: elevation, moved: false }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = e => {
    if (!drag) {
      // A mouse pointing at a part names it; touch has no hover.
      if (e.pointerType !== 'mouse' || !rig.parts.length) return
      hoverAt = { x: e.clientX, y: e.clientY }
      if (!hoverFrame) hoverFrame = requestAnimationFrame(pointAt)
      return
    }
    if (e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < tapPx) return
    if (!drag.moved) leave()
    drag.moved = true
    azimuth = drag.a - dx / width * 4.1
    elevation = clamp(drag.e + dy / height * 1.9, .09, 1.2)
    schedule()
  }
  canvas.onpointerup = e => {
    // A short press selects the part under it, or clears the selection on empty space.
    if (drag && e.pointerId === drag.id && !drag.moved && rig.parts.length) select(partAt(e.clientX, e.clientY))
    drag = undefined
  }
  canvas.onpointercancel = canvas.onlostpointercapture = () => { drag = undefined }
  canvas.onpointerleave = leave
  // Test hooks: where each part can be tapped, and how far apart the separated parts stand.
  canvas.addEventListener('bench-part-anchors', () => { canvas.dataset.anchors = JSON.stringify(anchors()) })
  canvas.addEventListener('bench-part-metrics', () => { canvas.dataset.metrics = JSON.stringify(metrics()) })
  function anchors() {
    const box = canvas.getBoundingClientRect()
    const found: Record<string, [number, number]> = {}
    const boxes = rig.measure()
    const spots = new Vector3()
    for (const part of rig.parts) {
      const candidates: Vector3[] = []
      const own = boxes.get(part.id)!
      if (own.isEmpty()) continue
      candidates.push(own.getCenter(new Vector3()))
      kit.root.traverse(object => {
        if (candidates.length < 40 && object.userData.part === part.id && (object as { isMesh?: boolean }).isMesh && drawn(object, kit.root)) candidates.push(object.getWorldPosition(new Vector3()))
      })
      for (const point of candidates) {
        spots.copy(point).project(camera)
        const x = (spots.x + 1) / 2 * box.width, y = (1 - spots.y) / 2 * box.height
        if (x < 4 || y < 4 || x > box.width - 4 || y > box.height - 4) continue
        if (partAt(box.left + x, box.top + y) === part.id) { found[part.id] = [Math.round(x), Math.round(y)]; break }
      }
    }
    return found
  }
  /**
   * How the separation behaves, for the tests: each part's size (mean of its box sides) and how far it
   * goes, the pairs whose boxes still overlap at full separation, the pairs that run into each other on
   * the way (24 steps, overlaps already there when assembled excepted) and parts that dip under the floor.
   */
  function metrics() {
    const size = new Vector3(), shared = new Box3(), inner = new Vector3(), other = new Vector3()
    const volume = (v: Vector3) => Math.max(v.x, .03) * Math.max(v.y, .03) * Math.max(v.z, .03)
    // Two parts clash when a mesh of one takes up more than 15 % of a mesh of the other.
    const clashes = () => {
      const found: string[] = []
      const pieces = rig.pieces()
      rig.parts.forEach((a, i) => rig.parts.slice(i + 1).forEach(b => {
        const hit = pieces.get(a.id)!.some(one => pieces.get(b.id)!.some(two => {
          if (!one.intersectsBox(two)) return false
          shared.copy(one).intersect(two).getSize(inner)
          return volume(inner) > .15 * Math.min(volume(one.getSize(size)), volume(two.getSize(other)))
        }))
        if (hit) found.push(a.id + '|' + b.id)
      }))
      return found
    }
    const at = (ms: number) => { rig.restore(); rig.separate(ms); return rig.measure() }
    at(0)
    const rest = new Set(clashes())
    const sizes = new Map([...rig.measure()].map(([id, box]) => [id, box.isEmpty() ? 0 : (box.getSize(size).x + size.y + size.z) / 3]))
    const round = (v: Vector3) => [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]
    const path = new Set<string>(), floor = new Set<string>()
    let final: string[] = []
    const spans = new Map<string, number[][]>()
    for (let step = 1; step <= 24; step++) {
      const boxes = at(apartMs * step / 24)
      for (const pair of clashes()) if (!rest.has(pair)) path.add(pair)
      boxes.forEach((box, id) => { if (!box.isEmpty() && box.min.y < -.01) floor.add(id) })
      // A carrier (table, ground) holds the others; a box around a whole terrain says nothing about touching it.
      if (step === 24) boxes.forEach((box, id) => { if (!box.isEmpty()) spans.set(id, [round(box.min), round(box.max)]) })
      if (step === 24) final = clashes().filter(pair => pair.split('|').every(id => !rig.parts.find(part => part.id === id)?.carrier))
    }
    at(clock)
    schedule()
    return {
      parts: rig.parts.map(part => ({ id: part.id, size: +sizes.get(part.id)!.toFixed(2), shift: +Math.hypot(...part.explode).toFixed(2), box: spans.get(part.id) })),
      final, path: [...path], floor: [...floor],
    }
  }
  const lost = (e: Event) => { e.preventDefault(); if (!disposed) onFailure() }
  canvas.addEventListener('webglcontextlost', lost)
  const reduced = () => schedule()
  motion.addEventListener('change', reduced)
  resize()
  return {
    get renderer() { return gpu ? 'webgl2' : 'canvas2d' },
    get parts() { return rig.built() },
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
      cancelAnimationFrame(hoverFrame)
      panel.remove()
      rig.unpaint(); rig.dispose()
      disposeTree(scene); sun.shadow.dispose(); gpu?.dispose(); gpu?.forceContextLoss(); canvas.remove()
      if (own) cue.remove()
      else { cue.textContent = ''; cue.dataset.tone = '' }
    },
  }
}

export type BenchStage = NonNullable<ReturnType<typeof openBench>>
