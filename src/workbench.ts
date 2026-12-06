import { benches, format, type Bench, type LabName } from './labs'
import { drawAlignment, modelHeight, modelWidth, polygon, rectangle } from './scene'
import { trackDrag } from './drag'
import { guideSize, landscape, pixelGrid, plateLocation, stampGuide } from './atlas'
import type { Page } from './content'
import { paintPlate, plateWidth, plateHeight, widePlate } from './plate'
import { anatomyFirst, anatomyMarkup, anatomySwitch, connectAnatomy, connectGrip, makeRig } from './anatomy/view'

export function labMarkup(name: LabName, page: Page, guideControls: string) {
  const bench: Bench = benches[name]
  const full = widePlate(name)
  const target = draggable[name]
  const anatomy = anatomyFirst(name)
  const hint = name === 'observation' ? 'Dallara dokun ve iki izi yakından karşılaştır.' :
    name === 'focus' ? 'Ekranı tutup ışınların kesiştiği yere taşı.' : ''
  const branchControls = name === 'observation' ? '<div class="iso-actions"><button type="button" data-observe-branch="0" aria-pressed="false">Birinci dalı incele</button><button type="button" data-observe-branch="1" aria-pressed="false">İkinci dalı incele</button></div>' : ''
  return '<fieldset class="bench"><legend>' + bench.title + '</legend>' + anatomySwitch(anatomy) + '<div class="atlas-stage">' +
    '<div class="bench-figure plate ' + (full ? 'plate-full' : 'plate-inset') + '"' + (anatomy ? ' hidden' : '') + '>' + landscape(page) +
    (!full ? '<canvas class="plate-guide" width="192" height="192" aria-hidden="true"></canvas>' : '') +
    '<div class="plate-model"><canvas class="model" width="' + (full ? plateWidth : modelWidth) + '" height="' + (full ? plateHeight : modelHeight) + '" aria-hidden="true"></canvas>' +
    (target ? '<button class="bench-part drag-handle" type="button" aria-label="' + target.label + '"></button>' : '') + '</div>' +
    (name === 'observation' ? '<button class="branch-target branch-one" type="button" data-observe-branch="0" aria-label="Birinci dalı incele" aria-pressed="false">1</button>' +
      '<button class="branch-target branch-two" type="button" data-observe-branch="1" aria-label="İkinci dalı incele" aria-pressed="false">2</button>' : '') +
    '<span class="plate-place">' + plateLocation(page) + '</span>' + pixelGrid + '</div>' +
    anatomyMarkup(bench.title, anatomy, name, branchControls) + '</div>' + (hint ? '<p class="plate-hint">' + hint + '</p>' : '') + guideControls +
    (name === 'observation' ? '<dl class="field-record" hidden><div><dt>Gördüğüm iz</dt><dd></dd></div><div><dt>Olası açıklama</dt><dd></dd></div></dl>' : '') +
    '<div class="bench-feedback"><p class="bench-reading" role="status">' + bench.reading(bench.controls.map(control => control.value)) + '</p></div>' +
    '<div class="bench-controls">' + bench.controls.map((control, index) => {
      const id = 'dial-' + index
      if (control.options) {
        return '<label class="bench-toggle" for="' + id + '"><span>' + control.label + '</span><select id="' + id + '">' +
          control.options.map((label, step) => '<option value="' + step + '"' + (step === control.value ? ' selected' : '') + '>' + label + '</option>').join('') +
          '</select></label>'
      }
      if (control.max === 1 && control.min === 0) {
        return '<label class="bench-toggle"><input type="checkbox" id="' + id + '"' + (control.value ? ' checked' : '') +
          '><span>' + control.label + '</span></label>'
      }
      return '<label class="model-control" for="' + id + '"><span>' + control.label + '</span><input type="range" id="' + id +
        '" min="' + control.min + '" max="' + control.max + '" step="' + (control.step ?? 1) + '" value="' + control.value +
        '"><output for="' + id + '"></output></label>'
    }).join('') + '</div><div class="form-actions"><button class="secondary bench-reset" type="button">Örneğe dön</button>' +
    (name === 'wheel' ? '<button class="secondary bench-motion" type="button" aria-pressed="false">Çarkı çalıştır</button>' : '') +
    (bench.saveStock ? '<button class="secondary bench-save" type="button">Su defterine yaz</button><span class="bench-saved" role="status"></span>' : '') +
    '</div></fieldset>'
}

