import type { Exhibit, Kit } from './kit'

const cast = '#49675e'
const iron = '#354c49'
const steel = '#a8b9ae'
const brass = '#cfa366'
const wood = '#b78656'
const endgrain = '#ddb784'
const paper = '#f0e4c6'
const red = '#b24e3e'
const blue = '#4a9eae'
const brightWater = '#a5dbe3'
const green = '#668861'
const tau = 2 * Math.PI
const ramp = (position: number, start: number, end: number) =>
  Math.max(0, Math.min(1, (position - start) / (end - start)))
type Assembly = ReturnType<Kit['group']>
type Pt = [number, number, number]

function axle(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  length: number,
  color: string,
  parent?: Assembly,
) {
  const shaft = k.cylinder(x, y, z, r, r, length, color, parent)
  shaft.rotation.z = Math.PI / 2
  return shaft
}

function spokeRing(k: Kit, radius: number, tube: number, z: number, color: string, parent: Assembly, count = 16) {
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count,
      b = (tau * (i + 1)) / count
    k.rod(
      [radius * Math.cos(a), radius * Math.sin(a), z],
      [radius * Math.cos(b), radius * Math.sin(b), z],
      tube,
      color,
      parent,
    )
  }
}

function dial(k: Kit, x: number, y: number, z: number, parent?: Assembly) {
  const g = k.group(x, y, z, parent)
  const disc = k.cylinder(0, 0, 0, 0.67, 0.67, 0.18, iron, g, 36)
  disc.rotation.x = Math.PI / 2
  const face = k.cylinder(0, 0, 0.105, 0.61, 0.61, 0.04, paper, g, 36)
  face.rotation.x = Math.PI / 2
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 1.18 - (Math.PI * 1.36 * i) / 10
    const r = i % 5 === 0 ? 0.42 : 0.49
    k.rod([r * Math.cos(a), r * Math.sin(a), 0.14], [0.55 * Math.cos(a), 0.55 * Math.sin(a), 0.14], 0.012, iron, g)
  }
  const hand = k.group(0, 0, 0.16, g)
  k.rod([-0.08, 0, 0], [0.46, 0, 0], 0.027, red, hand)
  k.sphere(0, 0, 0.02, 0.065, brass, g)
  return { g, hand }
}

function benchtop(k: Kit, x: number, z: number, w: number, d: number) {
  k.box(x, 0.48, z, w, 0.21, d, endgrain)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const xx = x + a * (w / 2 - 0.21),
        zz = z + b * (d / 2 - 0.2)
      k.box(xx, 0.21, zz, 0.24, 0.42, 0.23, cast)
      k.cylinder(xx, 0.593, zz, 0.053, 0.053, 0.02, iron, undefined, 8)
    }
}

const jig: Exhibit = (k) => {
  benchtop(k, 0, 0, 8.4, 4.1)
  const rows = [-0.93, 0.93]
  for (const z of rows) {
    k.box(0, 0.66, z, 6.5, 0.13, 1.26, paper)
    k.box(-3.29, 0.77, z, 0.13, 0.32, 1.37, iron)
    k.box(-3.05, 0.77, z - 0.67, 0.6, 0.31, 0.1, iron)
    // Three engraved grain lines stay attached to each sheet as the guide is carried.
    for (let i = 0; i < 3; i++) k.box(1.85, 0.73, z - 0.4 + i * 0.13, 0.7 - i * 0.09, 0.009, 0.014, wood)
  }
  const imprint = (x: number, z: number) => {
    const g = k.group(x, 0.74, z)
    g.rotation.x = -Math.PI / 2
    spokeRing(k, 0.13, 0.018, 0, red, g, 12)
    k.rod([-0.21, 0, 0], [0.21, 0, 0], 0.009, red, g)
    k.rod([0, -0.21, 0], [0, 0.21, 0], 0.009, red, g)
    return g
  }
  const reference = imprint(-1.63, rows[0]),
    copy = imprint(-1.63, rows[1])
  const jig = k.group(0, 0, 0)
  jig.userData.step = 2
  // Two slender rails leave the centre of the bushing visible from above.
  for (const z of [-0.3, 0.3]) k.box(0, 0, z, 6.46, 0.09, 0.13, steel, jig)
  k.box(-3.14, -0.065, 0, 0.18, 0.24, 0.7, brass, jig)
  k.box(2.91, 0, 0, 0.25, 0.1, 0.7, cast, jig)
  const bushing = k.group(-1.63, 0.03, 0, jig)
  bushing.rotation.x = -Math.PI / 2
  spokeRing(k, 0.23, 0.067, 0, brass, bushing)
  for (const side of [-1, 1]) k.box(-1.63, 0, side * 0.245, 0.28, 0.12, 0.12, cast, jig)
  k.rod([-0.45, 0.09, 0], [-1.1, 0.09, 0], 0.035, red, jig)
  k.rod([-0.91, 0.09, -0.12], [-1.1, 0.09, 0], 0.035, red, jig)
  k.rod([-0.91, 0.09, 0.12], [-1.1, 0.09, 0], 0.035, red, jig)
  k.label('A', -3.65, 1.04, rows[0], 0.44)
  k.label('B', -3.65, 1.04, rows[1], 0.44)
  return (p) => {
    const move = ramp(p, 1, 2),
      correct = ramp(p, 2, 3)
    jig.position.set(
      0,
      0.9 + 0.72 * Math.sin(Math.PI * move) + 0.36 * Math.sin(Math.PI * correct),
      rows[0] + (rows[1] - rows[0]) * move,
    )
    jig.rotation.y = Math.PI * (move - correct)
    reference.visible = p >= 0.5
    copy.visible = p >= 2.5
  }
}

