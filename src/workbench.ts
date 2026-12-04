import { benches, format, type Bench, type LabName } from './labs'
import { drawModel, modelHeight, modelWidth, polygon, rectangle } from './scene'
import { trackDrag } from './drag'

export function labMarkup(name: LabName) {
  const bench: Bench = benches[name]
  return '<fieldset class="bench"><legend>' + bench.title + '</legend>' +
    '<div class="bench-figure"><canvas class="model" width="' + modelWidth + '" height="' + modelHeight + '" aria-hidden="true"></canvas>' +
    (draggable[name] ? '<button class="bench-part drag-handle" type="button" aria-label="' + draggable[name]!.label + '"></button>' : '') +
    '</div><p class="bench-reading" role="status">' + bench.reading(bench.controls.map(control => control.value)) + '</p>' +
    '<div class="bench-controls">' + bench.controls.map((control, index) => {
      const id = 'dial-' + index
      if (control.max === 1 && control.min === 0) {
        return '<label class="bench-toggle"><input type="checkbox" id="' + id + '"' + (control.value ? ' checked' : '') +
          '><span>' + control.label + '</span></label>'
      }
      return '<label class="model-control" for="' + id + '"><span>' + control.label + '</span><input type="range" id="' + id +
        '" min="' + control.min + '" max="' + control.max + '" step="' + (control.step ?? 1) + '" value="' + control.value +
        '"><output for="' + id + '"></output></label>'
    }).join('') + '</div><div class="form-actions"><button class="secondary bench-reset" type="button">Örneğe dön</button>' +
    (bench.saveStock ? '<button class="secondary bench-save" type="button">Su defterine yaz</button><span class="bench-saved" role="status"></span>' : '') +
    '</div></fieldset>'
}

const draggable: Partial<Record<LabName, {
  label: string
  position: (values: number[]) => [number, number]
  axis: 'x' | 'y' | 'both'
  scale: number
}>> = {
  focus: { label: 'Ekranı taşı. Ok tuşlarıyla da hareket eder.', position: ([x]) => [156 + x * 3.1, 54], axis: 'x', scale: 3.1 },
  alignment: { label: 'Yatağı yükselt veya alçalt. Ok tuşlarıyla da hareket eder.', position: ([y]) => [269, 83 - (y - 6) * 3], axis: 'y', scale: -3 },
  layers: { label: 'Üst deseni kaydır. Ok tuşlarıyla da hareket eder.', position: ([x,y]) => [180 + x * 4, 55 + y * 4], axis: 'both', scale: 4 },
}

export function connectLab(root: HTMLElement, name: LabName, saveStock: (stock: number) => void) {
  const bench: Bench = benches[name]
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!
  const inputs = [...root.querySelectorAll<HTMLInputElement>('input')]
  const result = root.querySelector<HTMLElement>('.bench-reading')!
  const part = root.querySelector<HTMLButtonElement>('.bench-part')
  const handle = draggable[name]
  const saved = root.querySelector<HTMLElement>('.bench-saved')
  const save = root.querySelector<HTMLButtonElement>('.bench-save')
  const values = () => inputs.map(input => input.type === 'checkbox' ? Number(input.checked) : input.valueAsNumber)
  let memory = 0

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
      }
    })
    if (saved) saved.textContent = ''
    if (save && bench.saveStock) save.disabled = bench.saveStock(v) < 0
    if (part && handle) {
      const [x, y] = handle.position(v)
      part.style.left = x / 3.6 + '%'
      part.style.top = y / 1.1 + '%'
    }
    paintBench(canvas, name, v, memory)
  }

  inputs.forEach(input => input.addEventListener('input', update))
  root.querySelector('.bench-reset')?.addEventListener('click', () => {
    for (const [index, control] of bench.controls.entries()) {
      const input = inputs[index]
      if (input.type === 'checkbox') input.checked = !!control.value
      else input.value = String(control.value)
    }
    memory = 0
    update()
  })
  save?.addEventListener('click', () => {
    const stock = bench.saveStock?.(values())
    if (stock === undefined || stock < 0) return
    saveStock(stock)
    if (saved) saved.textContent = format(stock) + ' L güncel krokinin su kaydına yazıldı.'
  })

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
}

function paintBench(canvas: HTMLCanvasElement, name: LabName, v: number[], memory: number) {
  if (name === 'alignment' || name === 'focus') {
    drawModel(canvas, name, v)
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
  const [a, b, c] = v
  switch (name) {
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
    case 'wheel': {
      if (a) for (let i = 0; i <= a; i++) rect(teal, 82, 24 + i * 7, 72 + i * 4, 2)
      disc(ink, 171, 54, 37, a * .4, 10)
      disc(amber, 171, 54, 28)
      for (let i = 0; i < 6; i++) {
        const r = (i + a * .2) * Math.PI / 3
        rect(ink, 168 + Math.cos(r) * 21, 51 + Math.sin(r) * 21, 6, 6)
      }
      rect(b ? ink : '#b2a28b', 168, 51, b ? 119 : 14, 7)
      if (!b) rect(ink, 224, 51, 63, 7)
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
    case 'observation':
      for (const [x, marked] of [[100, 1], [234, a]] as const) {
        rect('#806246', x, 23, 10, 68)
        shape('#806246', [[x + 5, 59], [x + 45, 41], [x + 43, 47], [x + 6, 64]])
        if (marked) {
          rect(amber, x + 18, 44, 21, 5)
          rect(green, x + 22, 41, 15, 3)
        }
      }
      break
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
