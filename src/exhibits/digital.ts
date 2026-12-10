import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import type { Exhibit } from './kit'

type Kit = Parameters<Exhibit>[0]
type Point = [number, number, number]

const iron = '#263944'
const steel = '#869b9d'
const seam = '#4d6568'
const ox = '#365c4e'
const base = '#31483d'
const bakelite = '#483024'
const brass = '#a56f36'
const gold = '#ffd486'
const cream = '#e9d5ab'
const off = '#53605e'
const lens = '#a9ddbc'
const dark = '#1d302e'

const clamp = (value: number, end: number) => Math.min(end, Math.max(0, value))
const blend = (a: number, b: number, t: number) => a + (b - a) * t
const eased = (t: number) => t * t * (3 - 2 * t)
const indexOf = (position: number, last: number) => Math.round(clamp(position, last))

function interpolate(position: number, values: readonly number[]) {
  const p = clamp(position, values.length - 1)
  const low = Math.floor(p)
  return blend(values[low], values[Math.min(low + 1, values.length - 1)], eased(p - low))
}

function engraving(k: Kit, text: string, x: number, y: number, z: number, width: number, parent: Parameters<Kit['label']>[5] = k.root, height = .32) {
  const label = k.label(text, x, y, z, width, parent)
  const scale = Math.min(1, height / label.scale.y)
  const face = new Mesh(new PlaneGeometry(label.scale.x * scale, label.scale.y * scale),
    new MeshBasicMaterial({ map: label.material.map, toneMapped: false }))
  face.position.copy(label.position)
  label.removeFromParent()
  label.material.dispose()
  parent.add(face)
  return face
}

function energized(mesh: ReturnType<Kit['sphere']>, color: string) {
  mesh.material = mesh.material.clone()
  mesh.material.emissive.set(color)
  mesh.material.emissiveIntensity = .48
  return mesh
}

function plinth(k: Kit, color = base) {
  k.box(0, .23, 0, 9.52, .46, 4.84, iron)
  k.box(0, .49, 0, 9.32, .12, 4.65, color)
  for (const x of [-4.27, 4.27]) {
    for (const z of [-1.94, 1.94]) {
      k.box(x, .05, z, .58, .10, .57, bakelite)
      k.cylinder(x, .57, z, .115, .13, .05, steel, k.root, 8)
      k.box(x, .601, z, .12, .012, .034, iron)
    }
  }
  k.box(0, .26, 2.43, 9.05, .08, .02, brass)
}

function plate(k: Kit, x: number, y: number, z: number, width: number, height: number) {
  const face = k.group(x, y, z)
  k.box(0, 0, 0, width, height, .22, iron, face)
  k.box(0, 0, .126, width - .12, height - .12, .06, dark, face)
  for (const side of [-1, 1]) {
    for (const row of [-1, 1]) k.sphere(side * (width / 2 - .12), row * (height / 2 - .12), .17, .038, brass, face)
  }
  return face
}

function numberPanel(k: Kit, x: number, y: number, z: number, width: number, title: string, numbers: readonly string[]) {
  const face = plate(k, x, y, z, width, 1.06)
  engraving(k, title, 0, .27, .17, width * .81, face)
  const labels = numbers.map(number => engraving(k, number, 0, -.18, .17, width * .86, face, .42))
  return { face, show(index: number) { labels.forEach((label, i) => { label.visible = i === index }) } }
}

function lamp(k: Kit, x: number, y: number, z: number, radius = .18) {
  const assembly = k.group(x, y, z)
  k.cylinder(0, 0, 0, radius * 1.32, radius * 1.48, .12, bakelite, assembly, 12)
  k.cylinder(0, .11, 0, radius * 1.10, radius * 1.26, .10, brass, assembly, 16)
  k.sphere(0, .19, 0, radius, off, assembly)
  const glow = energized(k.sphere(0, .19, 0, radius * 1.02, gold, assembly), gold)
  return { assembly, set(on: boolean) { glow.visible = on } }
}