const lathe: Exhibit = (k) => {
  benchtop(k, 0, 0, 8.9, 2.85)
  for (const z of [-0.46, 0.46]) {
    k.box(0, 0.84, z, 7.8, 0.35, 0.22, cast)
    k.box(0, 1.035, z, 7.88, 0.06, 0.2, steel)
  }
  k.box(-3.12, 1.55, 0, 1.22, 1.64, 1.24, cast)
  for (let i = 0; i < 5; i++) k.box(-3.53 + i * 0.19, 1.39, 0.638, 0.065, 0.46, 0.04, iron)
  const chuck = k.group(-2.37, 1.92, 0)
  axle(k, 0, 0, 0, 0.63, 0.6, steel, chuck)
  const jaws = Array.from({ length: 3 }, (_, i) => {
    const jaw = k.group(0.32, 0, 0, chuck)
    jaw.rotation.x = (tau * i) / 3
    return k.box(0, 0.44, 0, 0.34, 0.29, 0.25, iron, jaw)
  })
  const partlyCut = k.group(0, 1.92, 0)
  const raw = axle(k, 0, 0, 0, 0.47, 1, endgrain, partlyCut)
  const finished = axle(k, 0, 0, 0, 0.423, 1, brass, partlyCut)
  const witness = k.group(0, 0, 0, partlyCut)
  k.rod([-1.91, 0.333, 0.19], [1.94, 0.333, 0.19], 0.02, wood, witness)
  k.box(2.58, 1.39, 0, 0.74, 0.7, 0.95, cast)
  axle(k, 2.43, 1.92, 0, 0.24, 0.74, steel)
  const taper = k.cylinder(2.04, 1.92, 0, 0.01, 0.24, 0.4, steel)
  taper.rotation.z = Math.PI / 2
  const carriage = k.group(1.88, 0, 0)
  k.box(0, 1.14, 0.32, 1, 0.22, 1, iron, carriage)
  k.box(0, 1.47, 0.6, 0.47, 0.53, 0.49, cast, carriage)
  k.rod([0, 1.72, 0.7], [0, 1.72, 0.17], 0.105, brass, carriage)
  const calibration = k.group(0.75, 2.99, 0)
  calibration.userData.step = 3
  k.box(0, 0.3, 0, 0.15, 0.19, 1.4, steel, calibration)
  const jawA = k.box(0, 0, -0.65, 0.15, 0.65, 0.13, steel, calibration)
  const jawB = k.box(0, 0, 0.65, 0.15, 0.65, 0.13, red, calibration)
  return (p) => {
    const fixed = ramp(p, 0, 1),
      cut = ramp(p, 1, 2),
      measure = ramp(p, 2, 3)
    chuck.rotation.x = cut * tau * 3
    jaws.forEach((j) => {
      j.position.y = 0.6 - 0.15 * fixed
    })
    const length = 3.93,
      left = -1.95
    raw.scale.y = Math.max(0.002, length * (1 - cut))
    raw.position.x = left + (length * (1 - cut)) / 2
    finished.scale.y = Math.max(0.002, length * cut)
    finished.position.x = left + length * (1 - cut / 2)
    witness.rotation.x = chuck.rotation.x
    carriage.position.set(1.98 - length * cut, 0, 0.65 * measure)
    calibration.position.y = 2.99 - 0.91 * measure
    const gap = 0.68 - 0.25 * measure
    jawA.position.z = -gap
    jawB.position.z = gap
  }
}

