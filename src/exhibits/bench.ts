/*
 * The "Kendin dene" stage: the page's bench scene (src/benches/NN-*.ts) driven by the live quest
 * values. Same lights, renderer choice (WebGL 2, else Canvas 2D) and camera as the guided scene.
 * It renders when something changed: a new value eases in over about half a second, a solved or
 * failed check plays a short cue, a drag or an arrow key turns the camera. A scene whose current state
 * moves on its own (it sets `view.live`) is drawn continuously, at most about 30 frames a second on a
 * phone, while the model is on screen, the tab is shown, no page is curling over it and the reader
 * has not asked for reduced motion. A device that cannot draw it cheaply keeps a still frame. Without
 * a live state, idle, it is a still frame. Offscreen or in a hidden tab it does not render at all.
 *
 * The stage has four views, chosen in its bar: "Görev" (the quest, as above), "Parçalar" (take the
 * model apart, colour code it, tap a part to read its card: what it does, how to make or adapt it, where
 * to find it, how it joins, safety), "Malzeme listesi" (every part in one table, then the tools) and
 * "Montaj sırası" (the build guide: step by step, the parts placed so far, the latest lit). The part
 * lists, build guides and making data (src/benches/parts, build, make; contract in README.md, "Kendin
 * dene sahneleri") load per chapter the first time a learning view opens, so the quest never waits.
 */
import { Box3, type Object3D, OrthographicCamera, Raycaster, Scene, Vector2, Vector3 } from 'three'
import { Kit, type BenchExhibit, type BenchView, type Sign } from './kit'
import { disposeTree, drawn, keepContext, legibleText, lightScene, makeCanvas } from './stage'
import { reloadIfStale } from '../update'
import { liveBudgetMs, liveFrameMs } from './motion'
import { buildMs, ease, explodeMs, stageOrder, type BenchPart, type BuildGuide, type LearnPart, type Make } from './parts'
import type { PartRig } from './takeapart'

const chapters = import.meta.glob<Record<string, BenchExhibit>>('../benches/*.ts', { eager: true, import: 'default' })
const scenes: Record<string, BenchExhibit> = Object.assign({}, ...Object.values(chapters))
// The learning data is not part of this module: each chapter's parts, build guide and making data are
// one small chunk (vite.config.ts), imported the first time one of its benches opens a learning view.
const partLists = import.meta.glob<Record<string, BenchPart[]>>('../benches/parts/*.ts', { import: 'default' })
const buildLists = import.meta.glob<Record<string, BuildGuide>>('../benches/build/*.ts', { import: 'default' })
const makeLists = import.meta.glob<Record<string, Record<string, Make>>>('../benches/make/[0-9]*.ts', { import: 'default' })
// The rig that takes a model apart and the panels' markup are only needed with that data, so they come with it.
interface Learning { parts: LearnPart[]; guide?: BuildGuide; rig: typeof import('./takeapart'); ui: typeof import('./learn') }
const learning = new Map<string, Promise<Learning>>()
function loadLearning(key: string) {
  let loading = learning.get(key)
  if (loading) return loading
  const path = Object.keys(chapters).find(name => key in chapters[name]) ?? ''
  const file = path.slice(path.lastIndexOf('/') + 1)
  const pick = <T>(lists: Record<string, () => Promise<T>>, folder: string) => {
    const load = lists['../benches/' + folder + '/' + file]
    return load ? load() : Promise.resolve(undefined)
  }
  loading = Promise.all([pick(partLists, 'parts'), pick(buildLists, 'build'), pick(makeLists, 'make'), import('./takeapart'), import('./learn')])
    .then(([parts, builds, makes, rig, ui]) => {
      const list = parts?.[key] ?? []
      const made = makes?.[key] ?? {}
      return { parts: list.map(part => ({ ...part, make: made[part.id] })), guide: list.length ? builds?.[key] : undefined, rig, ui }
    })
  // A failed load (offline, first visit) may be tried again.
  loading.catch(() => learning.delete(key))
  learning.set(key, loading)
  return loading
}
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