const draggable: Partial<Record<LabName, {
  label: string
  position: (values: number[]) => [number, number]
  axis: 'x' | 'y' | 'both'
  scale: number
  detents: number[]
}>> = {
  focus: { label: 'Ekranı taşı. Ok tuşlarıyla da hareket eder.', position: ([x]) => [156 + x * 3.1, 118], axis: 'x', scale: 3.1, detents: [30] },
  alignment: { label: 'Yatağı yükselt veya alçalt. Ok tuşlarıyla da hareket eder.', position: ([y]) => [269, 83 - (y - 6) * 3], axis: 'y', scale: -3, detents: [18] },
  layers: { label: 'Üst deseni kaydır. Ok tuşlarıyla da hareket eder.', position: ([x,y]) => [180 + x * 4, 55 + y * 4], axis: 'both', scale: 4, detents: [0, 0] },
  ruler: { label: 'Kopya cetveli taşı. Ok tuşlarıyla da hareket eder.', position: ([x]) => [168 + x * 2, 68], axis: 'x', scale: 2, detents: [0] },
}

export function connectLab(root: HTMLElement, name: LabName, guide: HTMLImageElement, saveStock: (stock: number) => void) {
  const bench: Bench = benches[name]
  const canvas = root.querySelector<HTMLCanvasElement>('.model')!
  const plateGuide = root.querySelector<HTMLCanvasElement>('.plate-guide')?.getContext('2d')
  const inputs = [...root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select')]
  const result = root.querySelector<HTMLElement>('.bench-reading')!
  const part = root.querySelector<HTMLButtonElement>('.bench-part')
  const handle = draggable[name]
  const saved = root.querySelector<HTMLElement>('.bench-saved')
  const save = root.querySelector<HTMLButtonElement>('.bench-save')
  const isCheckbox = (input: HTMLInputElement | HTMLSelectElement): input is HTMLInputElement => input.type === 'checkbox'
  const values = () => inputs.map(input => isCheckbox(input) ? Number(input.checked) : Number(input.value))
  let memory = 0
  let angle = 0
  let shaftAngle = 0
  let branch = -1
  let gesture = 0
  let gestureRequest = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const branches = [...root.querySelectorAll<HTMLButtonElement>('[data-observe-branch]')]
  const record = root.querySelector<HTMLElement>('.field-record')
  const recordValues = record?.querySelectorAll('dd')
  const plate = root.querySelector<HTMLElement>('.bench-figure')!
  const anatomy = connectAnatomy(root, plate, () => {
    moveReadout()
    paint(values())
  })
  const placeGrip = connectGrip(anatomy.figure, name, inputs[0] as HTMLInputElement)
  const figureReadout = anatomy.figure.querySelector('.iso-feedback')!
  const regularReadout = root.querySelector('.bench-feedback')!
  function moveReadout() { (anatomy.visible ? figureReadout : regularReadout).append(result) }
  moveReadout()

  function paint(v: number[]) {
    if (anatomy.visible) {
      anatomy.draw([v.join(','), branch, memory].join('|'), () => makeRig(name, v, { branch, memory, angle }))
      if (name === 'wheel') anatomy.turn(angle, shaftAngle)
      placeGrip?.()
      return
    }
    if (widePlate(name)) paintPlate(canvas, name, v, guide, gesture, angle, branch)
    else {
      paintBench(canvas, name, v, memory)
      if (plateGuide) {
        plateGuide.clearRect(0, 0, 192, 192)
        stampGuide(plateGuide, guide, gesture, 0, 0, 192)
      }
    }
  }

  function demonstrate(step: number) {
    cancelAnimationFrame(gestureRequest)
    const handling = name === 'wheel' || name === 'focus'
    const hasDrawnPoses = guide.naturalWidth >= 14 * guideSize(guide)
    let sequence = step % 2 === 0 ? [1, 2, 3, 3] : [4, 5, 6, 6]
    if (handling) sequence = [7, 8, 9, 8]
    else if (hasDrawnPoses && name === 'observation') sequence = step % 2 ? [11, 2, 5, 13] : [0, 1, 3, 12]
    else if (hasDrawnPoses) sequence = step % 2 ? [0, 4, 5, 13] : [10, 0, 2, 3]
    if (reduced.matches) {
      gesture = sequence[sequence.length - 1]
      paint(values())
      return
    }
    const start = performance.now()
    function animate(now: number) {
      if (!root.isConnected) return
      const index = Math.min(sequence.length - 1, Math.floor(Math.max(0, now - start) / 110))
      gesture = sequence[index]
      paint(values())
      if (!reduced.matches && index < sequence.length - 1) gestureRequest = requestAnimationFrame(animate)
    }
    gestureRequest = requestAnimationFrame(animate)
  }

  function update() {
    const v = values()
    const reading = bench.reading(v)
    if (name === 'memory' && v[2]) memory = v[0] ^ v[1]
    result.textContent = name === 'memory' ? reading + ' Bellek · ' + memory + '.' : reading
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
      part.style.top = y / (widePlate(name) ? 2.2 : 1.1) + '%'
    }
    if (record && recordValues) {
      record.hidden = branch < 0
      branches.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.observeBranch) === branch)))
      recordValues[0].textContent = branch === 1 && !v[0] ? 'İkinci dalda bu hizada birikinti görünmüyor.' :
        (branch === 1 ? 'İkinci' : 'Birinci') + ' dalda çamur çizgisi ve kuru ot var.'
      recordValues[1].textContent = v[0] ? 'İki daldaki iz aynı yükseklikte. Su buraya kadar yükselmiş olabilir.' :
        'Tek bir iz suyun seviyesini kesinleştirmez. Yakındaki dallarla karşılaştır.'
    }
    paint(v)
  }

  inputs.forEach(input => input.addEventListener('input', update))
  root.querySelector('.bench-reset')?.addEventListener('click', () => {
    for (const [index, control] of bench.controls.entries()) {
      const input = inputs[index]
      if (isCheckbox(input)) input.checked = !!control.value
      else input.value = String(control.value)
    }
    memory = 0
    angle = 0
    shaftAngle = 0
    branch = -1
    gesture = 0
    cancelAnimationFrame(gestureRequest)
    update()
  })
  branches.forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.observeBranch)
    branch = index
    if (index === 1 && isCheckbox(inputs[0])) inputs[0].checked = true
    update()
    demonstrate(index)
  }))
  save?.addEventListener('click', () => {
    const stock = bench.saveStock?.(values())
    if (stock === undefined || stock < 0) return
    saveStock(stock)
    if (saved) saved.textContent = format(stock) + ' L güncel krokinin su kaydına yazıldı.'
  })
  const motion = root.querySelector<HTMLButtonElement>('.bench-motion')
  if (motion) {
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
        paint(v)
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
    function move(index: number, value: number) {
      const { min, max } = bench.controls[index]
      inputs[index].value = String(Math.max(min, Math.min(max, Math.round(value))))
    }
    trackDrag(part, down => {
      const start = values()
      const scale = canvas.getBoundingClientRect().width / 360 * handle.scale
      return (event, ended, cancelled) => {
        if (cancelled) inputs.forEach((_, index) => move(index, start[index]))
        else {
          if (handle.axis !== 'y') move(0, start[0] + (event.clientX - down.clientX) / scale)
          if (handle.axis !== 'x') {
            const index = handle.axis === 'both' ? 1 : 0
            move(index, start[index] + (event.clientY - down.clientY) / scale)
          }
          if (ended) handle.detents.forEach((target, index) => {
            if (Math.abs(values()[index] - target) <= 1) move(index, target)
          })
        }
        update()
        if (ended) part.focus({ preventScroll: true })
      }
    })
    part.addEventListener('keydown', event => {
      const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
      const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown'
      if ((!horizontal && !vertical) || (horizontal && handle.axis === 'y') || (vertical && handle.axis === 'x')) return
      event.preventDefault()
      const index = vertical && handle.axis === 'both' ? 1 : 0
      const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1
      move(index, values()[index] + direction * Math.sign(handle.scale))
      update()
    })
  }
  update()
  return (step: number) => {
    if (name === 'observation') {
      branch = step < 2 ? 0 : 1
      update()
    }
    demonstrate(step)
  }
}