const discharge: Exhibit = (k) => {
  // An open set of brass hoops and gauge rods reveals the entire tank fill.
  const tank = k.group(-1.85, 0.19, 0.25)
  k.cylinder(0, 0.05, 0, 1, 1, 0.12, cast, tank)
  for (const y of [0.17, 2.14]) {
    const hoop = k.group(0, y, 0, tank)
    hoop.rotation.x = -Math.PI / 2
    spokeRing(k, 0.94, 0.05, 0, steel, hoop, 24)
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (i / 2 + 0.25)
    k.rod(
      [0.94 * Math.cos(a), 0.14, 0.94 * Math.sin(a)],
      [0.94 * Math.cos(a), 2.14, 0.94 * Math.sin(a)],
      0.035,
      brass,
      tank,
    )
  }
  const liquid = k.cylinder(0, 0.14, 0, 0.87, 0.87, 1, blue, tank, 32)
  const meniscus = k.cylinder(0, 0.15, 0, 0.87, 0.87, 0.025, brightWater, tank, 32)
  for (let i = 0; i <= 6; i++)
    k.box(-1.04, 0.15 + i * 0.286, 0.18, i % 2 === 0 ? 0.33 : 0.18, 0.03, 0.06, iron, tank)
  k.label('6 L', -3.2, 2.18, 0.47, 0.7)
  const pipe: Pt[] = [
    [-4.15, 0.17, -0.62],
    [-4.15, 2.98, -0.62],
    [-1.85, 2.98, -0.62],
    [-1.85, 2.98, 0.25],
    [-1.85, 2.63, 0.25],
  ]
  for (let i = 1; i < pipe.length; i++) k.rod(pipe[i - 1], pipe[i], 0.13, cast)
  const fall = k.cylinder(-1.85, 1.8, 0.25, 0.052, 0.052, 1, brightWater)
  const stopwatch = dial(k, 0.18, 1.25, 1.06)
  k.cylinder(0.18, 2.01, 1.06, 0.105, 0.105, 0.18, brass)
  k.box(0.18, 0.25, 0.96, 1.02, 0.22, 0.63, cast)
  k.box(0.18, 0.51, 0.95, 0.2, 0.43, 0.17, brass)
  stopwatch.g.userData.step = 2
  k.box(3.13, 0.29, -0.25, 2.66, 0.32, 1.82, cast)
  k.box(2.62, 1.73, -0.58, 1.12, 2.55, 0.82, steel)
  k.box(2.62, 3.02, -0.58, 1.15, 0.1, 0.87, blue)
  for (const x of [3.42, 3.94]) k.rod([x, 0.43, 0.16], [x, 2.27, 0.16], 0.052, iron)
  const outlet = k.group(3.68, 1.64, 0.45)
  k.box(0, -0.1, 0, 1.08, 0.2, 0.79, steel, outlet)
  k.box(0, 0.03, 0, 1.12, 0.07, 0.84, blue, outlet)
  const gauge = k.box(3.36, 2.25, 0.66, 0.055, 1, 0.06, red)
  k.label('Düşü', 3.18, 3.42, -0.25, 1.03)
  return (p) => {
    const liters = 3 * Math.min(2, p),
      h = liters * 0.286,
      head = 1 + ramp(p, 2, 3)
    liquid.visible = meniscus.visible = liters > 0
    liquid.scale.y = Math.max(0.001, h)
    liquid.position.y = 0.14 + h / 2
    meniscus.position.y = 0.14 + h
    fall.visible = p > 0 && p < 2
    const low = 0.19 + 0.14 + h
    fall.scale.y = 2.63 - low
    fall.position.y = (2.63 + low) / 2
    stopwatch.hand.rotation.z = Math.PI / 2 - (Math.PI * Math.min(2, p)) / 2
    outlet.position.y = 3.04 - head
    gauge.scale.y = head
    gauge.position.y = 3.04 - head / 2
  }
}

function wheel(k: Kit, x: number, y: number, z: number, r: number, buckets: boolean) {
  const mount = k.group(x, y, z)
  const wheel = k.group(0, 0, 0, mount)
  // Construct in XY, then orient the hub and its whole wheel perpendicular to the axle.
  mount.rotation.y = Math.PI / 2
  const depth = buckets ? 0.66 : 0.31
  for (const zz of [-depth / 2, depth / 2]) spokeRing(k, r * 0.86, 0.068, zz, buckets ? wood : iron, wheel, 20)
  for (let i = 0; i < (buckets ? 12 : 6); i++) {
    const a = (tau * i) / (buckets ? 12 : 6)
    k.rod([0, 0, 0], [r * 0.86 * Math.cos(a), r * 0.86 * Math.sin(a), 0], 0.064, buckets ? wood : steel, wheel)
    if (buckets) {
      const paddle = k.group(r * 0.91 * Math.cos(a), r * 0.91 * Math.sin(a), 0, wheel)
      paddle.rotation.z = a + 0.25
      k.box(0, 0, 0, 0.27, r * 0.48, depth + 0.06, endgrain, paddle)
    }
  }
  k.sphere(0, r * 0.85, depth / 2 + 0.085, 0.13, red, wheel)
  return wheel
}