function rocker(k: Kit, x: number, z: number, name: string, stage: number) {
  const body = k.group(x, .55, z)
  body.userData.step = stage
  k.box(0, .11, 0, .84, .19, .92, iron, body)
  k.box(0, .216, 0, .67, .08, .75, steel, body)
  k.box(0, .264, 0, .44, .04, .56, dark, body)
  const handle = k.group(0, .30, 0, body)
  k.rod([-.29, 0, 0], [.29, 0, 0], .08, brass, handle)
  k.box(0, .04, 0, .36, .11, .52, bakelite, handle)
  k.box(0, .10, -.19, .27, .041, .07, cream, handle)
  k.box(0, .24, .448, .68, .28, .07, dark, body)
  engraving(k, name, 0, .25, .49, .57, body)
  return { body, set(progress: number) { handle.rotation.x = blend(-.38, .38, progress) } }
}

function terminal(k: Kit, x: number, y: number, z: number) {
  k.cylinder(x, y - .07, z, .12, .14, .13, bakelite, k.root, 10)
  k.cylinder(x, y, z, .074, .095, .08, brass, k.root, 12)
}

function cable(k: Kit, points: Point[], lit = gold) {
  const segments = points.slice(1).map((to, i) => {
    const from = points[i]
    k.rod(from, to, .044, brass)
    return { from, to, distance: Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) }
  })
  for (const [x, y, z] of points.slice(1, -1)) k.sphere(x, y, z, .047, brass)
  const total = segments.reduce((n, segment) => n + segment.distance, 0)
  const bead = energized(k.sphere(...points[0], .105, lit), lit)
  return (active: boolean, phase: number) => {
    bead.visible = active
    if (!active) {
      bead.position.set(...points[0])
      return
    }
    let remaining = (phase - Math.floor(phase)) * total
    for (const { from, to, distance } of segments) {
      if (remaining <= distance) {
        const t = distance ? remaining / distance : 0
        bead.position.set(blend(from[0], to[0], t), blend(from[1], to[1], t), blend(from[2], to[2], t))
        return
      }
      remaining -= distance
    }
  }
}

const weightedSwitches: Exhibit = k => {
  plinth(k)
  const weights = [8, 4, 2, 1]
  const states = [[0, 0, 0, 0], [1, 0, 0, 0], [1, 0, 1, 0], [1, 0, 1, 1], [1, 1, 1, 1]]
  const sum = numberPanel(k, 0, 2.46, -1.11, 3.55, 'AĞIRLIK TOPLAMI', ['0', '8', '10', '11', '15'])
  k.box(0, 1.22, -1.16, .64, 1.4, .42, iron)
  k.box(0, .61, -1.17, 1.12, .12, .79, seam)
  const switches = weights.map((weight, i) => {
    const x = -3.27 + i * 2.18
    k.box(x, .605, .42, 1.86, .18, 3.02, ox)
    const toggle = rocker(k, x, 1.39, String(weight), [1, 4, 2, 3][i])
    const bulb = lamp(k, x, .76, -.49, .24)
    bulb.assembly.userData.step = [1, 4, 2, 3][i]
    terminal(k, x, .72, .95)
    terminal(k, x, .72, -.28)
    const trace = cable(k, [[x, .72, .95], [x, .72, -.28]])
    for (const dx of [-.74, .74]) {
      k.cylinder(x + dx, .72, -.73, .078, .09, .052, brass, k.root, 8)
      k.cylinder(x + dx, .72, 1.66, .078, .09, .052, brass, k.root, 8)
    }
    return { toggle, bulb, trace }
  })
  return (position, seconds) => {
    const index = indexOf(position, 4)
    sum.show(index)
    switches.forEach(({ toggle, bulb, trace }, i) => {
      toggle.set(interpolate(position, states.map(row => row[i])))
      bulb.set(!!states[index][i])
      trace(!!states[index][i], seconds * .71 + i * .19)
    })
  }
}

