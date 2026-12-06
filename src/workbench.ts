import './quest.css'
import { benches, format, questValues, type Bench, type LabName } from './labs'
import { modelHeight, modelWidth, polygon, rectangle } from './scene'
import { trackDrag } from './drag'
import { anatomyFirst, anatomyMarkup, anatomySwitch, connectAnatomy, connectGrip, makeRig } from './anatomy/view'
import type { connectAlignmentView } from './anatomy/alignment-view'
import './anatomy/alignment-view.css'

const alignmentViewMarkup = '<figure class="alignment-orbit" aria-busy="true">' +
  '<div class="orbit-title"><strong>Mil hizalama düzeneği</strong><span>360°</span></div>' +
  '<p class="orbit-loading" role="status">3B model yükleniyor…</p>' +
  '<canvas class="orbit-canvas" tabindex="0" role="img" aria-label="Döndürülebilir mil ve rulman modeli" aria-describedby="orbit-instructions"></canvas>' +
  '<div class="orbit-tools" role="group" aria-label="Üç boyutlu model kontrolleri">' +
  '<button type="button" data-orbit-turn="-1" aria-label="Sola çevir">↶</button>' +
  '<button type="button" data-orbit-turn="1" aria-label="Sağa çevir">↷</button>' +
  '<button type="button" class="orbit-explode" aria-pressed="false">Parçaları ayır</button>' +
  '<button type="button" class="orbit-reset" aria-label="Başlangıç açısına dön">Sıfırla</button></div>' +
  '<figcaption id="orbit-instructions">Modeli sürükle veya ok tuşlarını kullan. İkinci yatağın yüksekliği değişince mil ve ibre birlikte hareket eder.</figcaption>' +
  '<div class="orbit-feedback"></div></figure>'

const alignmentFallback = '<p class="orbit-fallback" hidden role="status">Bu cihazda 3B görünüm açılamadı. Düzeneği teknik levhada kullanabilirsin.</p>'

export interface LabOptions {
  saveStock: (stock: number) => void
  /** The page's quest was completed earlier. The bench opens in free play with the worked example. */
  solved: boolean
  /** Called once when the player completes the quest for the first time on this page view. */
  onSolved: () => void
  /** Called after every press of Dene while the quest is open: true when the quest is met. */
  onChecked?: (ok: boolean) => void
  /** Called when the reader changes the model, so the scene banner can react. */
  onWork?: () => void
}

const escapeHtml = (value: string) => value.replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]!))

export function labMarkup(name: LabName) {
  const bench: Bench = benches[name]
  const orbit = name === 'alignment'
  const anatomy = anatomyFirst(name) && !orbit
  const isoControls = name === 'observation' ? '<div class="iso-actions"><button type="button" data-branch="0" aria-pressed="false">Birinci dalı incele</button><button type="button" data-branch="1" aria-pressed="false">İkinci dalı incele</button></div>' :
    name === 'wheel' ? '<div class="iso-actions"><button type="button" data-iso-coupling aria-pressed="false">Mili bağla</button></div>' : ''
  return '<fieldset class="bench quest-open"><legend>' + bench.title + '</legend>' +
    '<div class="quest-head"><p class="quest-task"><span class="quest-badge">Görev</span> <span class="quest-text">' + escapeHtml(bench.quest.task) + '</span></p>' +
    '<p class="quest-free" hidden>Serbest dene. Ayarları dilediğin gibi değiştir.</p></div>' +
    anatomySwitch(anatomy, orbit) + (orbit ? alignmentFallback : '') + '<div class="atlas-stage"><div class="bench-figure"' + (anatomy || orbit ? ' hidden' : '') + '><canvas class="model" width="' + modelWidth + '" height="' + modelHeight + '" aria-hidden="true"></canvas>' +
    (draggable[name] ? '<button class="bench-part drag-handle" type="button" aria-label="' + draggable[name]!.label + '"></button>' : '') +
    (name === 'observation' ? branchSpots.map((spot, index) => '<button class="model-spot branch-target" type="button" style="left:' + spot.left + '%;top:' + spot.top +
      '%" data-branch="' + index + '" aria-label="' + spot.label + '" aria-pressed="false">' + (index + 1) + '</button>').join('') : '') +
    (name === 'wheel' ? '<button class="model-spot coupling" type="button" style="left:' + couplingSpot.left + '%;top:' + couplingSpot.top + '%" aria-pressed="false" aria-label="Mili çarka bağla">Bağla</button>' : '') +
    '</div>' + anatomyMarkup(bench.title, anatomy, name, isoControls) + (orbit ? alignmentViewMarkup : '') + '</div>' + (name === 'observation' ? '<dl class="field-record"><div><dt>Gördüğüm iz</dt><dd></dd></div><div><dt>Olası açıklama</dt><dd></dd></div></dl>' : '') +
    '<div class="bench-feedback"><p class="bench-reading" role="status"></p></div><p class="quest-status" role="status"></p>' +
    '<div class="bench-controls">' + bench.controls.map((control, index) => {
      const id = 'dial-' + index
      // Set from the model itself; the form control stays in the DOM for the read-outs but is not shown.
      if (bench.inModel?.includes(index)) {
        return '<label class="bench-toggle" data-control="' + index + '" data-in-model hidden><input type="checkbox" id="' + id + '" tabindex="-1"' + (control.value ? ' checked' : '') +
          '><span>' + control.label + '</span></label>'
      }
      if (control.options) {
        return '<label class="bench-toggle" for="' + id + '" data-control="' + index + '"><span>' + control.label + '</span><select id="' + id + '">' +
          control.options.map((label, step) => '<option value="' + step + '"' + (step === control.value ? ' selected' : '') + '>' + label + '</option>').join('') +
          '</select></label>'
      }
      if (control.max === 1 && control.min === 0) {
        return '<label class="bench-toggle" data-control="' + index + '"><input type="checkbox" id="' + id + '"' + (control.value ? ' checked' : '') +
          '><span>' + control.label + '</span></label>'
      }
      return '<label class="model-control" for="' + id + '" data-control="' + index + '"><span>' + control.label + '</span><input type="range" id="' + id +
        '" min="' + control.min + '" max="' + control.max + '" step="' + (control.step ?? 1) + '" value="' + control.value +
        '"><output for="' + id + '"></output></label>'
    }).join('') + '</div><div class="form-actions">' +
    '<button class="primary quest-check" type="button">Dene</button>' +
    '<button class="secondary quest-retry" type="button" hidden>Görevi yeniden dene</button>' +
    '<button class="secondary bench-reset" type="button">Örneğe dön</button>' +
    (name === 'wheel' ? '<button class="secondary bench-motion" type="button" aria-pressed="false">Çarkı çalıştır</button>' : '') +
    (bench.saveStock ? '<button class="secondary bench-save" type="button">Su defterine yaz</button><span class="bench-saved" role="status"></span>' : '') +
    '</div></fieldset>'
}