const coupling: Exhibit = (k) => {
  const axis = 1.65
  for (const x of [-2.86, -0.76, 1.53, 3.75]) {
    k.box(x, 0.2, 0, 0.58, 0.25, 1.23, cast)
    for (const z of [-0.44, 0.44]) k.rod([x, 0.36, z], [x, axis, 0], 0.092, wood)
    axle(k, x, axis, 0, 0.27, 0.3, brass)
  }
  const input = wheel(k, -1.88, axis, 0, 1.29, true)
  const output = wheel(k, 2.98, axis, 0, 0.83, false)
  input.userData.step = 1
  output.userData.step = 3
  axle(k, -1.52, axis, 0, 0.135, 3.04, iron)
  axle(k, 1.93, axis, 0, 0.135, 3.86, iron)
  axle(k, -0.25, axis, 0, 0.29, 0.36, brass)
  const sleeve = k.group(0.11, axis, 0)
  sleeve.userData.step = 2
  axle(k, 0, 0, 0, 0.29, 0.37, steel, sleeve)
  for (const x of [-0.13, 0.13]) axle(k, x, 0, 0, 0.31, 0.045, cast, sleeve)
  k.box(-2, 0.18, 0, 2.24, 0.15, 2.79, blue)
  k.box(-2.01, 2.98, -1.37, 0.99, 0.13, 1.54, wood)
  k.box(-2.01, 3.056, -1.37, 0.66, 0.035, 1.5, blue)
  for (const x of [-2.47, -1.55]) k.box(x, 3.14, -1.37, 0.09, 0.23, 1.56, endgrain)
  const drops = Array.from({ length: 9 }, () => k.sphere(-2, 2, -0.8, 0.07, brightWater))
  k.box(0.64, 0.24, 0.62, 0.46, 0.19, 0.49, cast)
  k.rod([0.64, 0.32, 0.62], [0.64, 0.68, 0.62], 0.075, steel)
  for (const x of [-2.4, -1.62]) k.rod([x, 0.24, -1.89], [x, 2.98, -1.89], 0.066, wood)
  const lever = k.group(0.64, 0.68, 0.62)
  k.rod([0, 0, 0], [0, 0.64, 0], 0.045, iron, lever)
  k.sphere(0, 0.69, 0, 0.12, red, lever)
  return (p, seconds) => {
    const a = ramp(p, 0.5, 1),
      b = ramp(p, 1.5, 2),
      c = ramp(p, 2.5, 3)
    input.rotation.z = -tau * (2 * a + 3 * b + 2 * c)
    output.rotation.z = -tau * (2 * a + 2 * c)
    const open = Math.round(p) === 2
    sleeve.position.x = open ? 0.65 : 0.11
    lever.rotation.z = open ? -0.48 : 0.48
    drops.forEach((d, i) => {
      const f = (seconds * 1.4 + i / 9) % 1
      d.visible = p > 0
      d.position.set(-2 + ((i % 3) - 1) * 0.15, 3.04 - 2.67 * f * f, -0.61 + 1.5 * f)
      d.scale.set(0.056, 0.07 * (1 + 0.9 * f), 0.056)
    })
  }
}