function knife(k: Kit, x: number, z: number, name: string) {
  const mechanism = k.group(x, .55, z)
  k.box(0, .09, 0, 1.48, .18, .70, cream, mechanism)
  for (const offset of [-.52, .52]) {
    k.cylinder(offset, .23, 0, .124, .15, .10, brass, mechanism, 12)
    k.box(offset, .35, 0, .20, .18, .36, brass, mechanism)
    k.cylinder(offset, .452, 0, .088, .088, .024, steel, mechanism, 8)
  }
  k.box(0, .28, .362, .49, .29, .07, iron, mechanism)
  engraving(k, name, 0, .29, .406, .37, mechanism)
  const arm = k.group(-.52, .46, 0, mechanism)
  k.box(.52, 0, 0, 1.04, .083, .13, brass, arm)
  k.box(.73, .044, 0, .24, .11, .19, bakelite, arm)
  return { mechanism, set(mix: number) { arm.rotation.z = (1 - mix) * .79 } }
}

const relaySignals: Exhibit = k => {
  plinth(k, '#3d5046')
  const left = knife(k, -1.87, .53, 'A'), right = knife(k, .6, .53, 'B')
  k.box(-3.69, .79, .53, 1.14, .48, .82, bakelite)
  k.box(-3.69, 1.05, .53, 1.02, .085, .71, steel)
  engraving(k, 'GÜÇ', -3.69, .79, .96, .85)
  terminal(k, -3.4, 1.13, .53)
  k.box(3.44, .77, .53, .82, .44, .74, bakelite)
  k.box(3.44, 1.0, .53, .74, .08, .67, steel)
  terminal(k, 3.44, 1.02, .53)
  const out = lamp(k, 3.44, 1.04, .53, .3)
  out.assembly.userData.step = 3
  const traces = [cable(k, [[-3.4, 1.13, .53], [-2.7, 1.13, .53], [-2.7, 1.01, .53], [-2.39, 1.01, .53]]),
    cable(k, [[-1.35, 1.01, .53], [.08, 1.01, .53]]), cable(k, [[1.12, 1.01, .53], [3.44, 1.02, .53]])]
  cable(k, [[3.44, .67, .53], [3.44, .67, 1.42], [-3.69, .67, 1.42], [-3.69, .67, .93]])
  for (const x of [-2.85, -.95, 1.65, 2.62]) k.box(x, .73, 1.42, .21, .36, .25, seam)
  const rows = ['00 → 0', '01 → 0', '10 → 0', '11 → 1'].map((text, step) => {
    const x = -3.29 + step * 2.19
    k.box(x, .82, -1.80, .37, .55, .32, seam)
    const face = plate(k, x, 1.42, -1.82, 1.98, .62)
    face.userData.step = step
    engraving(k, text, 0, 0, .17, 1.69, face)
    const state = lamp(k, x + .61, 1.73, -1.82, .092)
    state.assembly.userData.step = step
    return state
  })
  const output = numberPanel(k, 3.43, 3.14, -.53, 2.10, 'VE ÇIKIŞI', ['0', '1'])
  k.box(3.43, 1.59, -.60, .28, 2.04, .35, iron)
  return (position, seconds) => {
    const row = indexOf(position, 3), a = row >> 1, b = row & 1, ready = a & b
    left.mechanism.userData.step = row ^ 2
    right.mechanism.userData.step = row ^ 1
    left.set(interpolate(position, [0, 0, 1, 1]))
    right.set(interpolate(position, [0, 1, 0, 1]))
    out.set(!!ready)
    output.show(ready)
    rows.forEach((item, i) => item.set(row === i))
    traces.forEach((trace, i) => trace(!!ready, seconds * .45 + i * .2))
  }
}

function flipFlag(k: Kit, x: number, y: number, z: number) {
  const pivot = k.group(x, y, z)
  k.rod([-.58, 0, 0], [.58, 0, 0], .068, brass, pivot)
  k.box(0, 0, 0, .84, .62, .105, dark, pivot)
  engraving(k, '0', 0, 0, .061, .56, pivot)
  const back = k.group(0, 0, 0, pivot)
  back.rotation.x = Math.PI
  k.box(0, 0, .06, .84, .62, .012, ox, back)
  engraving(k, '1', 0, 0, .075, .56, back)
  return (value: number) => { pivot.rotation.x = Math.PI * value }
}