// Model coordinates are 360 x 110 logical pixels; buttons are placed in percent of that.
const branchX = [62, 160]
// Branch buttons sit on the upper trunk so the trace on the limb stays visible.
const branchSpots = branchX.map((x, index) => ({ left: (x + 5) / 3.6, top: 27 / 1.1, label: index ? 'İkinci dalı incele' : 'Birinci dalı incele' }))
const couplingSpot = { left: 204 / 3.6, top: 80 / 1.1 }

const draggable: Partial<Record<LabName, {
  label: string
  position: (values: number[]) => [number, number]
  x?: number
  y?: number
  scale: number
}>> = {
  focus: { label: 'Ekranı taşı. Ok tuşlarıyla da hareket eder.', position: ([x]) => [156 + x * 3.1, 54], x: 0, scale: 3.1 },
  alignment: { label: 'İkinci yatağı yükselt veya alçalt. Ok tuşlarıyla da hareket eder.', position: ([, y]) => [269, 83 - (y - 6) * 3], y: 1, scale: -3 },
  layers: { label: 'Üst deseni kaydır. Ok tuşlarıyla da hareket eder.', position: ([x, y]) => [180 + x * 4, 55 + y * 4], x: 0, y: 1, scale: 4 },
  ruler: { label: 'Kopya cetveli taşı. Ok tuşlarıyla da hareket eder.', position: ([x]) => [168 + x * 2, 68], x: 0, scale: 2 },
}

