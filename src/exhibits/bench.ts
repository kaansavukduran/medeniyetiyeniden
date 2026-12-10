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
 * The stage has three views, chosen in its bar: "Görev" (the quest, as above), "Parçalar" (take the
 * model apart, colour code it, tap a part to read its card) and "Nasıl yapılır" (the build guide: step
 * by step, the parts of each step fly into place). Parts and build steps: src/benches/parts and
 * src/benches/build, contract in README.md, "Kendin dene sahneleri".
 */
import { Box3, type Object3D, OrthographicCamera, Raycaster, Scene, Vector2, Vector3 } from 'three'
import { Kit, type BenchExhibit, type BenchView, type Sign } from './kit'
import { disposeTree, legibleText, lightScene, makeCanvas } from './stage'
import { liveBudgetMs, liveFrameMs } from './motion'
import { buildMs, ease, explodeMs, stageOrder, type BenchPart, type BuildGuide } from './parts'
import { drawn, takeApart } from './takeapart'

const chapters = import.meta.glob<Record<string, BenchExhibit>>('../benches/*.ts', { eager: true, import: 'default' })
const scenes: Record<string, BenchExhibit> = Object.assign({}, ...Object.values(chapters))
const partLists = import.meta.glob<Record<string, BenchPart[]>>('../benches/parts/*.ts', { eager: true, import: 'default' })
const sceneParts: Record<string, BenchPart[]> = Object.assign({}, ...Object.values(partLists))
const buildLists = import.meta.glob<Record<string, BuildGuide>>('../benches/build/*.ts', { eager: true, import: 'default' })
const sceneBuilds: Record<string, BuildGuide> = Object.assign({}, ...Object.values(buildLists))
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