const latchMemory: Exhibit = k => {
  plinth(k)
  const arrangements = [[0, 1, 0], [1, 1, 1], [1, 0, 1], [1, 0, 0], [1, 1, 0]]
  let stored = 0
  const states = arrangements.map(([a, b, write]) => {
    const sum = a ^ b, carry = a & b
    if (write) stored = sum
    return { a, b, write, sum, carry, stored }
  })
  const a = rocker(k, -3.87, .76, 'A', 1), b = rocker(k, -2.73, .76, 'B', 2)
  k.box(-1.25, .91, -.52, 1.25, .71, 1.92, iron)
  k.box(-1.25, 1.29, -.52, 1.04, .08, 1.72, ox)
  engraving(k, 'TOPLAYICI', -1.25, 1.01, .464, 1.07)
  for (const side of [-1, 1]) {
    for (let row = 0; row < 5; row++) {
      const z = -1.19 + row * .32
      k.box(-1.25 + side * .6, 1.29, z, .23, .09, .12, brass)
    }
  }
  const sum = numberPanel(k, .12, 2.32, -.82, 1.74, 'TOPLAM', ['0', '1'])
  const carry = numberPanel(k, .16, 1.91, .65, 1.74, 'ELDE', ['0', '1'])
  k.box(.12, 1.28, -.82, .31, 1.46, .30, seam)
  k.box(.16, 1.03, .65, .31, .98, .30, seam)
  const write = knife(k, 1.91, -.25, 'YAZ')
  const glow = lamp(k, 2.15, .67, .96, .14)
  k.box(3.67, .69, -.44, 1.50, .26, 1.57, bakelite)
  for (const x of [3.07, 4.27]) {
    k.box(x, 1.10, -.45, .15, .65, 1.27, steel)
    k.cylinder(x, 1.43, -.10, .11, .14, .055, brass, k.root, 10)
  }
  const latch = flipFlag(k, 3.67, 1.34, -.09)
  const title = plate(k, 3.67, 2.03, -.16, 1.55, .42)
  engraving(k, 'BELLEK', 0, 0, .17, 1.26, title)
  title.userData.step = 4
  const inputA = cable(k, [[-3.87, .83, .31], [-3.87, .83, -1.25], [-1.88, .83, -1.25]])
  const inputB = cable(k, [[-2.73, .83, .31], [-2.73, .83, -.67], [-1.88, .83, -.67]])
  const sumPath = cable(k, [[-.62, .82, -.78], [.63, .82, -.78], [.63, 1.01, -.25], [1.39, 1.01, -.25]])
  const memoryPath = cable(k, [[2.43, 1.01, -.25], [2.87, 1.01, -.25], [2.87, .85, -.25], [3.07, .85, -.25]], lens)
  const carryPath = cable(k, [[-.62, .82, .18], [-.12, .82, .18], [-.12, .82, .96], [2.15, .82, .96]])
  return (position, seconds) => {
    const state = states[indexOf(position, 4)]
    a.set(interpolate(position, states.map(state => state.a)))
    b.set(interpolate(position, states.map(state => state.b)))
    write.mechanism.userData.step = state.write ? 3 : 2
    write.set(interpolate(position, states.map(state => state.write)))
    sum.show(state.sum)
    carry.show(state.carry)
    glow.set(!!state.carry)
    latch(interpolate(position, states.map(state => state.stored)))
    inputA(!!state.a, seconds * .8)
    inputB(!!state.b, seconds * .8 + .3)
    sumPath(!!state.sum, seconds * .65)
    carryPath(!!state.carry, seconds * .65 + .22)
    memoryPath(!!(state.write && state.sum), seconds * .7 + .18)
  }
}

function card(k: Kit, name: string, x: number, y: number, z: number, width: number, target: number) {
  const slot = k.group(x, y, z)
  slot.userData.step = target
  k.box(0, 0, 0, width, .41, .11, cream, slot)
  k.box(0, -.03, .067, width - .08, .31, .025, dark, slot)
  engraving(k, name, 0, -.03, .088, width * .88, slot)
  for (const side of [-1, 1]) k.sphere(side * (width / 2 - .047), -.164, .064, .019, brass, slot)
  return slot
}