function pipe(k: Kit, points: Pt[], r: number, color: string) {
  for (let i = 1; i < points.length; i++) k.rod(points[i - 1], points[i], r, color)
  for (const [x, y, z] of points.slice(1, -1)) k.sphere(x, y, z, r * 1.25, color)
}
function house(k: Kit, x: number, z: number, colour: string) {
  k.box(x, 0.64, z, 1.27, 0.95, 1.12, paper)
  for (const side of [-1, 1]) {
    const roof = k.box(x + side * 0.36, 1.29, z, 0.87, 0.12, 1.37, colour)
    roof.rotation.z = -side * 0.46
  }
  k.box(x, 0.53, z + 0.569, 0.34, 0.66, 0.035, wood)
  k.box(x + 0.39, 0.81, z + 0.572, 0.22, 0.23, 0.04, blue)
}
function stopcock(k: Kit, x: number, y: number, z: number) {
  k.sphere(x, y, z, 0.21, brass)
  k.rod([x, y, z], [x, y + 0.39, z], 0.06, brass)
  const handle = k.group(x, y + 0.42, z)
  k.box(0, 0, 0, 0.59, 0.09, 0.13, red, handle)
  return handle
}
const network: Exhibit = (k) => {
  const tank = k.group(-3.38, 0.22, -0.18)
  k.cylinder(0, 0.89, 0, 0.82, 0.82, 1.65, steel, tank, 20)
  k.cylinder(0, 1.79, 0, 0.57, 0.84, 0.2, cast, tank, 20)
  for (const y of [0.24, 0.86, 1.48]) k.cylinder(0, y, 0, 0.837, 0.837, 0.08, iron, tank, 20)
  pipe(
    k,
    [
      [-2.62, 0.58, -0.18],
      [-0.7, 0.58, -0.18],
      [-0.7, 0.58, -1.15],
      [2.83, 0.58, -1.15],
    ],
    0.12,
    cast,
  )
  pipe(
    k,
    [
      [-0.7, 0.58, -0.18],
      [-0.7, 0.58, 1.24],
      [2.83, 0.58, 1.24],
    ],
    0.12,
    cast,
  )
  house(k, 3.42, -1.15, cast)
  house(k, 3.42, 1.24, wood)
  stopcock(k, 0.87, 0.58, -1.15)
  const gate = stopcock(k, 0.87, 0.58, 1.24)
  gate.userData.step = 1
  const maintenance = k.group(1.91, 0.19, 1.46)
  for (const x of [-0.27, 0.27]) {
    k.rod([x, 0, -0.1], [x, 0.58, 0], 0.04, wood)
    k.rod([x, 0, 0.19], [x, 0.58, 0], 0.04, wood)
  }
  k.box(0, 0.55, 0, 0.86, 0.23, 0.1, brass, maintenance)
  for (let i = 0; i < 3; i++) {
    const stripe = k.box(-0.27 + i * 0.25, 0.55, 0.061, 0.11, 0.19, 0.02, red, maintenance)
    stripe.rotation.z = -0.35
  }
  const markers = Array.from({ length: 12 }, () => k.sphere(0, 0.58, 0, 0.13, brightWater))
  k.label('A', 2.91, 1.81, -1.15, 0.5)
  k.label('B', 2.91, 1.81, 1.24, 0.5)
  return (p, seconds) => {
    const s = Math.round(p),
      open = s === 0 || s === 3
    gate.rotation.y = open ? 0 : Math.PI / 2
    maintenance.visible = s === 2
    markers.forEach((m, i) => {
      const lower = i >= 6,
        t = (seconds * 0.22 + (i % 6) / 6) % 1,
        x = -0.65 + t * 3.45
      m.visible = !lower || open || x < 0.82
      m.position.set(x, 0.64, lower ? 1.24 : -1.15)
    })
  }
}