export function connectLab(root: HTMLElement, name: LabName, options: LabOptions) {
  const bench: Bench = benches[name]
  const { quest } = bench
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!
  const inputs = [...root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('.bench-controls input, .bench-controls select')]
  const wrappers = [...root.querySelectorAll<HTMLElement>('[data-control]')]
  const result = root.querySelector<HTMLElement>('.bench-reading')!
  const status = root.querySelector<HTMLElement>('.quest-status')!
  const badge = root.querySelector<HTMLElement>('.quest-badge')!
  const freeNote = root.querySelector<HTMLElement>('.quest-free')!
  const check = root.querySelector<HTMLButtonElement>('.quest-check')!
  const retry = root.querySelector<HTMLButtonElement>('.quest-retry')!
  const part = root.querySelector<HTMLButtonElement>('.bench-part')
  const handle = draggable[name]
  const saved = root.querySelector<HTMLElement>('.bench-saved')
  const save = root.querySelector<HTMLButtonElement>('.bench-save')
  const isCheckbox = (input: HTMLInputElement | HTMLSelectElement): input is HTMLInputElement => input.type === 'checkbox'
  const values = () => inputs.map(input => isCheckbox(input) ? Number(input.checked) : Number(input.value))
  const defaults = bench.controls.map(control => control.value)
  const start = quest.start ?? defaults
  const locked = new Set(quest.lock ?? [])
  const hidden = new Set(quest.hide ?? [])
  let solved = options.solved
  let questMode = !solved
  let memory = 0
  let angle = 0
  let shaftAngle = 0
  let changes = 0
  let solvedAt = 0
  let stopCelebration: (() => void) | undefined
  let branch = -1
  const branches = [...root.querySelectorAll<HTMLButtonElement>('[data-branch]')]
  const record = root.querySelector<HTMLElement>('.field-record')
  const couplings = [...root.querySelectorAll<HTMLButtonElement>('.coupling, [data-iso-coupling]')]
  const full = () => questValues(bench, values(), memory)
  const work = () => options.onWork?.()
  const anatomy = connectAnatomy(root, root.querySelector<HTMLElement>('.bench-figure')!, () => {
    moveReadout()
    update()
  })
  const placeGrip = connectGrip(anatomy.figure, name, inputs[name === 'alignment' ? 1 : 0] as HTMLInputElement)
  const figureReadout = anatomy.figure.querySelector('.iso-feedback')!
  const regularReadout = root.querySelector('.bench-feedback')!
  const orbit = root.querySelector<HTMLElement>('.alignment-orbit')
  const orbitReadout = orbit?.querySelector('.orbit-feedback')
  const orbitVisible = () => !!orbit && !orbit.hidden
  let viewer: ReturnType<typeof connectAlignmentView>
  let disposed = false
  function showOrbitFallback() {
    const button = root.querySelector<HTMLButtonElement>('[data-atlas-view="orbit"]')!
    const hadFocus = button === document.activeElement || orbit?.contains(document.activeElement)
    button.disabled = true
    root.querySelector<HTMLElement>('.orbit-fallback')!.hidden = false
    if (orbitVisible()) anatomy.select('anatomy')
    if (hadFocus) root.querySelector<HTMLButtonElement>('[data-atlas-view="anatomy"]')!.focus()
  }
  function moveReadout() {
    const destination = orbitVisible() ? orbitReadout! : anatomy.visible ? figureReadout : regularReadout
    destination.append(result)
  }
  moveReadout()

  function setValues(next: number[]) {
    next.forEach((value, index) => {
      const input = inputs[index]
      if (isCheckbox(input)) input.checked = !!value
      else input.value = String(value)
    })
  }

  function paint() {
    const all = full()
    if (orbitVisible()) {
      viewer?.update(all)
    } else if (anatomy.visible) {
      anatomy.draw([all.join(','), branch, memory].join('|'), () => makeRig(name, all, { branch, memory, angle }))
      if (name === 'wheel') anatomy.turn(angle, shaftAngle)
      placeGrip?.()
    } else paintBench(canvas, name, all, angle, questMode, branch)
  }

  function update() {
    const v = values()
    if (bench.memory) memory = bench.memory(v, memory)
    const all = questValues(bench, v, memory)
    const reading = questMode && quest.live ? quest.live(all) : bench.reading(all)
    result.textContent = (orbitVisible() || anatomy.visible) && name === 'alignment' ? reading + ' Yükseklik farkı · ' + format(v[1] - v[0]) + ' mm.' : reading
    inputs.forEach((input, index) => {
      const output = input.parentElement!.querySelector('output')
      if (output) {
        const unit = bench.controls[index].unit
        output.textContent = format(v[index]) + (unit ? ' ' + unit : '')
        input.setAttribute('aria-valuetext', output.textContent)
      }
    })
    if (saved) saved.textContent = ''
    if (save && bench.saveStock) save.disabled = bench.saveStock(v) < 0
    if (part && handle) {
      const [x, y] = handle.position(v)
      part.style.left = x / 3.6 + '%'
      part.style.top = y / 1.1 + '%'
    }
    if (record) {
      // The field record keeps what was seen apart from what it may mean, like the notebook.
      const [seen, meaning] = record.querySelectorAll('dd')
      // Always on the page, so opening a branch fills it in place instead of pushing the controls down.
      record.classList.toggle('is-empty', branch < 0)
      branches.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.branch) === branch)))
      seen.textContent = branch < 0 ? 'Modelde bir dala dokun.' : branch === 1 ? 'İkinci dalda da aynı hizada çamur çizgisi ve kuru ot var.' : 'Birinci dalda çamur çizgisi ve kuru ot var.'
      meaning.textContent = branch < 0 ? 'Gördüğün izi yazdıktan sonra açıklamayı ayrı düşün.' : v[2] ? 'İki daldaki iz aynı yükseklikte. Su buraya kadar yükselmiş olabilir.'
        : 'Tek bir iz suyun seviyesini kesinleştirmez. Yakındaki dallarla karşılaştır.'
    }
    for (const coupling of couplings) {
      coupling.setAttribute('aria-pressed', String(!!v[1]))
      coupling.setAttribute('aria-label', v[1] ? 'Mili çarktan ayır' : 'Mili çarka bağla')
      coupling.textContent = v[1] ? 'Ayır' : 'Bağla'
    }
    paint()
  }

  function applyMode() {
    root.classList.toggle('quest-open', questMode)
    root.classList.toggle('quest-done', !questMode)
    badge.textContent = questMode ? 'Görev' : 'Görev tamam'
    freeNote.hidden = questMode
    check.hidden = !questMode
    retry.hidden = questMode
    inputs.forEach((input, index) => {
      input.disabled = questMode && locked.has(index)
      wrappers[index].hidden = (questMode && hidden.has(index)) || wrappers[index].hasAttribute('data-in-model')
      wrappers[index].classList.toggle('quest-given', questMode && locked.has(index))
    })
    if (part && handle) {
      const index = handle.x ?? handle.y!
      part.hidden = questMode && locked.has(index)
    }
  }

  function say(text: string, tone: 'hint' | 'praise' | '') {
    status.textContent = text
    status.dataset.tone = tone
  }

  function hintText() {
    return quest.hint?.(full()) ?? 'Henüz olmadı. Modelde neyin değiştiğine bak ve yeniden dene.'
  }

  function succeed() {
    const hadFocus = document.activeElement === check
    questMode = false
    solvedAt = performance.now()
    applyMode()
    update()
    say(quest.praise, 'praise')
    stopCelebration?.()
    if (!anatomy.visible && !orbitVisible()) stopCelebration = celebrate(canvas, paint)
    if (hadFocus) retry.focus({ preventScroll: true })
    if (!solved) {
      solved = true
      options.onSolved()
    }
    options.onChecked?.(true)
  }

  function attempt() {
    if (!questMode) return
    changes = 0
    if (quest.met(full())) succeed()
    else {
      say(hintText(), 'hint')
      options.onChecked?.(false)
    }
  }

  function committed() {
    if (!questMode) return
    changes++
    if (status.dataset.tone === 'hint') say('', '')
    if (changes >= 3 && !quest.met(full())) {
      changes = 0
      say('İpucu · ' + hintText(), 'hint')
    }
  }

  inputs.forEach(input => {
    input.addEventListener('input', () => { update(); work() })
    input.addEventListener('change', committed)
  })
  branches.forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.branch)
    branch = index
    // Inspecting the second branch is the notebook's "second trace".
    if (index === 1) setValues(values().map((value, control) => control === 2 ? 1 : value))
    update()
    work()
    if (index === 1) committed()
  }))
  couplings.forEach(button => button.addEventListener('click', () => {
    if (inputs[1].disabled) return
    setValues(values().map((value, control) => control === 1 ? 1 - value : value))
    update()
    work()
    committed()
  }))
  check.addEventListener('click', attempt)
  retry.addEventListener('click', () => {
    // A second press of the key that solved the quest must not reopen it at once.
    if (performance.now() - solvedAt < 700) return
    stopCelebration?.()
    questMode = true
    memory = 0
    changes = 0
    branch = -1
    setValues(start)
    applyMode()
    update()
    say('', '')
    check.focus({ preventScroll: true })
  })
  root.querySelector('.bench-reset')?.addEventListener('click', () => {
    setValues(defaults.map((value, index) => questMode && locked.has(index) ? start[index] : value))
    memory = 0
    angle = 0
    shaftAngle = 0
    changes = 0
    branch = -1
    if (questMode) say('', '')
    update()
  })
  save?.addEventListener('click', () => {
    const stock = bench.saveStock?.(values())
    if (stock === undefined || stock < 0) return
    options.saveStock(stock)
    if (saved) saved.textContent = format(stock) + ' L güncel krokinin su kaydına yazıldı.'
  })
  const motion = root.querySelector<HTMLButtonElement>('.bench-motion')
  if (motion) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let tickAt: number | undefined
    let playing = false
    const observer = new IntersectionObserver(entries => {
      if (!playing || !root.isConnected) { stop(); return }
      if (entries[entries.length - 1].isIntersecting) {
        if (!frame) frame = requestAnimationFrame(spin)
      } else {
        cancelAnimationFrame(frame)
        frame = 0
        tickAt = undefined
      }
    }, { rootMargin: '120px 0px' })
    const stop = () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      frame = 0
      tickAt = undefined
      playing = false
      motion.setAttribute('aria-pressed', 'false')
      motion.textContent = 'Çarkı çalıştır'
    }
    function spin(now: number) {
      if (!root.isConnected || reduced.matches) { stop(); return }
      const v = values()
      const dt = tickAt === undefined ? 0 : Math.min(75, now - tickAt)
      if (v[0]) {
        const step = v[0] * .00053 * dt
        angle = (angle + step) % (2 * Math.PI)
        if (v[1]) shaftAngle = (shaftAngle + step) % (2 * Math.PI)
        paint()
      }
      tickAt = now
      frame = requestAnimationFrame(spin)
    }
    motion.addEventListener('click', () => {
      if (playing) { stop(); return }
      if (reduced.matches) {
        const [flow, connected] = values()
        angle += flow * .1
        if (connected) shaftAngle += flow * .1
        update()
        return
      }
      motion.setAttribute('aria-pressed', 'true')
      motion.textContent = 'Çarkı durdur'
      playing = true
      observer.observe(root.querySelector('.atlas-stage')!)
    })
    root.querySelector('.bench-reset')?.addEventListener('click', stop)
  }

  if (part && handle) {
    const move = (index: number, value: number) => {
      if (questMode && locked.has(index)) return
      const { min, max, step = 1 } = bench.controls[index]
      const snapped = min + Math.round((value - min) / step) * step
      inputs[index].value = String(Math.max(min, Math.min(max, snapped)))
    }
    trackDrag(part, down => {
      const before = values()
      const scale = canvas.getBoundingClientRect().width / 360 * handle.scale
      return (event, ended, cancelled) => {
        if (cancelled) before.forEach((value, index) => move(index, value))
        else {
          if (handle.x !== undefined) move(handle.x, before[handle.x] + (event.clientX - down.clientX) / scale)
          if (handle.y !== undefined) move(handle.y, before[handle.y] + (event.clientY - down.clientY) / (handle.x === undefined ? scale : Math.abs(scale)))
        }
        update()
        work()
        if (ended) {
          part.focus({ preventScroll: true })
          if (!cancelled) committed()
        }
      }
    })
    part.addEventListener('keydown', event => {
      const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
      const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown'
      const index = horizontal ? handle.x : vertical ? handle.y : undefined
      if (event.key === 'Enter' && questMode) {
        event.preventDefault()
        attempt()
        return
      }
      if (index === undefined) return
      event.preventDefault()
      const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1
      const sign = vertical && handle.x === undefined ? Math.sign(handle.scale) : 1
      move(index, values()[index] + direction * sign * (bench.controls[index].step ?? 1))
      update()
      work()
      committed()
    })
  }
  setValues(questMode ? start : defaults)
  applyMode()
  update()
  if (orbit) {
    void import('./anatomy/alignment-view').then(({ connectAlignmentView }) => {
      if (disposed) return
      viewer = connectAlignmentView(orbit, showOrbitFallback)
      if (!viewer) showOrbitFallback()
      else {
        orbit.removeAttribute('aria-busy')
        paint()
      }
    }).catch(() => { if (!disposed) showOrbitFallback() })
  }
  if (solved) say('Bu görevi tamamladın.', '')
  return () => {
    disposed = true
    viewer?.dispose()
    stopCelebration?.()
  }
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