type Mode = 'quest' | 'parts' | 'build'
const modes: { id: Mode; name: string; long: string; short: string }[] = [
  { id: 'quest', name: 'Görev', long: 'Kumandalar düzeneği değiştirir · sürükleyerek veya oklarla döndür', short: 'Sürükleyerek döndür' },
  { id: 'parts', name: 'Parçalar', long: 'Dokun: parçayı seç · sürükle: döndür', short: 'Dokun: seç · sürükle: döndür' },
  { id: 'build', name: 'Nasıl yapılır', long: 'Adımlar aşağıda · sürükle: döndür', short: 'Adımlar aşağıda' },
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
  const rig = takeApart(kit, sceneParts[key] ?? [])
  const guide = rig.parts.length ? sceneBuilds[key] : undefined
  const labels = new Map<string, Sign>()
  for (const part of rig.parts) {
    const sign = kit.sign(0, 0, 0, .34)
    sign.sprite.userData.part = ''
    labels.set(part.id, sign)
  }
  // The scene's own signs and plates tell the quest; the parts and build views name the parts instead.
  const partLabels = new Set([...labels.values()].map(sign => sign.sprite))
  const questTexts = kit.texts.map(text => text.sprite).filter(sprite => !partLabels.has(sprite))
  const muted: Object3D[] = []
  const sun = lightScene(scene)
  const camera = new OrthographicCamera(-6, 6, 4, -4, .1, 80)
  const { canvas, gpu, cpu } = makeCanvas('Döndürülebilir üç boyutlu düzenek')
  canvas.classList.add('bench-canvas')
  canvas.dataset.parts = String(rig.built().length)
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
  const apartMs = explodeMs(stageOrder(rig.parts).length)
  let mode: Mode = 'quest'
  let apart = false, clock = 0, clockAt = 0
  let selected = '', hover = '', colour = false
  // Building: the step shown (0-based), when it began, and the frame that holds every step of it.
  const stepOf = new Map<string, number>()
  guide?.steps.forEach((step, i) => step.parts.forEach(id => stepOf.set(id, i)))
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
    step1(now)
    text.restore()
    rig.restore()
    view.live = false
    pose(view)
    lit.clear()
    hidden.clear()
    if (mode === 'build' && guide) {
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
    const boxes = rig.measure()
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
    rig.paint({ selected, hover, colour, lit, hidden })
    if (gpu) gpu.render(scene, camera)
    else cpu!.draw(scene, camera)
    rig.unpaint()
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
  function markAbsent(boxes: Map<string, Box3>) {
    if (mode === 'quest') return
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
      for (const part of rig.parts) {
        const sign = labels.get(part.id)!, box = boxes.get(part.id)!
        const wanted = mode === 'parts' ? all || part.id === hover || part.id === selected : mode === 'build' && lit.has(part.id) && (all || part.id === [...lit][0])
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
  function choose(next: Mode) {
    if (next === mode || (next !== 'quest' && !rig.parts.length) || (next === 'build' && !guide)) return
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
      step = -1
      goTo(0)
    }
    panel.tip('', 0, 0)
    panel.show()
    schedule()
  }
  /**
   * The stage's views and their tools. The view switch sits in the stage's bar; the part tools, the
   * part card and the build steps open under the model, never over it.
   */
  function partPanel() {
    const figure = surface.closest('figure') ?? surface.parentElement
    const bar = figure?.querySelector<HTMLElement>('figcaption')
    const list = rig.parts
    const switcher = document.createElement('div')
    switcher.className = 'bench-modes'
    switcher.setAttribute('role', 'group')
    switcher.setAttribute('aria-label', 'Düzenek görünümü')
    switcher.innerHTML = modes.filter(item => item.id !== 'build' || guide).map(item =>
      '<button type="button" data-view="' + item.id + '" aria-pressed="' + (item.id === 'quest') + '">' + item.name + '</button>').join('')
    const box = document.createElement('div')
    box.className = 'bench-parts'
    box.hidden = true
    box.innerHTML = '<div class="part-tools" role="group" aria-label="Parça görünümü">' +
      '<button type="button" class="part-explode" aria-pressed="false" aria-keyshortcuts="E">Parçalara ayır</button>' +
      '<button type="button" class="part-colour" aria-pressed="false" aria-keyshortcuts="C">Renk kodu</button></div>' +
      '<div class="part-list" role="group" aria-label="Parçalar">' + list.map(part => '<button type="button" class="part-chip" data-part="' + part.id +
        '" aria-pressed="false"><span class="part-swatch" style="background:' + part.color + '"></span>' + escapeHtml(part.name) + '</button>').join('') + '</div>' +
      '<p class="part-empty">Bir parçaya dokun ya da listeden seç.</p>' +
      '<section class="part-card" hidden aria-live="polite"><div class="part-head"><span class="part-swatch"></span>' +
      '<p class="part-name"><strong></strong> <span class="part-group"></span></p>' +
      '<button type="button" class="part-close" aria-label="Seçimi kaldır" title="Seçimi kaldır (Esc)">×</button></div>' +
      '<p class="part-plain"></p><p class="part-like"><b>Benzetme · </b><span></span></p><p class="part-without"><b>Olmasaydı · </b><span></span></p>' +
      '<details class="part-detail"><summary>Ayrıntı</summary><p></p></details></section>'
    const named = new Map(list.map(part => [part.id, part]))
    const how = document.createElement('section')
    how.className = 'bench-build'
    how.hidden = true
    how.setAttribute('aria-label', 'Nasıl yapılır')
    if (guide) how.innerHTML = '<p class="build-needs"><strong>Gerekenler</strong> ' + escapeHtml(guide.needs.join(', ')) + '</p>' +
      '<div class="build-nav" role="group" aria-label="Yapım adımı">' +
      '<button type="button" class="build-prev" aria-label="Önceki adım">‹ Önceki</button>' +
      '<p class="build-progress"><span class="build-count" aria-live="polite"></span><span class="build-line"><span></span></span></p>' +
      '<button type="button" class="build-next" aria-label="Sonraki adım">Sonraki ›</button></div>' +
      '<ol class="build-steps">' + guide.steps.map((item, i) => '<li data-step="' + i + '"><button type="button" class="build-step">' +
        '<span class="build-text">' + escapeHtml(item.text) + '</span><span class="build-parts">' + item.parts.map(id => named.get(id)).filter(part => part).map(part =>
          '<span class="build-part" data-part="' + part!.id + '"><span class="part-swatch" style="background:' + part!.color + '"></span>' + escapeHtml(part!.name) + '</span>').join('') +
        '</span></button></li>').join('') + '</ol>' +
      '<p class="build-absent" hidden>Soluk adlı parça şu anki görev durumunda sahnede görünmüyor. Görev görünümündeki kumandalar onu sahneye getirir.</p>' +
      '<p class="build-check"><strong>Kontrol</strong> ' + escapeHtml(guide.check) + '</p>' +
      '<p class="build-stop"><strong>Durma koşulu</strong> ' + escapeHtml(guide.stop) + '</p>'
    const tip = document.createElement('span')
    tip.className = 'part-tip'
    tip.hidden = true
    surface.append(tip)
    if (list.length) {
      const cueSlot = bar?.querySelector('.bench-cue')
      if (bar) bar.insertBefore(switcher, cueSlot ?? null)
      else figure?.append(switcher)
      figure?.append(box, how)
      figure?.classList.add('has-views')
    }
    const hintLong = bar?.querySelector<HTMLElement>('.hint-long'), hintShort = bar?.querySelector<HTMLElement>('.hint-short')
    const views = [...switcher.querySelectorAll<HTMLButtonElement>('button')]
    views.forEach(button => { button.onclick = () => choose(button.dataset.view as Mode) })
    const explode = box.querySelector<HTMLButtonElement>('.part-explode')!
    const paint = box.querySelector<HTMLButtonElement>('.part-colour')!
    const chips = [...box.querySelectorAll<HTMLButtonElement>('.part-chip')]
    const card = box.querySelector<HTMLElement>('.part-card')!
    const empty = box.querySelector<HTMLElement>('.part-empty')!
    explode.onclick = () => separate(!apart)
    paint.onclick = () => code(!colour)
    box.querySelector<HTMLButtonElement>('.part-close')!.onclick = () => { select(''); chips[0]?.focus({ preventScroll: true }) }
    chips.forEach(chip => { chip.onclick = () => select(chip.dataset.part === selected ? '' : chip.dataset.part!) })
    const prev = how.querySelector<HTMLButtonElement>('.build-prev'), next = how.querySelector<HTMLButtonElement>('.build-next')
    const items = [...how.querySelectorAll<HTMLElement>('.build-steps li')]
    if (prev && next) {
      prev.onclick = () => goTo(step - 1)
      next.onclick = () => goTo(step + 1)
    }
    items.forEach((item, i) => { item.querySelector('button')!.onclick = () => goTo(i) })
    // On the step control the arrows move between steps; they never reach the page turn.
    const stepKeys = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
      goTo(step + (e.key === 'ArrowLeft' ? -1 : 1))
      e.preventDefault()
      e.stopPropagation()
    }
    how.querySelector<HTMLElement>('.build-nav')?.addEventListener('keydown', stepKeys)
    how.querySelector<HTMLElement>('.build-steps')?.addEventListener('keydown', stepKeys)
    const keys = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || mode !== 'parts') return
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
        views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === mode)))
        const about = modes.find(item => item.id === mode)!
        if (hintLong && hintShort && list.length) { hintLong.textContent = about.long; hintShort.textContent = about.short }
        box.hidden = mode !== 'parts'
        how.hidden = mode !== 'build'
        explode.setAttribute('aria-pressed', String(apart))
        explode.textContent = apart ? 'Birleştir' : 'Parçalara ayır'
        paint.setAttribute('aria-pressed', String(colour))
        chips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.part === selected)))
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
        if (!part) return
        card.querySelectorAll<HTMLElement>('.part-swatch').forEach(swatch => { swatch.style.background = part.color })
        card.style.borderLeftColor = part.color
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
        tip.style.left = Math.max(4, Math.min(x - where.left + 14, where.width - tip.offsetWidth - 4)) + 'px'
        tip.style.top = Math.max(4, y - where.top - 30) + 'px'
      },
      remove() {
        figure?.removeEventListener('keydown', keys)
        figure?.classList.remove('has-views')
        const first = modes[0]
        if (hintLong && hintShort) { hintLong.textContent = first.long; hintShort.textContent = first.short }
        switcher.remove()
        box.remove()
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
   * The physics audit of the parts, for the tests (the exploded-3d checks on mesh boxes): each part's
   * size (mean of its box sides) and how far it goes; the pairs whose boxes still overlap at full
   * separation; the pairs that run into each other on the way (24 steps; overlaps already there when
   * assembled, a part sitting in another's hollow, are excepted); parts that dip under the floor; and,
   * assembled, the parts that rest on nothing: not on the floor and not, through a chain of touching
   * parts, on the carrier.
   */
  function metrics() {
    const size = new Vector3(), shared = new Box3(), inner = new Vector3(), other = new Vector3(), grown = new Box3()
    const volume = (v: Vector3) => Math.max(v.x, .03) * Math.max(v.y, .03) * Math.max(v.z, .03)
    // Two parts clash when a mesh of one takes up more than 15 % of a mesh of the other.
    const seen = new Map<string, string>()
    const clashes = () => {
      const found: string[] = []
      const pieces = rig.pieces()
      const near = (box: Box3) => [box.min, box.max].map(v => [v.x, v.y, v.z].map(n => n.toFixed(2)).join(' ')).join(' … ')
      rig.parts.forEach((a, i) => rig.parts.slice(i + 1).forEach(b => {
        const hit = pieces.get(a.id)!.some(one => pieces.get(b.id)!.some(two => {
          // Faces that only touch are fine: the boxes must overlap by more than 2 hundredths of a unit.
          shared.copy(one).expandByScalar(-.02)
          if (shared.isEmpty() || !shared.intersectsBox(two)) return false
          shared.intersect(two).getSize(inner)
          const clash = volume(inner) > .15 * Math.min(volume(one.getSize(size)), volume(two.getSize(other)))
          if (clash && !seen.has(a.id + '|' + b.id)) seen.set(a.id + '|' + b.id, near(one) + ' × ' + near(two))
          return clash
        }))
        if (hit) found.push(a.id + '|' + b.id)
      }))
      return found
    }
    const at = (ms: number) => { rig.restore(); rig.separate(ms); return rig.measure() }
    const carriers = new Set(rig.parts.filter(part => part.carrier || part.explode.every(v => v === 0)).map(part => part.id))
    const restBoxes = new Map([...at(0)].map(([id, box]) => [id, box.clone()]))
    const rest = new Set(clashes())
    seen.clear()
    // Support: touching means mesh boxes within a tenth of a unit; the floor is y = 0.
    const pieces = rig.pieces()
    const held = new Set<string>()
    for (const part of rig.parts) {
      const own = pieces.get(part.id)!
      if (carriers.has(part.id) || own.some(piece => piece.min.y <= .06)) held.add(part.id)
    }
    for (let grew = true; grew;) {
      grew = false
      for (const part of rig.parts) {
        if (held.has(part.id) || !pieces.get(part.id)!.length) continue
        const touches = pieces.get(part.id)!.some(one => { grown.copy(one).expandByScalar(.1); return [...held].some(id => pieces.get(id)!.some(two => grown.intersectsBox(two))) })
        if (touches) { held.add(part.id); grew = true }
      }
    }
    const floating = rig.parts.filter(part => !part.floating && pieces.get(part.id)!.length && !held.has(part.id)).map(part => part.id)
    // How far each part that rests on nothing is from the nearest part that is held.
    const gapOf = (a: Box3, b: Box3) => Math.hypot(...(['x', 'y', 'z'] as const).map(axis => Math.max(0, a.min[axis] - b.max[axis], b.min[axis] - a.max[axis])))
    const gaps = Object.fromEntries(floating.map(id => [id, +Math.min(...pieces.get(id)!.flatMap(one => [...held].flatMap(other => pieces.get(other)!.map(two => gapOf(one, two))))).toFixed(3)]))
    // A part's size is that of its largest piece (mean of the box sides): a part spread over the scene is not one big block.
    const sizes = new Map(rig.parts.map(part => [part.id, Math.max(0, ...pieces.get(part.id)!.map(piece => (piece.getSize(size).x + size.y + size.z) / 3))]))
    const round = (v: Vector3) => [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]
    const path = new Set<string>(), floor = new Set<string>()
    let final: string[] = []
    const spans = new Map<string, number[][]>()
    for (let i = 1; i <= 24; i++) {
      const boxes = at(apartMs * i / 24)
      for (const pair of clashes()) if (!rest.has(pair)) path.add(pair)
      // Nothing that leaves goes under the floor, or under where it stood if it already sat below it.
      boxes.forEach((box, id) => { if (!carriers.has(id) && !box.isEmpty() && box.min.y < Math.min(0, restBoxes.get(id)!.min.y) - .01) floor.add(id) })
      if (i === 24) boxes.forEach((box, id) => { if (!box.isEmpty()) spans.set(id, [round(box.min), round(box.max)]) })
      // A carrier (table, ground) holds the others; a box around a whole terrain says nothing about touching it.
      if (i === 24) final = clashes().filter(pair => pair.split('|').every(id => !carriers.has(id)))
    }
    rig.restore()
    schedule()
    return {
      parts: rig.parts.map(part => ({ id: part.id, size: +sizes.get(part.id)!.toFixed(2), shift: +Math.hypot(...part.explode).toFixed(2), box: spans.get(part.id) })),
      final, path: [...path], floor: [...floor], floating, gaps, stray: rig.stray,
      // Where each clash was first seen: the two mesh boxes.
      where: Object.fromEntries([...path, ...final].map(pair => [pair, seen.get(pair) ?? ''])),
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