const generator: Exhibit = (k) => {
  benchtop(k, 0, 0, 8.62, 3.23)
  const y = 1.69
  k.box(-2.48, 0.84, 0, 2.17, 0.45, 1.5, cast)
  const rotor = k.group(-2.25, y, 0)
  axle(k, 0, 0, 0, 0.34, 1.72, steel, rotor)
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8,
      y0 = 0.38 * Math.cos(a),
      z0 = 0.38 * Math.sin(a)
    k.rod([-0.74, y0, z0], [0.74, y0, z0], 0.071, brass, rotor)
  }
  for (const xx of [-3.19, -1.32]) {
    k.box(xx, 1.32, 0, 0.23, 0.8, 1.05, cast)
    axle(k, xx, y, 0, 0.44, 0.21, cast)
  }
  const crank = k.group(-3.53, y, 0)
  axle(k, 0, 0, 0, 0.115, 0.48, steel, crank)
  k.rod([-0.13, 0, 0], [-0.13, 0.69, 0], 0.077, brass, crank)
  axle(k, -0.38, 0.69, 0, 0.135, 0.49, wood, crank)
  crank.userData.step = 1
  const meter = dial(k, 0.39, 1.7, 0.58)
  meter.g.userData.step = 2
  k.box(0.39, 0.78, 0.41, 1.53, 0.38, 0.94, cast)
  k.box(0.39, 1.06, 0.49, 0.24, 0.52, 0.23, brass)
  const lamp = k.group(3.05, 0.65, 0)
  k.box(0, 0.12, 0, 1.35, 0.24, 1.14, cast, lamp)
  k.cylinder(0, 0.49, 0, 0.37, 0.45, 0.48, brass, lamp)
  const bulb = k.sphere(0, 1.08, 0, 0.49, paper, lamp)
  const shine = k.sphere(0, 1.08, 0, 0.5, '#efd080', lamp)
  pipe(
    k,
    [
      [-1.2, 0.94, -0.31],
      [-0.64, 0.66, -0.99],
      [3.27, 0.66, -0.99],
      [3.27, 0.93, -0.39],
    ],
    0.042,
    red,
  )
  pipe(
    k,
    [
      [-1.2, 0.94, 0.36],
      [-0.81, 0.66, 1.16],
      [2.8, 0.66, 1.16],
      [2.8, 0.93, 0.38],
    ],
    0.042,
    iron,
  )
  for (const x of [0.17, 0.64]) k.rod([x, 1.01, 0.52], [x, 0.67, x > 0.4 ? 1.16 : -0.99], 0.031, iron)
  k.label('V', 0.4, 1.47, 0.8, 0.34)
  return (p) => {
    const a = ramp(p, 0, 1),
      b = ramp(p, 1, 2),
      c = ramp(p, 2, 3)
    const rpm = 60 * (a + b - c)
    // Integrate the changing speed on the teaching timeline. A held observation keeps its measuring needle fixed.
    const turns = 0.5 * a * a + b + 0.5 * b * b + 2 * c - 0.5 * c * c
    crank.rotation.x = rotor.rotation.x = tau * turns
    meter.hand.rotation.z = (1.18 - 1.36 * (rpm / 120)) * Math.PI
    shine.visible = rpm > 10
    bulb.visible = !shine.visible
    shine.scale.setScalar(0.5 * (0.976 + (0.024 * rpm) / 120))
  }
}

const wattHours: Exhibit = (k) => {
  // A pen on the graph and physical rods below accumulate from one shared energy reading.
  k.box(-0.78, 0.24, -0.43, 6.5, 0.31, 1.03, cast)
  k.box(-0.78, 1.7, -0.7, 6.31, 2.79, 0.16, paper)
  const x0 = -3.56,
    x1 = 2.02,
    y0 = 0.56,
    level = 2.54,
    face = -0.59
  for (let i = 0; i <= 3; i++) {
    const x = x0 + ((x1 - x0) * i) / 3
    k.rod([x, y0, face], [x, 2.85, face], 0.015, steel)
    k.label(i + ' h', x, 3.11, -0.26, 0.5)
  }
  for (let i = 0; i <= 2; i++) {
    const y = y0 + (i * (level - y0)) / 2
    k.rod([x0, y, face], [x1, y, face], 0.018, steel)
  }
  k.label('10 W', -4.14, 2.53, -0.41, 0.73)
  const fill = k.box(x0, y0 + (level - y0) / 2, -0.475, 1, level - y0, 0.11, '#a1bea0')
  const trace = k.box(x0, level, -0.36, 1, 0.07, 0.09, green)
  const fall = k.box(x0 + (2 * (x1 - x0)) / 3, (level + y0) / 2, -0.36, 0.06, level - y0, 0.09, red)
  const zero = k.box(x1, y0, -0.36, 1, 0.07, 0.09, red)
  const pen = k.group(x0, level, -0.25)
  k.sphere(0, 0, 0, 0.125, brass, pen)
  pen.userData.step = 2
  const meter = dial(k, 3.02, 1.64, 0.1)
  k.label('Wh', 3.04, 1.4, 0.34, 0.5)
  k.box(3.02, 0.57, 0.07, 1.73, 0.68, 1.06, cast)
  // A bank of ten 2 Wh tiles. A sliding witness travels the row as energy accumulates.
  const tiles = Array.from({ length: 10 }, (_, i) => {
    const x = -3.51 + i * 0.493
    k.box(x, 0.26, 1.02, 0.45, 0.11, 0.63, steel)
    return k.box(x, 0.4, 1.02, 0.395, 0.14, 0.57, brass)
  })
  k.label('2 Wh', 2.05, 0.45, 1.02, 0.74)
  return (p) => {
    const used = Math.min(2, p),
      energy = 10 * used,
      x = x0 + ((x1 - x0) * used) / 3
    const elapsed = used + ramp(p, 2.5, 3)
    const needleX = x0 + ((x1 - x0) * elapsed) / 3
    const ended = Math.round(p) === 3
    fill.scale.x = trace.scale.x = Math.max(0.001, x - x0)
    fill.position.x = trace.position.x = (x + x0) / 2
    fill.visible = trace.visible = energy > 0
    fall.visible = zero.visible = ended
    zero.position.x = (needleX + x) / 2
    zero.scale.x = Math.max(0.001, needleX - x)
    pen.position.set(needleX, ended ? y0 : level, -0.25)
    meter.hand.rotation.z = Math.PI * (1.18 - (1.36 * energy) / 20)
    tiles.forEach((t, i) => {
      const fraction = Math.max(0, Math.min(1, energy / 2 - i))
      t.visible = fraction > 0
      t.scale.y = 0.14 + 0.46 * fraction
      t.position.y = 0.32 + t.scale.y / 2
    })
  }
}