/** Pixel confetti over a model canvas for under 1.2 s. Draws nothing when the reader prefers reduced motion. Returns a stop function. */
export function celebrate(canvas: HTMLCanvasElement, repaint: () => void) {
  if (reducedMotion.matches || typeof requestAnimationFrame !== 'function') return () => {}
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const unit = canvas.width / 360
  const height = canvas.height / unit
  const colors = ['#efd18c', '#468481', '#b4784d', '#65805b', '#d4dec8', '#9e6145']
  const pieces = Array.from({ length: 42 }, (_, index) => ({
    x: 180 + Math.cos(index * 2.4) * 20,
    y: height * .45,
    vx: Math.cos(index * 2.4) * (50 + (index * 37) % 70),
    vy: -60 - (index * 53) % 90,
    color: colors[index % colors.length],
    size: index % 3 ? 3 : 4,
  }))
  const duration = 1000
  const begin = performance.now()
  let frame = 0
  const draw = (now: number) => {
    const elapsed = now - begin
    repaint()
    if (!canvas.isConnected || elapsed >= duration || reducedMotion.matches) { frame = 0; return }
    const t = elapsed / 1000
    for (const piece of pieces) {
      const x = Math.round(piece.x + piece.vx * t)
      const y = Math.round(piece.y + piece.vy * t + 160 * t * t)
      // Whole pixel blocks only, so the confetti matches the pixel art.
      if ((Math.floor(elapsed / 90) + x) % 5 !== 0) rectangle(ctx, piece.color, x, y, piece.size, piece.size)
    }
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    repaint()
  }
}

const imageAt = (object: number) => 15 * object / (object - 15)
const programRun = (slots: number[]) => {
  let register = 0
  const trace = [0]
  for (const slot of slots) {
    if (slot === 3) { trace.push(register); break }
    register += slot + 2
    trace.push(register)
  }
  return trace
}