const processor: Exhibit = k => {
  plinth(k)
  k.box(-3.31, 1.08, -.70, 2.48, 1.05, 1.44, iron)
  k.box(-3.31, 1.68, -.73, 2.38, .17, 1.52, seam)
  engraving(k, 'PROGRAM', -3.32, 1.80, .05, 1.64)
  const cards = ['YÜKLE 2', 'EKLE 3', 'DUR'].map((name, i) => card(k, `${i}  ${name}`, -3.31, 1.53 - i * .39, .09, 2.14, i * 3 + 1))
  k.box(-.49, .78, -.79, 2.29, .44, 1.87, bakelite)
  k.box(-.49, 1.04, -.79, 2.0, .09, 1.58, ox)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) k.box(-.49 + side * 1.02, 1.10, -1.44 + i * .26, .34, .07, .13, brass)
  }
  k.box(-.49, 1.19, -.79, 1.06, .18, .94, iron)
  engraving(k, 'İŞLEMCİ', -.49, 1.17, -.301, .94)
  const stages = ['AL', 'ÇÖZ', 'YÜRÜT'].map((name, i) => {
    const x = -1.42 + i * .93
    const body = plate(k, x, 1.15, .99, .83, .32)
    engraving(k, name, 0, 0, .17, .74, body)
    return lamp(k, x, .73, .65, .115)
  })
  const register = numberPanel(k, 3.23, 2.10, -.95, 2.39, 'YAZMAÇ', ['0', '2', '5'])
  k.box(3.23, 1.10, -.98, .55, 1.19, .52, seam)
  const fetch = cable(k, [[-2.08, .71, .12], [-1.70, .71, .12], [-1.70, .71, -.73], [-1.52, .71, -.73]])
  const execute = cable(k, [[.64, .77, -.71], [2.47, .77, -.71], [2.47, 1.64, -.71], [3.03, 1.64, -.71]])
  const trace = ['0', '2', '5', '5'].map((value, i) => {
    const x = .76 + i * 1.07
    const face = plate(k, x, .92, 1.69, .94, .51)
    face.userData.step = i * 3
    const blank = engraving(k, '·', 0, 0, .17, .60, face)
    const digit = engraving(k, value, 0, 0, .17, .63, face)
    const state = lamp(k, x, .59, 1.32, .090)
    return (ready: boolean, current: boolean) => {
      blank.visible = !ready
      digit.visible = ready
      state.set(current)
    }
  })
  const stopped = card(k, 'DUR', 3.21, 2.85, -.77, .9, 9)
  return (position, seconds) => {
    const step = indexOf(position, 9)
    const address = Math.max(0, Math.floor((step - 1) / 3))
    const phase = step ? (step - 1) % 3 : -1
    const progress = clamp(position - address * 3 - .5, 3)
    cards.forEach((card, i) => { card.position.z = .09 + (i === address ? .51 * Math.sin(progress * Math.PI / 3) : 0) })
    stages.forEach((stage, i) => stage.set(i === phase))
    register.show(step < 3 ? 0 : step < 6 ? 1 : 2)
    trace.forEach((show, i) => show(i <= Math.floor(step / 3), i === Math.floor(step / 3)))
    fetch(phase === 0, seconds * .84)
    execute(phase === 2 && step !== 9, seconds * .70)
    stopped.visible = step === 9
  }
}