function radio(k: Kit, x: number, z: number) {
  const g = k.group(x, 0, z)
  k.box(0, 0.66, 0, 1.49, 1.1, 1.05, cast, g)
  k.box(0, 1.27, 0, 1.35, 0.14, 0.94, steel, g)
  k.box(-0.24, 0.83, 0.544, 0.61, 0.29, 0.035, paper, g)
  for (let i = 0; i < 4; i++) k.box(-0.42 + i * 0.12, 0.83, 0.575, 0.025, 0.15, 0.028, iron, g)
  for (let i = 0; i < 5; i++) k.box(-0.2, 0.4 + i * 0.056, 0.545, 0.72, 0.025, 0.03, iron, g)
  const knob = k.cylinder(0.42, 0.71, 0.58, 0.13, 0.13, 0.14, brass, g)
  knob.rotation.x = Math.PI / 2
  k.rod([-0.49, 1.34, 0], [-0.62, 2.63, -0.08], 0.03, iron, g)
  k.sphere(-0.62, 2.63, -0.08, 0.055, brass, g)
  return g
}
const message: Exhibit = (k) => {
  radio(k, -2.55, -1.28)
  radio(k, 2.55, -1.28)
  k.rod([-2.24, 1.24, -1.28], [-2.42, 0.65, -1.51], 0.035, iron)
  k.rod([-2.42, 0.65, -1.51], [2.45, 0.65, -1.51], 0.035, iron)
  k.rod([2.45, 0.65, -1.51], [2.24, 1.24, -1.28], 0.035, iron)
  k.label('Gönderen', -2.64, 1.7, -1.28, 1.44)
  k.label('Alıcı', 2.55, 1.7, -1.28, 0.92)
  const originals = ['1 · Depo', '2 · 6 L', '3 · 09.00']
  const trays = [-3.36, 3.36]
  const packets = originals.map((name, i) => {
    const z = 0.29 + i * 0.61
    const y = 1.22 - i * 0.44
    for (const x of trays) {
      k.box(x, y, z, 2.13, 0.15, 0.53, endgrain)
      for (const side of [-1, 1]) k.box(x + side * 0.93, y / 2, z, 0.11, y, 0.38, cast)
    }
    function slip(x: number) {
      const g = k.group(x, y + 0.12, z)
      k.box(0, 0, 0, 1.87, 0.11, 0.45, paper, g)
      k.box(-0.83, 0.083, 0, 0.088, 0.061, 0.36, [green, red, blue][i], g)
      k.label(name, 0, 0.18, 0.15, 1.02, g)
      return g
    }
    slip(trays[0])
    const stored = slip(trays[1])
    const sent = k.group(0, 0.8, 0)
    k.box(0, 0, 0, 1.05, 0.19, 0.68, brass, sent)
    k.label(String(i + 1), 0, 0.27, 0, 0.39, sent)
    return { stored, sent, y, z }
  })
  const reply = k.group(0, 1.25, -0.8)
  k.box(0, 0, 0, 1.16, 0.18, 0.67, red, reply)
  k.label('2 ?', 0, 0.27, 0, 0.65, reply)
  reply.userData.step = 2
  return (p) => {
    for (const [i, packet] of packets.entries()) {
      const t = i === 1 ? ramp(p, 2, 2.5) : ramp(p, i === 0 ? 0 : 0.12, 0.5)
      packet.stored.visible = t >= 1
      packet.sent.visible = t > 0 && t < 1
      packet.sent.position.set(
        trays[0] + (trays[1] - trays[0]) * t,
        packet.y + 0.23 + 1.09 * Math.sin(Math.PI * t),
        packet.z,
      )
    }
    const r = ramp(p, 1, 2)
    reply.visible = r > 0 && p < 2.5
    reply.position.set(2.25 - 4.5 * r, 2.35 + 0.48 * Math.sin(Math.PI * r), -0.56)
  }
}