type Mode = 'quest' | 'parts' | 'bom' | 'build'
const modes: { id: Mode; name: string; tab: string; long: string; short: string }[] = [
  { id: 'quest', name: 'Görev', tab: 'Görev', long: 'Kumandalar düzeneği değiştirir · sürükleyerek veya oklarla döndür', short: 'Sürükleyerek döndür' },
  { id: 'parts', name: 'Parçalar', tab: 'Parçalar', long: 'Dokun: parçayı seç · sürükle: döndür', short: 'Dokun: seç · sürükle: döndür' },
  { id: 'bom', name: 'Malzeme listesi', tab: 'Malzeme', long: 'Satıra dokun: parçanın kartı açılır · sürükle: döndür', short: 'Satıra dokun: kart açılır' },
  { id: 'build', name: 'Montaj sırası', tab: 'Montaj', long: 'Montaj adımları aşağıda · sürükle: döndür', short: 'Adımlar aşağıda' },
]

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
  // The parts, their rig and the build guide arrive with the chapter's learning data (`learn`).
  let rig: PartRig | undefined
  let ui: Learning['ui'] | undefined
  let guide: BuildGuide | undefined
  let list: LearnPart[] = []
  const labels = new Map<string, Sign>()
  // The scene's own signs and plates tell the quest; the learning views name the parts instead.
  let questTexts: Object3D[] = []
  const muted: Object3D[] = []
  const sun = lightScene(scene)
  const camera = new OrthographicCamera(-6, 6, 4, -4, .1, 80)
  // A lost WebGL context may come back, or the stage moves to Canvas 2D on a new canvas (keepContext).
  let { canvas, gpu, cpu } = makeCanvas('Döndürülebilir üç boyutlu düzenek. Odaktayken oklar döndürür, Home ilk açıya döndürür.')
  canvas.classList.add('bench-canvas')
  canvas.dataset.learn = 'idle'
  canvas.dataset.colour = 'off'
  canvas.dataset.selected = ''
  canvas.dataset.mode = 'quest'
  surface.textContent = ''
  surface.append(canvas)
  const size = new Box3().setFromObject(kit.root)
  const center = size.isEmpty() ? new Vector3(0, 1.4, 0) : size.getCenter(new Vector3())
  const target = new Vector3(clamp(center.x, -.6, .6), clamp(center.y, 1.1, 1.75), clamp(center.z, -.4, .4))
  const viewSize = Math.max(4.4, Math.min(5.9, (size.max.x - size.min.x) * .5 + .4))
  const text = legibleText(kit)
  // Taking apart: the separation clock runs from 0 (assembled) to `apartMs` (every stage out).
  let apartMs = 0
  let mode: Mode = 'quest'
  let apart = false, clock = 0, clockAt = 0
  let selected = '', hover = '', colour = false
  // Building: the step shown (0-based), when it began, and the frame that holds every step of it.
  const stepOf = new Map<string, number>()
  let step = 0, stepAt = -1e9, buildBox: Box3 | undefined
  const lit = new Set<string>(), hidden = new Set<string>()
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
  let width = 0, height = 0, visible = true, disposed = false, frame = 0, last = 0, contextLost = false
  let solvedTarget = 0, missAt = -1e9, missTimer = 0
  // Live motion: `urgent` asks for the next display frame (a change to show); `running` keeps drawing a live state.
  let frameGap = liveFrameMs(gpu ? 'webgl2' : 'canvas2d', devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches)
  let budget = liveBudgetMs(gpu ? 'webgl2' : 'canvas2d')
  let urgent = false, running = false, costly = false
  let drawnAt = 0, frames = 0, liveFrames = 0, cost = 0, pace = 0
  // A sheet curling over the page covers the model with its copy (src/turning.ts): no need to draw under it.
  const curling = () => !!document.querySelector('.flip-layer')
  const canRun = () => view.live && !motion.matches && !costly && !document.hidden && visible

  function animating(now: number) {
    return started.some(time => now - time < settleMs) || Math.abs(view.solved - solvedTarget) > .001 || (!motion.matches && now - missAt < missMs) ||
      (apart ? clock < apartMs : clock > 0) || (mode === 'build' && !motion.matches && now - stepAt < buildMs)
  }
  function step1(now: number) {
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
    // The separation clock runs toward its goal; with reduced motion the parts are out or back at once.
    const goal = apart ? apartMs : 0
    if (clock !== goal) {
      const passed = still ? apartMs : clockAt ? Math.min(100, now - clockAt) : 16
      clock = clamp(clock + (apart ? passed : -passed), 0, apartMs)
    }
    clockAt = clock !== goal ? now : 0
    last = now
  }
  /** How far out each part stands in the build view: the current step's parts fly in, later ones wait. */
  function buildShare(now: number) {
    const t = motion.matches ? 1 : clamp((now - stepAt) / buildMs, 0, 1)
    const out = 1 - ease(t)
    return (part: BenchPart) => stepOf.get(part.id) === step ? out : 0
  }
  function render(now: number) {
    frame = 0
    if (disposed || contextLost || !visible || !width || !height || !canvas.isConnected || document.hidden) {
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
    step1(now)
    text.restore()
    rig?.restore()
    view.live = false
    pose(view)
    lit.clear()
    hidden.clear()
    if (!rig) { /* the quest before any learning view was opened */ }
    else if (mode === 'build' && guide) {
      if (!buildBox) {
        // The build view keeps one frame: the model and every part's way in.
        rig.separate(apartMs)
        buildBox = new Box3()
        rig.measure().forEach(box => { if (!box.isEmpty()) buildBox!.union(box) })
        rig.restore()
        rig.measure().forEach(box => { if (!box.isEmpty()) buildBox!.union(box) })
      }
      rig.separate(0, buildShare(now))
      for (const part of rig.parts) {
        const at = stepOf.get(part.id) ?? 0
        if (at === step) lit.add(part.id)
        else if (at > step) hidden.add(part.id)
      }
    } else rig.separate(clock)
    const spread = apartMs ? smooth(clock / apartMs) : 0
    const boxes = rig ? rig.measure() : new Map<string, Box3>()
    markAbsent(boxes)
    if (mode === 'build' && buildBox) frame3d(buildBox, 1)
    else {
      whole.makeEmpty()
      if (spread > 0) boxes.forEach(box => { if (!box.isEmpty()) whole.union(box) })
      frame3d(whole, spread)
    }
    const tone = view.solved > .01 ? 'good' : view.miss > .01 ? 'bad' : ''
    if (cue.dataset.tone !== tone) {
      cue.dataset.tone = tone
      cue.textContent = tone === 'good' ? '✓ Görev tamam' : tone === 'bad' ? 'Henüz değil' : ''
    }
    // A failed check shakes the model sideways for a moment; with reduced motion the note stays still.
    kit.root.position.x = motion.matches ? 0 : Math.sin(view.seconds * 34) * .07 * view.miss
    if (mode !== 'quest') for (const sprite of questTexts) if (sprite.visible) { sprite.visible = false; muted.push(sprite) }
    const fit = labelParts(boxes, spread)
    canvas.dataset.textPx = fit.font.toFixed(1)
    canvas.dataset.textOverlaps = String(fit.overlaps)
    canvas.dataset.explode = spread.toFixed(2)
    canvas.dataset.outside = String(outside(boxes))
    rig?.paint({ selected, hover, colour, lit, hidden })
    // For the tests: the parts the build view draws at this step (measured while painted, so hidden ones drop out).
    if (mode === 'build' && rig && shownAt !== step) {
      shownAt = step
      const drawnNow = rig.measure()
      canvas.dataset.shown = rig.parts.filter(part => !drawnNow.get(part.id)!.isEmpty()).map(part => part.id).join(' ')
      canvas.dataset.shownStep = String(step + 1)
    }
    if (gpu) gpu.render(scene, camera)
    else cpu!.draw(scene, camera)
    rig?.unpaint()
    for (const sprite of muted.splice(0)) sprite.visible = true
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
   * come out it widens and moves so `all`, the separated model, stays in view; `spread` 0..1 is how far.
   */
  function frame3d(all: Box3, spread: number) {
    let half = Math.max(viewSize, 2.75 * width / height)
    const aim = target.clone()
    const place = () => {
      camera.left = -half; camera.right = half; camera.top = half * height / width; camera.bottom = -camera.top
      camera.position.set(aim.x + 15 * Math.sin(azimuth) * Math.cos(elevation), aim.y + 15 * Math.sin(elevation), aim.z + 15 * Math.cos(azimuth) * Math.cos(elevation))
      camera.lookAt(aim); camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    }
    place()
    if (spread <= 0 || all.isEmpty()) return
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    up.setFromMatrixColumn(camera.matrixWorld, 1)
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? all.max.x : all.min.x, i & 2 ? all.max.y : all.min.y, i & 4 ? all.max.z : all.min.z).sub(target)
      const x = corner.dot(right), y = corner.dot(up)
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y)
    }
    // Room for the part labels above the top parts.
    maxY += .5
    const need = Math.max((maxX - minX) / 2, (maxY - minY) / 2 * width / height) * 1.08
    half += Math.max(0, need - half) * spread
    aim.addScaledVector(right, (maxX + minX) / 2 * spread).addScaledVector(up, (maxY + minY) / 2 * spread)
    place()
  }
  /**
   * Part labels. Taking apart: all of them once the parts are a third of the way out, else the pointed
   * and the selected part. Building: the parts of the current step. Görev: none.
   */
  // A part the quest's current state does not draw (rain that is off, a mat not yet laid) is dimmed in the
  // list and the steps, with a note that the quest controls bring it in.
  let absentNow = ''
  let shownAt = -1
  function markAbsent(boxes: Map<string, Box3>) {
    if (mode === 'quest' || !rig) return
    const absent = rig.parts.filter(part => boxes.get(part.id)!.isEmpty()).map(part => part.id)
    const key = absent.join(' ') + '|' + step
    if (key === absentNow) return
    absentNow = key
    const figure = canvas.closest('figure')
    if (!figure) return
    figure.querySelectorAll<HTMLElement>('.part-chip[data-part], .build-part[data-part]').forEach(item => {
      if (absent.includes(item.dataset.part!)) { item.dataset.absent = ''; item.title = 'Şu anki görev durumunda sahnede görünmüyor' }
      else { delete item.dataset.absent; item.removeAttribute('title') }
    })
    const note = figure.querySelector<HTMLElement>('.build-absent')
    if (note && guide) note.hidden = !guide.steps[step]?.parts.some(id => absent.includes(id))
  }
  function labelParts(boxes: Map<string, Box3>, spread: number) {
    const show = (all: boolean) => {
      for (const part of list) {
        const sign = labels.get(part.id)!, box = boxes.get(part.id)!
        const wanted = mode === 'parts' ? all || part.id === hover || part.id === selected : mode === 'bom' ? part.id === hover :
          mode === 'build' && lit.has(part.id) && (all || part.id === [...lit][0])
        const on = !box.isEmpty() && wanted
        sign.set(on ? part.name : '', 'plain', part.color)
        if (on) sign.sprite.position.set((box.min.x + box.max.x) / 2 - kit.root.position.x, box.max.y + .28, (box.min.z + box.max.z) / 2)
      }
    }
    const all = mode === 'build' || spread > .35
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
    boxes.forEach((box, id) => {
      if (box.isEmpty() || hidden.has(id)) return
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
    return rig ? rig.pick(ray) : ''
  }
  function select(id: string) {
    if (id === selected) return
    selected = id
    panel.show()
    canvas.dataset.selected = id
    schedule()
  }
  /** The part before or after the selected one in the list (`by` −1 or 1); the first one when none is selected. */
  function step1Part(by: number) {
    if (!list.length) return
    const at = list.findIndex(part => part.id === selected)
    const next = at < 0 ? list[by > 0 ? 0 : list.length - 1] : list[clamp(at + by, 0, list.length - 1)]
    select(next.id)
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
  function goTo(next: number) {
    if (!guide) return
    next = clamp(next, 0, guide.steps.length - 1)
    if (next === step && performance.now() - stepAt < buildMs) return
    step = next
    stepAt = performance.now()
    canvas.dataset.step = String(step + 1)
    panel.show()
    schedule()
  }
  /**
   * The chapter's learning data: loaded the first time a learning view opens, then the rig takes the
   * model apart by it and the panels are written. The quest never waits for it.
   */
  let learn: Promise<boolean> | undefined
  function ensureLearning() {
    if (!learn) {
      canvas.dataset.learn = 'loading'
      learn = loadLearning(key).then(data => {
        if (disposed) return false
        list = data.parts
        ui = data.ui
        rig = data.rig.takeApart(kit, list)
        guide = data.guide
        apartMs = explodeMs(stageOrder(list).length)
        guide?.steps.forEach((item, i) => item.parts.forEach(id => stepOf.set(id, i)))
        for (const part of list) {
          const sign = kit.sign(0, 0, 0, .34)
          sign.sprite.userData.part = ''
          labels.set(part.id, sign)
        }
        const partLabels = new Set([...labels.values()].map(sign => sign.sprite))
        questTexts = kit.texts.map(item => item.sprite).filter(sprite => !partLabels.has(sprite))
        canvas.dataset.parts = String(rig.built().length)
        canvas.dataset.learn = list.length ? 'ready' : 'none'
        panel.fill()
        return list.length > 0
      }, () => {
        learn = undefined
        if (reloadIfStale()) return false
        canvas.dataset.learn = 'failed'
        panel.failed()
        return false
      })
    }
    return learn
  }
  // The view last asked for: a learning view asked for while its data loads opens when it arrives, unless another was asked for since.
  let wanted: Mode = 'quest'
  function choose(next: Mode) {
    wanted = next
    if (next === mode) { panel.show(); return }
    if (next !== 'quest' && !rig) {
      panel.waiting(next)
      void ensureLearning().then(ready => { if (ready && !disposed && wanted === next) choose(next) })
      return
    }
    if ((next !== 'quest' && !list.length) || (next === 'build' && !guide)) return
    mode = next
    canvas.dataset.mode = next
    // Each view starts from the assembled model; building starts at its first step.
    apart = false
    if (next !== 'quest') clock = 0
    selected = hover = ''
    canvas.dataset.selected = ''
    colour = false
    canvas.dataset.colour = 'off'
    buildBox = undefined
    if (next === 'build') {
      shownAt = -1
      step = -1
      goTo(0)
    }
    panel.tip('', 0, 0)
    panel.show()
    schedule()
  }
  /** Copies a search term; where the clipboard is not offered (an old WebView) the term is selected for a long press. */
  function copyTerm(button: HTMLElement) {
    const term = button.dataset.copy ?? ''
    const done = () => {
      button.dataset.copied = ''
      button.title = 'Kopyalandı'
      window.setTimeout(() => { delete button.dataset.copied; button.title = 'Kopyala' }, 1400)
    }
    const fallback = () => {
      const range = document.createRange()
      range.selectNodeContents(button.querySelector('span') ?? button)
      const chosen = getSelection()
      chosen?.removeAllRanges()
      chosen?.addRange(range)
      try { if (document.execCommand('copy')) done() } catch { /* the selected term can be copied by hand */ }
    }
    const clip = navigator.clipboard
    if (clip && typeof clip.writeText === 'function') clip.writeText(term).then(done, fallback)
    else fallback()
  }
  /**
   * The stage's views and their panels. The view switch sits in the stage's bar; the part tools and
   * card, the bill of materials and the assembly steps open under the model, never over it.
   */
  function partPanel() {
    const figure = surface.closest('figure') ?? surface.parentElement
    const bar = figure?.querySelector<HTMLElement>('figcaption')
    const switcher = document.createElement('div')
    switcher.className = 'bench-modes'
    switcher.setAttribute('role', 'group')
    switcher.setAttribute('aria-label', 'Düzenek görünümü')
    switcher.innerHTML = modes.map(item => '<button type="button" data-view="' + item.id + '" aria-pressed="' + (item.id === 'quest') + '"' +
      (item.tab !== item.name ? ' aria-label="' + item.name + '"' : '') + '><span class="mode-long">' + item.name + '</span><span class="mode-short">' + item.tab + '</span></button>').join('')
    // Parçalar: the tools, the part list (each row with its path tag) and the card.
    const box = document.createElement('div')
    box.className = 'bench-parts'
    box.hidden = true
    box.innerHTML = '<div class="part-tools" role="group" aria-label="Parça görünümü">' +
      '<button type="button" class="part-explode" aria-pressed="false" aria-keyshortcuts="E">Parçalara ayır</button>' +
      '<button type="button" class="part-colour" aria-pressed="false" aria-keyshortcuts="C">Renk kodu</button></div>' +
      '<div class="part-list" role="group" aria-label="Parçalar · sol ve sağ ok önceki ve sonraki parçayı seçer"></div>' +
      '<p class="part-empty">Bir parçaya dokun ya da listeden seç.</p>' +
      '<section class="part-card" hidden aria-live="polite"></section>'
    const bom = document.createElement('section')
    bom.className = 'bench-bom'
    bom.hidden = true
    bom.setAttribute('aria-label', 'Malzeme listesi')
    const how = document.createElement('section')
    how.className = 'bench-build'
    how.hidden = true
    how.setAttribute('aria-label', 'Montaj sırası')
    const note = document.createElement('p')
    note.className = 'bench-loading'
    note.hidden = true
    note.setAttribute('role', 'status')
    const tip = document.createElement('span')
    tip.className = 'part-tip'
    tip.hidden = true
    surface.append(tip)
    const cueSlot = bar?.querySelector('.bench-cue')
    if (bar) bar.insertBefore(switcher, cueSlot ?? null)
    else figure?.append(switcher)
    figure?.append(note, box, bom, how)
    figure?.classList.add('has-views')
    const hintLong = bar?.querySelector<HTMLElement>('.hint-long'), hintShort = bar?.querySelector<HTMLElement>('.hint-short')
    const views = [...switcher.querySelectorAll<HTMLButtonElement>('button')]
    views.forEach(button => { button.onclick = () => choose(button.dataset.view as Mode) })
    const explode = box.querySelector<HTMLButtonElement>('.part-explode')!
    const paint = box.querySelector<HTMLButtonElement>('.part-colour')!
    const listBox = box.querySelector<HTMLElement>('.part-list')!
    const card = box.querySelector<HTMLElement>('.part-card')!
    const empty = box.querySelector<HTMLElement>('.part-empty')!
    let chips: HTMLButtonElement[] = []
    let items: HTMLElement[] = []
    let shownCard = ''
    explode.onclick = () => separate(!apart)
    paint.onclick = () => code(!colour)
    listBox.onclick = e => {
      const chip = (e.target as HTMLElement).closest<HTMLButtonElement>('.part-chip')
      if (chip) select(chip.dataset.part === selected ? '' : chip.dataset.part!)
    }
    // The card's own buttons: close, previous and next part, a joined part, a search term to copy.
    card.onclick = e => {
      const target = e.target as HTMLElement
      const button = target.closest<HTMLButtonElement>('button')
      if (!button) return
      if (button.classList.contains('part-close')) { select(''); chips[0]?.focus({ preventScroll: true }); return }
      if (button.classList.contains('copy-chip')) { copyTerm(button); return }
      const id = button.dataset.part
      if (id) {
        select(id)
        chips.find(chip => chip.dataset.part === id)?.focus({ preventScroll: true })
      }
    }
    // Malzeme listesi: a row opens its part's card in the Parçalar view; pointing at one lights it in the model.
    bom.onclick = e => {
      const row = (e.target as HTMLElement).closest<HTMLElement>('tr[data-part]')
      if (!row) return
      const id = row.dataset.part!
      choose('parts')
      select(id)
      chips.find(chip => chip.dataset.part === id)?.focus({ preventScroll: true })
      card.scrollIntoView({ block: 'nearest' })
    }
    const point = (e: Event) => {
      const row = (e.target as HTMLElement).closest<HTMLElement>('tr[data-part]')
      const id = row?.dataset.part ?? ''
      if (mode === 'bom' && id !== hover) { hover = id; schedule() }
    }
    bom.addEventListener('mouseover', point)
    bom.addEventListener('focusin', point)
    bom.addEventListener('mouseleave', () => { if (mode === 'bom' && hover) { hover = ''; schedule() } })
    how.onclick = e => {
      const target = e.target as HTMLElement
      if (target.closest('.build-prev')) goTo(step - 1)
      else if (target.closest('.build-next')) goTo(step + 1)
      else {
        const item = target.closest<HTMLElement>('.build-steps > li')
        if (item && target.closest('.build-step')) goTo(Number(item.dataset.step))
      }
    }
    // In the learning panels the side arrows move through parts or steps; they never reach the page turn.
    const keys = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || mode === 'quest') return
      const target = e.target as HTMLElement | null
      if (target?.closest('input, select, textarea')) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const by = e.key === 'ArrowLeft' ? -1 : 1
        if (mode === 'build' && target && how.contains(target)) goTo(step + by)
        else if (mode === 'parts' && target && box.contains(target)) {
          step1Part(by)
          chips.find(chip => chip.dataset.part === selected)?.focus({ preventScroll: true })
        } else if (mode === 'bom' && target && bom.contains(target)) {
          const rows = [...bom.querySelectorAll<HTMLButtonElement>('.bom-open')]
          const at = rows.indexOf(target.closest<HTMLButtonElement>('.bom-open')!)
          rows[clamp(at + by, 0, rows.length - 1)]?.focus()
        } else return
        e.preventDefault()
        e.stopPropagation()
        return
      }
      if (mode !== 'parts' || target?.closest('summary')) return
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
      /** A learning view was asked for before its data came: say so under the model. */
      waiting(next: Mode) {
        views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === next)))
        note.hidden = false
        note.textContent = 'Parça bilgileri yükleniyor…'
      },
      failed() {
        views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === mode)))
        note.hidden = false
        note.textContent = 'Parça bilgileri yüklenemedi. Bağlantını denetleyip görünüm düğmesine yeniden dokun.'
      },
      /** Writes the part list, the bill of materials and the steps once the data is here. */
      fill() {
        note.hidden = true
        if (!list.length) {
          views.forEach(button => { if (button.dataset.view !== 'quest') button.remove() })
          return
        }
        if (!guide) views.find(button => button.dataset.view === 'build')?.remove()
        listBox.innerHTML = list.map(part => '<button type="button" class="part-chip" data-part="' + part.id + '" aria-pressed="false">' +
          ui!.swatch(part.color) + escapeHtml(part.name) + ui!.pathTag(part) + '</button>').join('')
        chips = [...listBox.querySelectorAll<HTMLButtonElement>('.part-chip')]
        bom.innerHTML = ui!.bomMarkup(list)
        if (guide) how.innerHTML = ui!.stepsMarkup(guide, list)
        for (const box of [listBox, bom, how]) ui!.paintSwatches(box)
        items = [...how.querySelectorAll<HTMLElement>('.build-steps > li')]
      },
      show() {
        views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === mode)))
        const about = modes.find(item => item.id === mode)!
        if (hintLong && hintShort) { hintLong.textContent = about.long; hintShort.textContent = about.short }
        note.hidden = true
        box.hidden = mode !== 'parts'
        bom.hidden = mode !== 'bom'
        how.hidden = mode !== 'build'
        explode.setAttribute('aria-pressed', String(apart))
        explode.textContent = apart ? 'Birleştir' : 'Parçalara ayır'
        paint.setAttribute('aria-pressed', String(colour))
        chips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.part === selected)))
        const prev = how.querySelector<HTMLButtonElement>('.build-prev'), next = how.querySelector<HTMLButtonElement>('.build-next')
        if (guide && prev && next) {
          prev.disabled = step <= 0
          next.disabled = step >= guide.steps.length - 1
          how.querySelector('.build-count')!.textContent = 'Adım ' + (step + 1) + ' / ' + guide.steps.length
          how.querySelector<HTMLElement>('.build-line span')!.style.width = ((step + 1) / guide.steps.length * 100).toFixed(1) + '%'
          items.forEach((item, i) => {
            item.dataset.state = i < step ? 'done' : i === step ? 'now' : 'next'
            if (i === step) item.setAttribute('aria-current', 'step')
            else item.removeAttribute('aria-current')
          })
          canvas.dataset.steps = String(guide.steps.length)
        }
        const part = list.find(item => item.id === selected)
        card.hidden = !part
        empty.hidden = !!part
        if (!part) { shownCard = ''; return }
        if (shownCard === part.id) return
        shownCard = part.id
        card.style.borderLeftColor = part.color
        card.innerHTML = ui!.cardMarkup(part, list)
        ui!.paintSwatches(card)
      },
      tip(id: string, x: number, y: number) {
        const part = list.find(item => item.id === id)
        tip.hidden = !part
        if (!part) return
        tip.textContent = part.name
        const where = surface.getBoundingClientRect()
        tip.style.left = Math.max(4, Math.min(x - where.left + 14, where.width - tip.offsetWidth - 4)) + 'px'
        tip.style.top = Math.max(4, y - where.top - 30) + 'px'
      },
      remove() {
        figure?.removeEventListener('keydown', keys)
        figure?.classList.remove('has-views')
        const first = modes[0]
        if (hintLong && hintShort) { hintLong.textContent = first.long; hintShort.textContent = first.short }
        switcher.remove()
        note.remove()
        box.remove()
        bom.remove()
        how.remove()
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
    if (!hoverAt || drag || disposed || mode !== 'parts') return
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
      if (e.pointerType !== 'mouse' || mode !== 'parts') return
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
    // In the parts view a short press selects the part under it, or clears the selection on empty space.
    if (drag && e.pointerId === drag.id && !drag.moved && mode === 'parts') select(partAt(e.clientX, e.clientY))
    drag = undefined
  }
  canvas.onpointercancel = canvas.onlostpointercapture = () => { drag = undefined }
  canvas.onpointerleave = leave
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
  // Test hooks: where each part can be tapped, and how the parts separate and stand.
  const tellAnchors = () => { canvas.dataset.anchors = JSON.stringify(anchors()) }
  const tellMetrics = () => {
    if (!rig) return
    canvas.dataset.metrics = JSON.stringify(rig.audit(apartMs))
    schedule()
  }
  const hooks = (target: HTMLCanvasElement, on: boolean) => {
    const method = on ? 'addEventListener' : 'removeEventListener'
    target[method]('bench-part-anchors', tellAnchors)
    target[method]('bench-part-metrics', tellMetrics)
  }
  hooks(canvas, true)
  function anchors() {
    const rig1 = rig
    if (!rig1) return {}
    const box = canvas.getBoundingClientRect()
    const found: Record<string, [number, number]> = {}
    const boxes = rig1.measure()
    const spots = new Vector3()
    for (const part of rig1.parts) {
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
  const context = keepContext(canvas, {
    lost() {
      contextLost = true
      running = false
      cancelAnimationFrame(frame)
      frame = 0
    },
    restored() {
      contextLost = false
      // The rebuilt programs are compiled again: the live pace is measured afresh.
      liveFrames = 0
      if (!visible || !width || !height) { schedule(); return }
      // Drawn at once, so a context that cannot draw moves this stage to Canvas 2D.
      render(performance.now())
      if (gpu?.getContext().isContextLost()) throw new Error('Context lost again')
    },
    software(next, painter) {
      resizer.unobserve(canvas); intersect.unobserve(canvas); hooks(canvas, false)
      gpu?.dispose()
      canvas = next; gpu = undefined; cpu = painter; contextLost = false
      frameGap = liveFrameMs('canvas2d', devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches)
      budget = liveBudgetMs('canvas2d')
      liveFrames = 0; costly = false
      resizer.observe(canvas); intersect.observe(canvas); hooks(canvas, true)
      resize()
    },
    failed() { if (!disposed) onFailure() },
  })
  const reduced = () => schedule()
  motion.addEventListener('change', reduced)
  resize()
  return {
    get renderer() { return gpu ? 'webgl2' : 'canvas2d' },
    /** Parts that have meshes; empty until a learning view has loaded them. */
    get parts() { return rig ? rig.built() : [] },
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
      context.stop()
      cancelAnimationFrame(hoverFrame)
      panel.remove()
      rig?.unpaint(); rig?.dispose()
      disposeTree(scene); sun.shadow.dispose(); gpu?.dispose(); gpu?.forceContextLoss(); canvas.remove()
      if (own) cue.remove()
      else { cue.textContent = ''; cue.dataset.tone = '' }
    },
  }
}

export type BenchStage = NonNullable<ReturnType<typeof openBench>>