function paintBench(canvas: HTMLCanvasElement, name: LabName, v: number[], angle: number, quest: boolean, branch = -1) {
  const ctx = canvas.getContext('2d')!
  const unit = canvas.width / 360
  const rect = (color: string, x: number, y: number, w: number, h: number) => rectangle(ctx, color, x, y, w, h)
  const shape = (color: string, points: [number, number][]) => polygon(ctx, color, points)
  const ink = '#34493b'
  const green = '#65805b'
  const light = '#e8dcc2'
  const amber = '#b4784d'
  const teal = '#468481'
  const pale = '#a4c3ad'
  const rust = '#9e6145'
  const grey = '#aaa18b'
  const disc = (color: string, x: number, y: number, radius: number, angle = 0, teeth = 0) => {
    const sides = teeth ? teeth * 4 : 32
    shape(color, Array.from({ length: sides }, (_, index) => {
      const a = index * Math.PI * 2 / sides + angle
      const r = teeth && index % 4 < 2 ? radius - 4 : radius
      return [x + Math.cos(a) * r, y + Math.sin(a) * r]
    }))
  }
  rect('#eee6d3', 0, 0, 360, 110)
  for (let x = 12; x < 360; x += 12) rect('#dfd7c4', x, 0, .5, 110)
  for (let y = 12; y < 110; y += 12) rect('#dfd7c4', 0, y, 360, .5)
  const path = (color: string, points: [number, number][], size = 1) => {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1]
      const [nextX, nextY] = points[i]
      const count = Math.max(Math.abs(nextX - x), Math.abs(nextY - y), 1)
      for (let n = 0; n <= count; n++) rect(color, x + (nextX - x) * n / count - (size - 1) / 2, y + (nextY - y) * n / count - (size - 1) / 2, size, size)
    }
  }
  const text = (value: string, x: number, y: number, color = ink, size = 8) => {
    ctx.fillStyle = color
    ctx.font = '700 ' + Math.round(size * unit) + 'px ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(value, Math.round(x * unit), Math.round(y * unit))
  }
  const tag = (x: number, y: number, color: string) => {
    rect(light, x, y, 18, 13)
    rect(color, x + 2, y + 3, 13, 1)
    rect(color, x + 2, y + 6, 8, 1)
  }
  const crate = (x: number, y: number, color: string, open = false) => {
    rect(ink, x, y, 57, 30)
    rect(color, x + 2, y + 2, 53, 26)
    rect(ink, x + 5, y + 21, 47, 2)
    if (open) {
      rect('#3e3a2b', x + 2, y + 2, 53, 6)
      shape(ink, [[x - 4, y - 6], [x + 50, y - 16], [x + 52, y - 12], [x - 2, y - 2]])
    }
  }
  const jar = (x: number, y: number, fill: string, level: number, lid: boolean) => {
    rect(ink, x - 18, y, 36, 50)
    rect(light, x - 15, y + 3, 30, 44)
    if (level) rect(fill, x - 15, y + 47 - 44 * level, 30, 44 * level)
    if (lid) rect('#60785f', x - 20, y - 5, 40, 6)
  }
  const bars = (values: number[]) => {
    const gap = 67
    for (const [i, value] of values.entries()) {
      const x = 180 + (i - (values.length - 1) / 2) * gap
      const height = Math.min(1, Math.max(0, value)) * 51
      rect(ink, x - 18, 24, 36, 64)
      rect(light, x - 15, 27, 30, 58)
      rect(i % 2 ? amber : teal, x - 15, 85 - height, 30, height)
      for (let y = 36; y <= 76; y += 10) rect(ink, x + 11, y, 4, 1)
    }
  }
  const [a, b, c, d] = v
  switch (name) {
    case 'observation': {
      // Two branches on the bank; a pressed branch opens a close-up of its trace.
      const marked = [1, c]
      for (const [i, x] of branchX.entries()) {
        rect('#4e3c2c', x - 1, 16, 12, 78)
        rect('#806246', x, 16, 10, 78)
        rect('#9b7a57', x + 2, 20, 2, 70)
        shape('#806246', [[x + 5, 59], [x + 45, 41], [x + 43, 47], [x + 6, 64]])
        if (marked[i]) {
          rect(amber, x + 18, 44, 21, 5)
          rect(green, x + 22, 41, 15, 3)
        } else rect(grey, x + 18, 46, 21, 1)
        if (i === branch) {
          rect('#efd18c', x + 16, 39, 26, 1)
          rect('#efd18c', x + 16, 51, 26, 1)
          path('#c9a868', [[x + 42, 45], [214, 30]])
        }
      }
      rect('#5f7a64', 0, 94, 214, 16)
      for (let x = 4; x < 210; x += 9) rect('#86a07c', x, 95 + (x % 3), 4, 1)
      // Close-up of the inspected branch.
      rect(ink, 214, 12, 76, 84)
      rect(branch >= 0 ? '#eee1bc' : light, 216, 14, 72, 80)
      if (branch >= 0) {
        shape('#806246', [[218, 80], [286, 40], [286, 56], [218, 92]])
        shape('#9b7a57', [[218, 82], [286, 43], [286, 47], [218, 86]])
        if (marked[branch]) {
          shape('#99683d', [[232, 74], [272, 51], [276, 56], [236, 79]])
          for (let i = 0; i < 6; i++) path(i % 2 ? '#d2be73' : '#77784a', [[236 + i * 6, 70 - i * 3], [242 + i * 6, 62 - i * 3]])
        }
      } else {
        for (let y = 30; y < 82; y += 12) rect('#d6cbb0', 226, y, 52, 1)
      }
      // The notebook keeps observation and interpretation on separate lines.
      rect(ink, 300, 30, 46, 54)
      rect(light, 303, 33, 40, 48)
      rect(a === 1 ? teal : amber, 307, 42, 30, 3)
      rect(b === 1 ? teal : amber, 307, 60, 24, 3)
      rect(grey, 307, 51, 32, 1)
      break
    }
    case 'water': {
      const murky = '#8a7b55'
      rect(teal, 22, 72, 96, 16)
      rect(pale, 30, 76, 30, 2)
      if (a) {
        rect('#c9a24a', 52, 74, 22, 2)
        rect('#8d6fae', 74, 77, 18, 2)
        rect('#5f9a6c', 92, 75, 12, 2)
      }
      jar(180, 30, c === 0 ? murky : teal, .6, !!b)
      jar(270, 30, a ? murky : '#7fa9a0', c === 1 ? .5 : 0, false)
      if (c === 0) path(murky, [[112, 70], [140, 46], [162, 40]], 2)
      if (c === 1) path(a ? murky : teal, [[112, 70], [200, 92], [256, 80]], 2)
      if (c === 2) {
        path(grey, [[300, 70], [326, 58]])
        disc(teal, 332, 52, 7)
        disc(pale, 332, 52, 4)
      }
      break
    }
    case 'fire': {
      rect('#807260', 40, 82, 280, 4)
      if (a) for (let i = 0; i < 4; i++) rect(teal, 24 + i * 18, 26 + i * 9, 58, 2)
      if (c) {
        rect(ink, 118, 38, 8, 44)
        rect(green, 120, 40, 4, 40)
      }
      if (b) {
        rect(green, 210, 72, 92, 10)
        rect(pale, 220, 74, 70, 2)
      } else rect('#a59b80', 210, 78, 92, 4)
      rect(amber, 150, 72, 50, 8)
      if (d) {
        shape('#df9850', [[156, 72], [168, 40], [175, 56], [183, 34], [194, 72]])
        shape('#efd18c', [[164, 72], [172, 52], [178, 62], [186, 72]])
        if (a) for (const [x, y] of [[214, 40], [236, 30], [258, 46], [280, 36]]) rect('#df9850', x, y, 3, 3)
      }
      break
    }
    case 'ember':
      for (let i = 0; i < 3; i++) {
        const x = 70 + i * 110
        if (i === a) rect(ink, x - 36, 20, 72, 74)
        rect(i === a ? light : '#e4dac4', x - 33, 23, 66, 68)
        text('ABC'[i], x, 33, ink, 11)
        rect(amber, x - 24, 70, 48, 10)
        if (i === 0) for (const dx of [-14, -4, 6, 12]) rect('#4a3a2a', x + dx, 66, 5, 4)
        if (i === 1) {
          shape('#df9850', [[x - 11, 70], [x - 2, 38], [x + 3, 54], [x + 10, 44], [x + 9, 70]])
          shape('#efd18c', [[x - 5, 70], [x, 54], [x + 5, 70]])
        }
        if (i === 2) {
          disc('#5a2f22', x, 66, 9)
          disc('#a84f37', x, 66, 6)
          disc('#e07a4a', x, 66, 3)
        }
      }
      break
    case 'stock':
    case 'harvest':
      bars([...v.map(n => n / 80), Math.max(0, a + (name === 'stock' ? b : -b) - c) / 80])
      break
    case 'flow':
      bars([a / 20, b / 60, Math.min(1, a / b)])
      break
    case 'energy':
      bars([a / 50, b / 10, a * b / 500])
      break
    case 'temperature':
      bars([(a + 5) / 25, (b + 5) / 25])
      break
    case 'budget': {
      const used = a * 5 + b * 5 + c * 4
      bars([a * 5 / 25, b * 5 / 25, c * 4 / 25, Math.max(0, 25 - used) / 25])
      if (used > 25) rect(rust, 264, 22, 32, 3)
      break
    }
    case 'generator': {
      const level = Math.min(1, (a * (b ? .7 : 1) * (c ? .85 : 1)) / 100)
      disc(ink, 88, 56, 26, a * .01, 8)
      disc(amber, 88, 56, 16)
      rect(ink, 86, 54, 34, 5)
      rect(teal, 116, 48, 8, 18)
      if (b) rect(rust, 140, 74, 30, 14)
      path(c ? rust : ink, [[112, 70], [160, 92], [222, 82]], 2)
      rect(ink, 214, 24, 104, 62)
      rect(light, 218, 28, 96, 54)
      for (let i = 0; i <= 10; i++) {
        const t = Math.PI + i * Math.PI / 10
        rect(ink, 266 + Math.cos(t) * 40, 76 + Math.sin(t) * 40, 2, 2)
      }
      const ghost = Math.PI + .4 * Math.PI
      path(grey, [[266, 76], [266 + Math.cos(ghost) * 32, 76 + Math.sin(ghost) * 32]])
      const t = Math.PI + level * Math.PI
      path(rust, [[266, 76], [266 + Math.cos(t) * 34, 76 + Math.sin(t) * 34]], 2)
      disc(ink, 266, 76, 3)
      break
    }
    case 'area': {
      const size = 10
      for (let x = 0; x < a; x++) {
        for (let y = 0; y < b; y++) rect((x + y) % 2 ? green : teal, 180 + (x - a / 2) * size, 55 + (y - b / 2) * size, size - 1, size - 1)
      }
      break
    }
    case 'fit':
      for (const [i, width] of v.entries()) {
        const cx = 110 + i * 140
        rect(ink, cx - 52, 49, 104, 44)
        rect(light, cx - 33, 50, 66, 40)
        const wide = width > 22
        const loose = width < 21
        const x = loose ? cx - 33 : cx - width * 1.5
        const y = wide ? 18 : 54
        rect(amber, x, y, width * 3, 30)
        rect('#dcaa68', x + 2, y + 3, width * 3 - 4, 3)
        if (loose) rect(rust, x + width * 3 + 1, 60, 2, 18)
      }
      break
    case 'field':
      for (let plot = 0; plot < 2; plot++) {
        const x = 74 + plot * 119
        rect('#806346', x, 39, 93, 33)
        rect(plot && a ? '#b9a47b' : '#a58057', x + 2, 40, 89, 29)
        if (plot && b) for (let i = 0; i < 4; i++) rect(teal, x + 8 + i * 22, 30, 2, 6)
        for (let i = 0; i < 5; i++) {
          const dx = x + 13 + i * 16
          const tone = plot && c ? amber : green
          const tall = plot && c ? 13 : 19
          rect(tone, dx, 61 - tall, 2, tall)
          rect(tone, dx - 3, 64 - tall, 8, 3)
        }
      }
      break
    case 'germination':
      for (let i = 0; i < a; i++) {
        const x = 78 + i % 10 * 22
        const y = 27 + Math.floor(i / 10) * 26
        rect(i < Math.min(a, b) ? green : amber, x, y, 10, 10)
        if (i < b) rect(pale, x + 4, y - 6, 2, 9)
      }
      break
    case 'lever': {
      const x1 = 180 - b * 12
      const x2 = 180 + c * 12
      const diff = a * b - d * c
      const tilt = Math.max(-1, Math.min(1, diff / 12)) * 10
      const at = (x: number) => 51 + tilt * (180 - x) / 96
      path(ink, [[x1 - 13, at(x1 - 13)], [x2 + 13, at(x2 + 13)]], 5)
      shape(green, [[180, 55], [197, 83], [163, 83]])
      rect(amber, x1 - 9, at(x1) - 4 - a * 2, 18, a * 2)
      rect(teal, x2 - 2, at(x2) - 10 - d * 2.5, 4, d * 2.5)
      shape(teal, [[x2 - 6, at(x2) - 10], [x2 + 6, at(x2) - 10], [x2, at(x2) - 4]])
      break
    }
    case 'alignment': {
      const y1 = 83 - (a - 6) * 3
      const y2 = 83 - (b - 6) * 3
      const aligned = a === b
      for (let x = 17; x < 340; x += 6) rect('#a59b80', x, y1, 3, 1)
      rect('#887959', 76, y1, 14, 86 - y1)
      rect('#887959', 262, y2, 14, 86 - y2)
      rect('#525843', 47, 86, 261, 8)
      rect('#6f6550', 198, 18, 6, 68)
      path(aligned && !quest ? '#4c7852' : aligned ? ink : rust, [[74, y1], [276, y2]], 4)
      const wy = y1 + (y2 - y1) * (180 - 74) / 202
      disc(ink, 180, wy, 17)
      disc(amber, 180, wy, 12)
      disc(light, 180, wy, 3)
      if (!aligned) for (const [x, y] of [[196, wy - 9], [195, wy + 4], [196, wy + 10]]) rect('#df9850', x, y, 3, 3)
      break
    }
    case 'gears': {
      const r1 = 18 + a * .62
      const r2 = 18 + b * .62
      const x = 180 - r2 + 3
      const y = x + r1 + r2 - 4
      for (const [cx, radius, teeth, rotation, color] of [[x, r1, a, c, teal], [y, r2, b, -c * a / b + .5 / b, amber]] as const) {
        disc(ink, cx, 53, radius + 1, rotation * Math.PI * 2, teeth)
        disc(color, cx, 53, radius - 7)
        disc(light, cx, 53, 7)
        rect(ink, cx + Math.cos(rotation * Math.PI * 2) * (radius - 13) - 2, 51 + Math.sin(rotation * Math.PI * 2) * (radius - 13), 4, 4)
      }
      break
    }
    case 'wheel': {
      // Undershot wheel in the race, coupled to the line shaft by a jaw coupling.
      const turning = a > 0
      const linked = turning && !!b
      rect('#5f7a64', 0, 92, 200, 18)
      rect('#2f5d5b', 40, 90, 150, 6)
      for (let i = 0; i < a; i++) {
        const offset = Math.round((angle * 26 + i * 13) % 48)
        rect(i % 2 ? '#9dccca' : '#c9e1d2', 46 + offset, 91 + (i % 3), 14, 1)
      }
      disc('#27332b', 120, 54, 40, angle, 16)
      disc('#68482f', 120, 54, 36, angle, 16)
      disc('#b08853', 120, 54, 31)
      disc('#304848', 120, 54, 25)
      for (let i = 0; i < 8; i++) {
        const r = angle + i * Math.PI / 4
        path('#523f2c', [[120, 54], [120 + Math.cos(r) * 30, 54 + Math.sin(r) * 30]], 3)
        path('#d0a368', [[120, 53], [120 + Math.cos(r) * 29, 53 + Math.sin(r) * 29]])
      }
      disc('#553d31', 120, 54, 8)
      disc('#c6aa73', 120, 54, 4)
      rect('#272e2b', 156, 50, 10, 9)
      path('#a59b80', [[174, 61], [190, 74]])
      // Coupling: closed jaws pass the turning on; open jaws leave the shaft standing.
      rect(b ? '#d6a868' : '#847762', b ? 166 : 162, 49, 6, 11)
      rect(b ? '#d6a868' : '#847762', b ? 172 : 180, 49, 6, 11)
      rect(b ? ink : '#b2a28b', 178, 51, 58, 7)
      if (linked) rect('#efd18c', 186, 52 + Math.round(Math.sin(angle) * 2), 30, 2)
      const powered = linked && c === 1
      if (c === 1) {
        rect(ink, 236, 38, 30, 32)
        rect(teal, 240, 42, 22, 24)
        path(powered ? '#efd18c' : grey, [[266, 50], [284, 36], [304, 36]], 2)
      } else rect(b ? ink : '#b2a28b', 236, 51, 60, 7)
      if (d === 0) {
        disc('#6f6a5c', 316, 54, 22, linked && c === 0 ? angle : 0, 9)
        disc('#9a9480', 316, 54, 14)
        rect(ink, 314, 52, 4, 4)
      } else {
        const lit = powered
        if (lit) disc('#f5e2a8', 316, 40, 16)
        disc(lit ? '#efd18c' : '#9a9480', 316, 40, 10)
        rect(ink, 310, 50, 12, 12)
        rect(ink, 300, 62, 32, 4)
      }
      break
    }
    case 'focus': {
      const sharp = imageAt(b)
      const sx = 156 + a * 3.1
      const ix = 156 + sharp * 3.1
      const ox = 156 - b * 1.55
      const iy = 55 + 25 * sharp / b
      for (let x = 21; x < 340; x += 6) rect('#a59b80', x, 55, 3, 1)
      path('#525843', [[ox, 55], [ox, 30]], 2)
      shape('#525843', [[ox - 5, 37], [ox + 5, 37], [ox, 29]])
      shape('#71a5a0', [[156, 12], [160, 26], [161, 55], [160, 84], [156, 98], [152, 84], [151, 55], [152, 26]])
      rect('#dbece0', 155, 20, 1, 70)
      const reach = Math.max(sx, ix) + 14
      for (const [ly] of [[30], [55]]) {
        path('#966a35', [[ox, 30], [156, ly]])
        const end = (reach - 156) / (ix - 156)
        path('#966a35', [[156, ly], [156 + (ix - 156) * end, ly + (iy - ly) * end]])
      }
      const hitA = 30 + (iy - 30) * (sx - 156) / (ix - 156)
      const hitB = 55 + (iy - 55) * (sx - 156) / (ix - 156)
      const sharpNow = Math.abs(sx - ix) < .01
      rect(sharpNow && !quest ? '#4c7852' : '#6b4b62', sx - 2, 14, 4, 82)
      const top = Math.min(hitA, hitB)
      const span = Math.max(3, Math.abs(hitA - hitB))
      rect(sharpNow ? '#efd18c' : '#d9b77a', sx - 4, top - (sharpNow ? 1.5 : 0), 8, sharpNow ? 3 : span)
      break
    }
    case 'layers':
      rect(ink, 95, 19, 170, 72)
      rect('#657365', 99, 23, 162, 64)
      for (const x of [138, 222]) {
        for (const y of [36, 74]) {
          disc(amber, x + c * 4, y, 9)
          rect(pale, x + a * 4 - 4, y + b * 4 - 4, 8, 8)
        }
      }
      rect('#d4dec8', 173 + a * 4, 54 + b * 4, 14, 2)
      rect('#d4dec8', 179 + a * 4, 48 + b * 4, 2, 14)
      break
    case 'straightedge': {
      rect(amber, 82, 14, 196, 12)
      path(ink, [[86, 55], [134, 55 - a * 1.5], [180, 55 - a * 3], [226, 55 - a * 1.5], [274, 55]])
      if (b) path(teal, [[86, 55], [134, 55 + a * 1.5], [180, 55 + a * 3], [226, 55 + a * 3 / 2], [274, 55]])
      rect(ink, 86, 47, 2, 16)
      rect(ink, 272, 47, 2, 16)
      for (let mm = -6; mm <= 6; mm++) rect(grey, 194, 55 + mm * 3, mm % 5 === 0 ? 10 : 6, 1)
      if (c) {
        rect(ink, 300, 70, 46, 24)
        rect(light, 302, 72, 42, 20)
        text(format(c) + ' mm', 323, 82, ink, 7)
      }
      break
    }
    case 'ruler':
      rect(teal, 97, 25, 157, 20)
      rect(amber, 97 + a * 2, 59, 157, 20)
      for (let i = 0; i <= 5; i++) {
        rect(ink, 107 + i * 20, 34, 2, 11)
        rect(ink, 107 + a * 2 + i * b * 2, 68, 2, 11)
      }
      rect('#ab9e80', 107, 46, 1, 12)
      rect('#ab9e80', 207, 46, 1, 12)
      break
    case 'batches':
      rect(ink, 76, 86, 210, 4)
      if (b) rect(ink, 193, 54, 93, 4)
      crate(93, 56, amber, c === 1)
      crate(212, b ? 24 : 56, green, c === 2)
      if (a) { tag(113, 60, amber); tag(233, b ? 28 : 60, green) }
      break
    case 'maintenance':
      rect(ink, 92, 70, 175, 4)
      disc(ink, 153, 54, 23, a * .2, 10)
      disc(amber, 153, 54, 13)
      rect(ink, 153, 52, 100, 5 - b * 2)
      rect(teal, 223, 53 - b * 4, 13, 17 + b * 4)
      rect('#b16e5c', 130, a ? 17 : 36, 46, 7)
      if (c) shape('#c9a24a', [[244, 34], [248, 42], [240, 42]])
      break
    case 'jig': {
      const scale = 3.3
      for (const [row, y] of [[0, 20], [1, 62]] as const) {
        const flipped = row ? a : 0
        const gap = row ? b : 0
        const turned = row ? c : 0
        rect(amber, 115, y, 132, 24)
        const edgeA = turned ? 243 : 115
        rect(ink, edgeA, y - 2, 4, 28)
        text('A', turned ? 254 : 106, y + 12)
        const fromLeft = flipped ? 28 - gap : 12 + gap
        disc(ink, 115 + fromLeft * scale, y + 12, 4)
        if (row) rect(teal, flipped ? 242 - gap * scale : 115 + gap * scale, y + 26, 5, 8)
      }
      break
    }
    case 'fixture': {
      const diameter = a === 0 ? 22 : 22 - c
      const height = diameter * 1.1
      const wobble = !b && a > 0 ? 6 : 0
      rect(ink, 90, 80, 180, 7)
      rect(amber, 122 + wobble, 80 - height, 96, height)
      rect(green, 113, b ? 80 - height - 2 : 40, 12, b ? height + 2 : 20)
      rect(green, 211 + wobble, 73, 13, 7)
      if (!b) rect(rust, 113, 62, 12, 3)
      if (a === 1) {
        rect(teal, 189, 29, 50, 8)
        shape(ink, [[218, 36], [233, 36], [218, 80 - height]])
        for (let i = 0; i < c; i++) rect(pale, 140 + i * 12, 80 - height - 3, 8, 2)
      }
      if (a === 2) {
        rect(teal, 225 + wobble, 80 - height - 4, 5, height + 8)
        rect(teal, 213 + wobble, 80 - height - 4, 14, 4)
        rect(teal, 213 + wobble, 80, 14, 4)
      }
      break
    }
    case 'shutoff':
      rect(ink, 40, 50, 124, 10)
      if (a) rect(teal, 40, 53, 124, 4)
      rect(a ? teal : amber, 92, a ? 51 : 46, a ? 14 : 5, a ? 8 : 18)
      rect(ink, 159, 25, 10, 62)
      for (const [y, open] of [[25, b], [77, c]]) {
        rect(ink, 163, y, 101, 10)
        const flowing = a && open
        if (a) rect(teal, 163, y + 3, flowing ? 101 : 30, 4)
        rect(open ? teal : amber, 191, open ? y + 1 : y - 4, open ? 14 : 5, open ? 8 : 18)
      }
      break
    case 'message':
      for (let i = 0; i < 3; i++) {
        const x = 98 + i * 62
        const arrived = i !== a || c === i + 1 || c === 4
        const known = !quest || b
        rect(!known ? '#b7a88c' : arrived ? teal : '#c9bba0', x, 34, 44, 41)
        rect(light, x + 4, 38, 36, 33)
        if (known && arrived) for (let line = 0; line <= i; line++) rect(ink, x + 11, 46 + line * 6, 19, 2)
        if (known && !arrived) for (let dash = 0; dash < 4; dash++) rect(rust, x + 8 + dash * 8, 54, 4, 2)
        if (known) text(String(i + 1), x + 22, 28)
      }
      if (c) path(amber, [[40, 90], [c === 4 ? 300 : 120 + (c - 1) * 62, 90]], 2)
      break
    case 'experiment':
      for (const [x, wrapped, temp, short] of [[114, 0, 30, 0], [202, a, 30 + a * 5 + b * 6 + c * 4, c]]) {
        rect(wrapped ? amber : ink, x, 35, 44, 46)
        rect(light, x + 5, 38, 34, 38)
        rect(teal, x + 5, 75 - temp * .6, 34, temp * .6)
        rect(ink, x + 26, 22, 3, 45)
        disc(ink, x + 22, 92, 6)
        disc(light, x + 22, 92, 4)
        rect(ink, x + 21, 88, 2, 4)
        if (!short) rect(ink, x + 22, 91, 4, 2)
      }
      if (b) rect(rust, 196, 30, 6, 6)
      break
    case 'lensQuality':
      disc(teal, 124, 55, 31)
      disc(pale, 124, 55, 26)
      if (a) path(ink, [[110, 70], [121, 53], [127, 51], [134, 39]])
      rect(ink, 193, 28, 73, 52)
      rect(light, 197, 32, 65, 44)
      if (!b) disc('#c7b28a', 230, 54, 16)
      disc(b ? green : pale, 230, 54, 10)
      if (a && b) path(amber, [[219, 63], [241, 46]])
      break
    case 'archive':
      for (let i = 0; i < 3; i++) {
        const y = 18 + i * 28
        rect(i + 1 === a ? ink : grey, 60, y, 50, 22)
        rect(light, 62, y + 2, 46, 18)
        text('ABC'[i], 72, y + 11)
      }
      rect(ink, 220, 25, 90, 60)
      rect(light, 224, 29, 82, 52)
      if (a) {
        path(teal, [[112, 29 + (a - 1) * 28], [218, 55]], 2)
        if (b) {
          if (a === 2) for (let i = 0; i < 6; i++) rect(rust, 236 + i * 10, 40 + (i % 2) * 18, 6, 6)
          else {
            const color = a === 3 ? teal : amber
            rect(color, 234, 40, 52, 5)
            rect(color, 234, 50, 40, 2)
            rect(color, 234, 58, 30, 2)
            text(a === 3 ? '3' : '2', 296, 70, color)
          }
        } else rect(grey, 234, 50, 52, 2)
      }
      break
    case 'source': {
      const records = [['40', amber], ['26', teal], ['30', '#8d6fae'], ['21', teal]] as const
      for (let i = 0; i < 4; i++) {
        const y = 12 + i * 23
        const present = i < 3 || c
        rect(present ? (i === a ? ink : grey) : '#ddd3bd', 50, y, 60, 19)
        rect(present ? light : '#e8e0cc', 52, y + 2, 56, 15)
        if (present) {
          text(records[i][0], 66, y + 10, records[i][1])
          if (i === 2) for (let x = 78; x < 104; x += 6) rect(records[i][1], x, y + 9, 3, 1)
          else rect(records[i][1], 78, y + 9, 24, 2)
        }
      }
      rect(ink, 220, 28, 92, 54)
      rect(light, 224, 32, 84, 46)
      path(a === 3 && !c ? rust : teal, [[112, 22 + a * 23], [218, 55]], 2)
      text(a === 3 && !c ? '?' : records[a][0], 252, 52, records[a][1], 12)
      if (b) {
        rect(ink, 274, 60, 28, 12)
        rect(light, 276, 62, 24, 8)
        rect(a === 0 ? rust : teal, 279, 65, 18, 2)
      }
      break
    }
    case 'wafer':
      if (a === 0) {
        shape(amber, [[145, 57], [161, 29], [187, 22], [214, 42], [211, 70], [179, 86], [155, 76]])
        shape('#d6a875', [[145, 57], [161, 29], [187, 22], [179, 52]])
      } else {
        disc(ink, 180, 52, 37)
        disc(pale, 180, 52, 34)
        if (a >= 2) for (let y = 30; y < 74; y += 14) {
          for (let x = 156; x <= 196; x += 12) rect(teal, x, y, 9, 9)
        }
        if (a === 3) {
          rect(amber, 193, 62, 48, 3)
          rect(amber, 235, 36, 4, 27)
          if (c) { rect(rust, 146, 40, 4, 4); rect(rust, 208, 66, 4, 4) }
        }
      }
      for (let i = 0; i < 4; i++) {
        const x = 108 + i * 48
        rect(i === a ? green : ink, x - 5, 95, 10, 10)
        if (b && i === b - 1) {
          rect(amber, x - 8, 92, 16, 2)
          rect(amber, x - 8, 106, 16, 2)
        }
      }
      break
    case 'handover': {
      for (let i = 0; i < 3; i++) {
        const x = 90 + i * 70
        const step = v[i]
        if (i < 2) rect(grey, x + 44, 54, 26, 2)
        rect(ink, x, 32, 44, 44)
        rect(light, x + 4, 36, 36, 36)
        text(String(i + 1), x + 22, 24)
        if (step === 0) for (let row = 0; row < 3; row++) rect(teal, x + 10, 44 + row * 7, 24, 2)
        if (step === 1) { disc(teal, x + 22, 54, 11); disc(light, x + 22, 54, 3) }
        if (step === 2) shape(teal, [[x + 14, 42], [x + 32, 54], [x + 14, 66]])
      }
      const person = (x: number, color: string) => {
        disc(color, x, 40, 7)
        rect(color, x - 8, 49, 16, 22)
      }
      person(320, teal)
      if (d) person(44, grey)
      break
    }
    case 'bits':
    case 'logic':
    case 'memory':
    case 'program': {
      if (name === 'logic') {
        const table = v.slice(2)
        for (const [i, bit] of [a, b, a & b].entries()) {
          const x = 30 + i * 52
          rect('#556754', x, 40, 34, 26)
          rect(bit ? '#efd18c' : '#849786', x + 8, 47, 18, 12)
          text(['A', 'B', 'Ç'][i], x + 17, 32)
        }
        rect(ink, 214, 12, 120, 88)
        for (let row = 0; row < 4; row++) {
          const y = 18 + row * 20
          rect((row >> 1) ? '#efd18c' : '#849786', 222, y, 14, 14)
          rect(row & 1 ? '#efd18c' : '#849786', 242, y, 14, 14)
          rect(light, 264, y + 6, 18, 2)
          rect(table[row] ? '#efd18c' : '#849786', 300, y, 22, 14)
        }
        break
      }
      if (name === 'program') {
        const trace = programRun([a, b, c])
        const at = Math.min(d, trace.length - 1)
        for (let i = 0; i < 4; i++) {
          const x = 40 + i * 58
          const slot = i ? v[i - 1] : -1
          rect(i === at ? green : i < at ? ink : grey, x, 22, 48, 30)
          rect(light, x + 3, 25, 42, 24)
          text(i === 0 ? 'BAŞLA' : slot === 3 ? 'DUR' : '+' + (slot + 2), x + 24, 37, slot === 3 ? amber : ink, 9)
        }
        rect(ink, 40, 66, 280, 24)
        for (let i = 0; i < 12; i++) rect(i < trace[at] ? '#efd18c' : '#556754', 46 + i * 22, 71, 16, 14)
        break
      }
      const bits = name === 'memory' ? [a, b, a ^ b, a & b, d] : v
      rect(ink, 49, 34, 262, 42)
      for (let i = 0; i < bits.length; i++) {
        const x = 64 + i * 232 / bits.length
        rect('#556754', x, 43, 31, 24)
        rect(bits[i] ? '#efd18c' : '#849786', x + 7, 49, 17, 12)
        rect(amber, x + 13, 74, 5, 8)
      }
      if (name === 'memory') text('BELLEK', 64 + 4 * 232 / 5 + 15, 28, ink, 7)
      break
    }
  }
}