function bulb(k: Kit, x: number, z: number) {
  const g = k.group(x, 0.13, z)
  k.box(0, 0.14, 0, 1.16, 0.27, 0.96, wood, g)
  for (let i = 0; i < 3; i++)
    k.cylinder(0, 0.32 + i * 0.08, 0, 0.29 - i * 0.014, 0.31 - i * 0.014, 0.095, brass, g)
  k.cylinder(0, 0.57, 0, 0.22, 0.17, 0.23, paper, g)
  const glass = k.sphere(0, 0.85, 0, 0.35, '#b5c2bc', g)
  const glow = k.sphere(0, 0.85, 0, 0.355, '#f4cd74', g)
  return { g, glass, glow }
}
const budget: Exhibit = (k) => {
  const source = k.group(-2.58, 0, 0)
  k.box(0, 0.25, 0, 2.57, 0.34, 2.51, iron, source)
  const cells = Array.from({ length: 25 }, (_, i) => {
    const x = ((i % 5) - 2) * 0.44,
      z = (Math.floor(i / 5) - 2) * 0.44
    k.cylinder(x, 0.7, z, 0.187, 0.187, 0.61, steel, source, 14)
    k.cylinder(x, 1.105, z, 0.079, 0.079, 0.08, brass, source, 12)
    const assigned = k.cylinder(x, 1.014, z, 0.19, 0.19, 0.1, i < 15 ? green : brass, source, 14)
    return assigned
  })
  k.label('25 Wh', -2.46, 1.67, -0.2, 1.18)
  const receiver = radio(k, 0.22, -0.85)
  receiver.userData.step = 1
  const light = bulb(k, 2.13, -0.93),
    extra = bulb(k, 3.68, 1.03)
  light.g.userData.step = 2
  extra.g.userData.step = 3
  k.label('15 Wh', 0.22, 1.65, -0.7, 1.13)
  k.label('10 Wh', 2.13, 1.65, -0.93, 1.11)
  k.label('8 Wh', 3.68, 1.69, 1.03, 0.94)
  const flag = k.group(3.68, 1.3, 1.04)
  k.box(0, 0.35, 0, 0.085, 0.67, 0.085, iron, flag)
  k.box(0.28, 0.59, 0, 0.55, 0.35, 0.13, red, flag)
  const switches = [0.24, 2.14, 3.65].map((x, i) => {
    const z = i === 2 ? 1.88 : 0.61
    k.box(x, 0.21, z, 0.65, 0.25, 0.67, steel)
    const arm = k.group(x, 0.37, z)
    k.rod([0, 0, 0], [0, 0.4, 0], 0.064, iron, arm)
    k.sphere(0, 0.43, 0, 0.114, i === 2 ? red : brass, arm)
    arm.userData.step = i + 1
    return arm
  })
  const status = k.sphere(0.68, 1.15, -0.31, 0.085, '#c0dd7d')
  const lead: Pt[] = [
    [-1.29, 0.31, 1.03],
    [-0.8, 0.31, 1.04],
    [-0.8, 0.31, 0.61],
    [3.64, 0.31, 0.61],
    [3.64, 0.31, 1.6],
  ]
  pipe(k, lead, 0.037, iron)
  return (p) => {
    const comm = Math.round(15 * ramp(p, 0, 1)),
      power = Math.round(10 * ramp(p, 1, 2))
    cells.forEach((c, i) => {
      c.visible = i < comm || (i >= 15 && i < 15 + power)
    })
    switches[0].rotation.x = -0.7 + 1.4 * ramp(p, 0, 1)
    switches[1].rotation.x = -0.7 + 1.4 * ramp(p, 1, 2)
    switches[2].rotation.x = -0.7
    status.visible = comm === 15
    light.glow.visible = power === 10
    light.glass.visible = !light.glow.visible
    extra.glow.visible = false
    flag.visible = Math.round(p) === 3
  }
}

export const infrastructureExhibits: Record<string, Exhibit> = {
  'atolye-su-gucu/delme-kilavuzu': jig,
  'atolye-su-gucu/tezgah': lathe,
  'atolye-su-gucu/debi': discharge,
  'atolye-su-gucu/devir': coupling,
  'atolye-su-gucu/hat-ve-bakim': network,
  'elektrik-haberlesme/donusum': generator,
  'elektrik-haberlesme/watt-saat': wattHours,
  'elektrik-haberlesme/mesaj': message,
  'elektrik-haberlesme/kesinti': budget,
}

// Parts shared with the "Kendin dene" bench scenes in src/benches/.
export {
  cast, iron, steel, brass, wood, endgrain, paper, red, blue, brightWater, green,
  axle, spokeRing, dial, benchtop, wheel, pipe, house, stopcock, radio, bulb,
}