function drive(k: Kit, x: number, name: string, target: number,
  screens: readonly string[] = ['—', 'Dosya yok', 'V3 aktarılıyor', 'stok.csv', 'V3 · 26 adet']) {
  const unit = k.group(x, .58, -.43)
  unit.userData.step = target
  k.box(0, .16, 0, 3.48, .32, 2.01, iron, unit)
  k.box(0, .33, 0, 3.30, .09, 1.82, steel, unit)
  for (const xx of [-1.48, 1.48]) {
    k.box(xx, .495, 0, .08, .24, 1.79, iron, unit)
    for (const zz of [-.72, .72]) k.cylinder(xx, .638, zz, .087, .091, .06, brass, unit, 8)
  }
  const hub = k.group(-.58, .41, -.15, unit)
  k.cylinder(0, .028, 0, .56, .61, .09, steel, hub, 36)
  k.cylinder(0, .084, 0, .48, .51, .040, seam, hub, 32)
  k.cylinder(0, .132, 0, .26, .28, .064, iron, hub, 24)
  k.cylinder(.32, .124, 0, .08, .085, .042, cream, hub, 12)
  const arm = k.group(.71, .54, -.38, unit)
  k.cylinder(0, 0, 0, .142, .161, .34, brass, arm, 12)
  k.box(-.29, .15, 0, .65, .085, .17, iron, arm)
  k.box(-.61, .10, 0, .13, .07, .15, steel, arm)
  k.box(0, .16, 1.008, 2.76, .135, .024, dark, unit)
  for (const [i, cx] of [-.91, -.72, -.53].entries()) k.box(cx, .20, 1.029, .068, .044, .020, i ? seam : lens, unit)
  engraving(k, name, .54, .24, 1.032, 1.45, unit)
  const screen = numberPanel(k, x, 2.03, -1.32, 3.36, name, screens)
  k.box(x, 1.16, -1.36, .48, .85, .46, seam)
  screen.face.userData.step = target
  return {
    spin(time: number, active: boolean) {
      hub.rotation.y = active ? time * 4.3 : 0
      arm.rotation.y = active ? .23 + Math.sin(time * 2.1) * .17 : -.59
    },
    show: screen.show,
  }
}

const storageTransfer: Exhibit = k => {
  plinth(k, '#405446')
  const source = drive(k, -2.74, 'KAYNAK', 0)
  const target = drive(k, 2.74, 'HEDEF', 4)
  const link = cable(k, [[-2.71, .75, .61], [-2.71, .75, 1.51], [2.71, .75, 1.51], [2.71, .75, .61]], lens)
  k.box(0, .59, 1.51, 5.44, .08, .42, seam)
  for (const x of [-1.99, -.99, 0, .99, 1.99]) k.box(x, .67, 1.51, .14, .07, .26, brass)
  const cartridge = k.group(-2.72, .83, 1.51)
  cartridge.userData.step = 2
  k.box(0, 0, 0, .98, .29, .52, bakelite, cartridge)
  k.box(0, .147, -.02, .79, .055, .38, cream, cartridge)
  k.box(.14, 0, .264, .70, .21, .027, dark, cartridge)
  engraving(k, 'V3', .14, 0, .284, .61, cartridge)
  for (let i = 0; i < 4; i++) k.box(-.40, -.077 + i * .05, .27, .11, .022, .023, brass, cartridge)
  const equal = plate(k, 0, 2.22, -1.24, 1.76, .59)
  k.box(0, -.82, -.02, .17, 1.72, .24, iron, equal)
  engraving(k, 'EŞLEŞTİ', 0, 0, .17, 1.55, equal)
  equal.userData.step = 5
  const verificationLight = lamp(k, 0, .64, 2.02, .18)
  verificationLight.assembly.userData.step = 5
  return (position, seconds) => {
    const step = indexOf(position, 5)
    source.show(4)
    target.show(Math.min(step, 4))
    source.spin(seconds, step === 0 || step === 2 || step === 5)
    target.spin(seconds + .67, step >= 3)
    cartridge.position.x = blend(-2.72, 2.72, eased(clamp((position - 2) * 2, 1)))
    cartridge.visible = step === 2 || step === 3
    link(step === 2 || step === 3 || step === 5, seconds * .45)
    equal.visible = step === 5
    verificationLight.set(step === 5)
  }
}

export const digitalExhibits: Record<string, Exhibit> = {
  'dijital-sistemler/bit': weightedSwitches,
  'dijital-sistemler/mantik': relaySignals,
  'dijital-sistemler/toplayici-bellek': latchMemory,
  'dijital-sistemler/program': processor,
  'dijital-sistemler/arsiv': storageTransfer,
}

// Parts shared with the "Kendin dene" bench scenes in src/benches/.
export {
  iron, steel, seam, ox, base as baseColor, bakelite, brass, gold, cream, off, lens, dark,
  engraving, energized, plinth, plate, numberPanel, lamp, rocker, terminal as post, cable, knife, flipFlag, card, drive,
}