function paintBench(canvas: HTMLCanvasElement, name: LabName, v: number[], memory: number) {
  if (name === 'alignment') {
    drawAlignment(canvas, v[0])
    return
  }
  const ctx = canvas.getContext('2d')!
  const rect = (color: string, x: number, y: number, w: number, h: number) => rectangle(ctx, color, x, y, w, h)
  const shape = (color: string, points: [number, number][]) => polygon(ctx, color, points)
  const ink = '#34493b'
  const green = '#65805b'
  const light = '#e8dcc2'
  const amber = '#b4784d'
  const teal = '#468481'
  const pale = '#a4c3ad'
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
  const path = (color: string, points: [number, number][]) => {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1]
      const [nextX, nextY] = points[i]
      const count = Math.max(Math.abs(nextX - x), Math.abs(nextY - y), 1)
      for (let n = 0; n <= count; n++) rect(color, x + (nextX - x) * n / count, y + (nextY - y) * n / count, 1, 1)
    }
  }
  const tag = (x: number, y: number, color: string) => {
    rect(light, x, y, 18, 13)
    rect(color, x + 2, y + 3, 13, 1)
    rect(color, x + 2, y + 6, 8, 1)
  }
  const crate = (x: number, y: number, color: string) => {
    rect(ink, x, y, 57, 30)
    rect(color, x + 2, y + 2, 53, 26)
    rect(ink, x + 5, y + 21, 47, 2)
  }
  const [a, b, c] = v
  switch (name) {
    case 'straightedge': {
      rect(amber, 82, 23, 196, 16)
      path(ink, [[86, 54], [134, 54 - a], [180, 54 - a * 2], [226, 54 - a], [274, 54]])
      if (b) path(teal, [[86, 54], [134, 54 + a], [180, 54 + a * 2], [226, 54 + a], [274, 54]])
      rect(ink, 86, 46, 2, 16)
      rect(ink, 272, 46, 2, 16)
      break
    }
    case 'ruler': {
      rect(teal, 97, 25, 157, 20)
      rect(amber, 97 + a * 2, 59, 157, 20)
      for (let i = 0; i <= 5; i++) {
        rect(ink, 107 + i * 20, 34, 2, 11)
        rect(ink, 107 + a * 2 + i * b * 2, 68, 2, 11)
      }
      rect('#ab9e80', 107, 46, 1, 12)
      rect('#ab9e80', 207, 46, 1, 12)
      break
    }
    case 'batches':
      rect(ink, 76, 86, 210, 4)
      if (b) rect(ink, 193, 54, 93, 4)
      crate(93, 56, amber)
      crate(212, b ? 24 : 56, green)
      if (a) { tag(113, 60, amber); tag(233, b ? 28 : 60, green) }
      break
    case 'maintenance':
      rect(ink, 92, 70, 175, 4)
      disc(ink, 153, 54, 23, a * .2, 10)
      disc(amber, 153, 54, 13)
      rect(ink, 153, 52, 100, 5 - b * 2)
      rect(teal, 223, 53 - b * 4, 13, 17 + b * 4)
      rect('#b16e5c', 130, a ? 17 : 36, 46, 7)
      break
    case 'jig':
      for (const [y, mark] of [[24, 12], [62, (a ? 28 : 12) + b]]) {
        rect(amber, 115, y, 132, 24)
        rect(ink, 115, y - 2, 4, 28)
        disc(ink, 115 + mark * 3.3, y + 12, 4)
      }
      rect(teal, a ? 241 : 118 + b * 3.3, 62, 5, 24)
      break
    case 'fixture':
      rect(ink, 90, 80, 180, 7)
      rect(amber, 122, 57, 96, a === 2 ? 20 : 24)
      rect(green, 113, 47, 12, 35)
      rect(green, 211, 73, 13, 8)
      if (a === 1) {
        rect(teal, 189, 29, 50, 8)
        shape(ink, [[218,36],[233,36],[218,58]])
      }
      if (a === 2) {
        rect(teal, 225, 49, 5, 35)
        rect(teal, 213, 49, 14, 4)
        rect(teal, 213, 80, 14, 4)
      }
      break
    case 'shutoff':
      rect(ink, 100, 50, 64, 10)
      rect(teal, 100, 53, 64, 4)
      rect(ink, 159, 25, 10, 62)
      for (const [y, open] of [[25, a], [77, b]]) {
        rect(ink, 163, y, 101, 10)
        rect(teal, 163, y + 3, open ? 101 : 30, 4)
        rect(open ? teal : amber, 191, open ? y + 1 : y - 4, open ? 14 : 5, open ? 8 : 18)
      }
      break
    case 'message':
      for (let i = 0; i < 3; i++) {
        const x = 98 + i * 62
        const received = i !== 1 || a === 1
        rect(received ? teal : '#b7a88c', x, 34, 44, 41)
        rect(light, x + 4, 38, 36, 33)
        if (received) for (let line = 0; line <= i; line++) rect(ink, x + 11, 46 + line * 6, 19, 2)
      }
      break
    case 'experiment':
      for (const [x, wrapped, temp] of [[114, 0, 30], [202, a, 30 + a * 5 + b * 6]]) {
        rect(wrapped ? amber : ink, x, 35, 44, 46)
        rect(light, x + 5, 38, 34, 38)
        rect(teal, x + 5, 75 - temp * .6, 34, temp * .6)
        rect(ink, x + 26, 22, 3, 45)
      }
      break
    case 'lensQuality':
      disc(teal, 124, 55, 31)
      disc(pale, 124, 55, 26)
      if (a) path(ink, [[110, 70], [121, 53], [127, 51], [134, 39]])
      rect(ink, 193, 28, 73, 52)
      rect(light, 197, 32, 65, 44)
      if (!b) disc('#c7b28a', 230, 54, 16)
      disc(b ? green : pale, 230, 54, 10)
      if (a) path(amber, [[219, 63], [241, 46]])
      break
    case 'archive':
    case 'source': {
      const archive = name === 'archive'
      for (const [i, x] of [89, 206].entries()) {
        rect(ink, x, 25, 66, 57)
        rect(light, x + 4, 29, 58, 49)
        if (!archive || i === 0 || a) {
          const accented = archive ? i === 0 || b : i === a
          const color = accented ? teal : amber
          rect(color, x + 12, 40, 42, 5)
          rect(color, x + 12, 49, 32, 2)
          if (archive || b) rect(color, x + 12, 57, 25, 2)
        }
      }
      if (a && archive) rect(teal, 158, 53, 45, 2)
      break
    }
    case 'wafer':
      if (a === 0) {
        shape(amber, [[145, 57], [161, 29], [187, 22], [214, 42], [211, 70], [179, 86], [155, 76]])
        shape('#d6a875', [[145, 57], [161, 29], [187, 22], [179, 52]])
      } else {
        disc(ink, 180, 55, 37)
        disc(pale, 180, 55, 34)
        if (a >= 2) for (let y = 33; y < 77; y += 14) {
          for (let x = 156; x <= 196; x += 12) rect(teal, x, y, 9, 9)
        }
        if (a === 3) { rect(amber, 193, 65, 48, 3); rect(amber, 235, 39, 4, 27) }
      }
      break
    case 'handover':
      for (let i = 0; i < 4; i++) {
        const x = 74 + i * 58
        if (i < 3) rect(i < a ? teal : '#aaa18b', x + 36, 54, 24, 2)
        rect(i === a ? green : ink, x, 36, 36, 38)
        rect(light, x + 5, 40, 26, 29)
        if (i <= a) for (let row = 0; row <= i; row++) rect(teal, x + 9, 44 + row * 5, 17, 2)
      }
      break
    case 'area': {
      const size = 10
      for (let x = 0; x < a; x++) {
        for (let y = 0; y < b; y++) rect((x + y) % 2 ? green : teal, 180 + (x - a / 2) * size, 55 + (y - b / 2) * size, size - 1, size - 1)
      }
      break
    }
    case 'fit': {
      rect(ink, 116, 39, 128, 44)
      rect(light, 147, 40, 66, 40)
      rect(ink, 146, 22, 2, 17)
      rect(ink, 212, 22, 2, 17)
      rect(amber, 180 - a * 1.5, 44, a * 3, 32)
      rect('#dcaa68', 182 - a * 1.5, 47, a * 3 - 4, 3)
      break
    }
    case 'field': {
      for (let plot = 0; plot < 2; plot++) {
        const x = 74 + plot * 119
        rect('#806346', x, 39, 93, 33)
        rect(plot && a ? '#b9a47b' : '#a58057', x + 2, 40, 89, 29)
        for (let i = 0; i < 5; i++) {
          const dx = x + 13 + i * 16
          const tone = plot && b ? teal : green
          rect(tone, dx, 42, 2, 19)
          rect(tone, dx - 3, 45, 8, 3)
        }
      }
      break
    }
    case 'germination':
      for (let i = 0; i < a; i++) {
        const x = 78 + i % 10 * 22
        const y = 27 + Math.floor(i / 10) * 26
        rect(i < Math.min(a,b) ? green : amber, x, y, 10, 10)
        if (i < b) rect(pale, x + 4, y - 6, 2, 9)
      }
      break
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
    case 'lever': {
      const x1 = 180 - b * 12
      const x2 = 180 + c * 12
      rect(ink, x1 - 13, 49, x2 - x1 + 26, 5)
      shape(green, [[180, 55], [197, 83], [163, 83]])
      rect(amber, x1 - 9, 46 - a * 1.5, 18, a * 1.5)
      rect(teal, x2 - 9, 46 - Math.min(36, a * b / c * 1.5), 18, Math.min(36,a * b / c * 1.5))
      break
    }
    case 'layers':
      rect(ink, 95, 19, 170, 72)
      rect('#657365', 99, 23, 162, 64)
      for (const x of [138,222]) {
        for (const y of [36,74]) {
          disc(amber, x, y, 9)
          rect(pale, x + a * 4 - 4, y + b * 4 - 4, 8, 8)
        }
      }
      rect('#d4dec8', 173 + a * 4, 54 + b * 4, 14, 2)
      rect('#d4dec8', 179 + a * 4, 48 + b * 4, 2, 14)
      break
    case 'bits':
    case 'logic':
    case 'memory':
    case 'program': {
      const bits = name === 'logic' ? [a,b,a & b] : name === 'memory' ? [a,b,a ^ b,a & b,memory] :
        name === 'program' ? [0,1,2,3].map(step => Number(step <= a)) : v
      rect(ink, 49, 34, 262, 42)
      for (let i = 0; i < bits.length; i++) {
        const x = 64 + i * 232 / bits.length
        rect('#556754', x, 43, 31, 24)
        rect(bits[i] ? '#efd18c' : '#849786', x + 7, 49, 17, 12)
        rect(amber, x + 13, 74, 5, 8)
      }
      break
    }
    case 'fire':
    case 'ember': {
      rect('#807260', 77, 74, 206, 4)
      rect(amber, 150, 65, 60, 8)
      if (name === 'fire' && a) {
        for (let i = 0; i < 4; i++) rect(teal, 92 + i * 22, 27 + i * 8, 58, 2)
      } else if (name === 'ember' && a > 0) {
        disc('#a84f37', 180, 61, a === 2 ? 12 : 8)
        if (a === 2) shape('#df9850', [[171,61],[180,28],[185,44],[192,38],[189,62]])
      } else if (b) {
        rect(green, 134, 56, 92, 16)
        rect(pale, 145, 58, 70, 3)
      }
      break
    }
    case 'water':
    case 'stock':
    case 'harvest':
    case 'flow':
    case 'generator':
    case 'energy':
    case 'budget':
    case 'temperature': {
      const bars: number[] = name === 'water' ? [a ? .35 : .65, b ? .75 : .55] :
        name === 'stock' || name === 'harvest' ? [...v.map(n => n / 80), Math.max(0, a + (name === 'stock' ? b : -b) - c) / 80] :
        name === 'budget' ? [a * .6, b * .4, c * .32] : name === 'temperature' ? [(a + 5) / 25, (b + 5) / 25] :
        name === 'energy' ? [a / 50, b / 10, a * b / 500] : name === 'flow' ? [a / 20, b / 60, Math.min(1, a / b)] : [a / 100]
      const gap = 67
      for (const [i, value] of bars.entries()) {
        const x = 180 + (i - (bars.length - 1) / 2) * gap
        const height = Math.min(1, Math.max(0,value)) * 51
        rect(ink, x - 18, 24, 36, 64)
        rect(light, x - 15, 27, 30, 58)
        rect(i % 2 ? amber : teal, x - 15, 85 - height, 30, height)
        if (name === 'water' && i === 1 && b) rect('#60785f', x - 19, 23, 38, 6)
        for (let y = 36; y <= 76; y += 10) rect(ink, x + 11, y, 4, 1)
      }
      break
    }
  }
}
