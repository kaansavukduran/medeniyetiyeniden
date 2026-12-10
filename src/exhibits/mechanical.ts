import { ExtrudeGeometry, Mesh, MeshStandardMaterial, Shape, TorusGeometry, Vector3, type Object3D } from 'three'
import { alignmentHeights } from '../guides/mechanical'
import type { Exhibit } from './kit'

type Kit = Parameters<Exhibit>[0]
type Group = ReturnType<Kit['group']>
type Point = [number, number, number]

const c = {
  walnut: '#886044', wood: '#b28456', edge: '#d8af76', oak: '#684b36', old: '#786653',
  green: '#45695d', greenDark: '#2f5047', greenLight: '#8eac97', cream: '#eedfc0',
  brass: '#bd8e47', bright: '#e9c883', copper: '#ad593e', red: '#a64532',
  charcoal: '#323e3a', metal: '#9baaa4', steel: '#687b73',
}

const turn = Math.PI * 2
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))
function read(steps: number[], position: number) {
  const where = clamp(position, 0, steps.length - 1)
  const step = Math.floor(where)
  return steps[step] + (steps[Math.min(step + 1, steps.length - 1)] - steps[step]) * (where - step)
}

function bolt(k: Kit, x: number, y: number, z: number, parent?: Group) {
  k.cylinder(x, y - .017, z, .083, .083, .034, c.charcoal, parent, 12)
  k.cylinder(x, y + .014, z, .061, .069, .049, c.bright, parent, 6)
  const slot = k.box(x, y + .041, z, .08, .003, .012, c.oak, parent)
  slot.rotation.y = Math.PI / 6
}

function table(k: Kit, surface = c.wood) {
  for (const x of [-3.95, 3.95]) for (const z of [-1.89, 1.89]) {
    k.cylinder(x, .093, z, .19, .24, .146, c.oak, undefined, 12)
    k.cylinder(x, .172, z, .13, .15, .072, c.brass, undefined, 12)
    bolt(k, x, .46, z)
  }
  k.box(0, .29, 0, 8.75, .21, 4.4, c.walnut)
  k.box(0, .422, 0, 8.69, .106, 4.33, surface)
  k.box(0, .385, 2.2, 8.65, .032, .015, c.edge)
  for (const z of [-2.02, 2.02]) k.box(0, .476, z, 8.33, .012, .033, c.edge)
}

function mount(k: Kit, x: number, z: number, width: number, depth: number, y = .5, parent?: Group) {
  k.box(x, y, z, width, .12, depth, c.charcoal, parent)
  k.box(x, y + .066, z, width - .08, .025, depth - .08, c.steel, parent)
  for (const xx of [x - width / 2 + .12, x + width / 2 - .12]) {
    for (const zz of [z - depth / 2 + .12, z + depth / 2 - .12]) bolt(k, xx, y + .081, zz, parent)
  }
}

function rail(k: Kit, x: number, z: number, length: number, y = .60, parent?: Group) {
  k.box(x, y, z, length, .22, .21, c.greenDark, parent)
  k.box(x, y + .104, z, length - .08, .066, .13, c.metal, parent)
  for (const offset of [-.45, -.25, 0, .25, .45]) bolt(k, x + offset * length, y + .14, z, parent)
}

const origin = new Vector3(0, 1, 0)
function stretch(object: Object3D, from: Point, to: Point) {
  const along = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2])
  const length = along.length()
  object.visible = length > .001
  object.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2)
  object.scale.y = Math.max(.001, length)
  if (length > .001) object.quaternion.setFromUnitVectors(origin, along.normalize())
}

function dial(k: Kit, x: number, y: number, z: number, title: string) {
  const shell = k.group(x, y, z)
  k.box(0, -.52, -.04, .19, .56, .20, c.charcoal, shell)
  const body = k.cylinder(0, 0, -.035, .55, .55, .19, c.charcoal, shell, 42)
  body.rotation.x = Math.PI / 2
  const rim = k.cylinder(0, 0, .060, .514, .514, .052, c.brass, shell, 42)
  rim.rotation.x = Math.PI / 2
  const face = k.cylinder(0, 0, .096, .460, .460, .031, c.cream, shell, 42)
  face.rotation.x = Math.PI / 2
  for (let i = 0; i <= 16; i++) {
    const a = -.75 * Math.PI + i / 16 * Math.PI * 1.5
    const mark = k.box(.404 * Math.sin(a), .404 * Math.cos(a), .119, .026, i % 4 ? .052 : .103, .012, c.greenDark, shell)
    mark.rotation.z = -a
  }
  k.label('0', .055, .256, .138, .20, shell)
  k.label(title, 0, -.176, .138, .37, shell)
  const needle = k.group(0, 0, .130, shell)
  k.box(0, .149, 0, .023, .342, .018, c.red, needle)
  k.sphere(0, 0, .01, .066, c.brass, needle)
  return (reading: number) => { needle.rotation.z = -clamp(reading, -8, 8) / 8 * Math.PI * .75 }
}

const straightedge: Exhibit = k => {
  table(k)
  mount(k, -.65, -.20, 6.65, 2.71)
  k.box(-.65, .589, -.20, 6.46, .075, 2.47, c.cream)
  rail(k, -.65, -1.62, 6.62, .62)
  for (const x of [-3.52, 2.27]) {
    k.cylinder(x, .754, -.18, .088, .12, .34, c.brass, undefined, 16)
    k.box(x, .642, -1.03, .48, .10, 1.21, c.metal)
    bolt(k, x, .70, -1.36)
  }
  const board = k.group(-.625, .76, -.18)
  const slices = Array.from({ length: 23 }, (_, i) => {
    const piece = k.box(i * .25 - 2.75, 0, -.24, .269, .18, .54, i % 5 ? c.wood : c.edge, board)
    piece.userData.step = 1
    return piece
  })
  const trace = (color: string) => Array.from({ length: 22 }, () => k.box(0, .636, 0, 1, .017, .038, color))
  const first = trace(c.green)
  const second = trace(c.red)
  const gauge = dial(k, 3.42, 1.71, -.12, 'mm')
  mount(k, 3.42, -.26, 1.28, 1.27)
  const stylus = k.group(-3.36, .94, .52)
  k.rod([0, 0, 0], [-.18, .56, .17], .067, c.charcoal, stylus)
  k.rod([0, 0, 0], [.025, -.07, -.02], .027, c.brass, stylus)
  stylus.userData.step = 2
  k.label('Pim · iz · açıklık', -.7, .72, 1.51, 3.12)
  return (position, seconds) => {
    const bow = read([.27, .27, .27, 0], position)
    const flip = read([0, Math.PI, Math.PI, Math.PI], position)
    board.rotation.x = flip
    board.position.y = read([.76, 1.30, .76, .76], position)
    const curve = (x: number) => bow * (1 - (x / 2.75) ** 2)
    for (const [i, slice] of slices.entries()) {
      const x = i * .25 - 2.75
      slice.position.z = -.24 + curve(x)
      slice.rotation.y = -Math.atan2(curve(x + .10) - curve(x - .10), .20)
    }
    for (const [index, pieces] of [first, second].entries()) {
      for (const [i, piece] of pieces.entries()) {
        const x1 = i * .25 - 2.75
        const x2 = x1 + .25
        const side = index ? -1 : 1
        const z1 = -.18 + curve(x1) * side
        const z2 = -.18 + curve(x2) * side
        piece.position.set((x1 + x2) / 2 - .625, .636, (z1 + z2) / 2)
        piece.scale.x = Math.hypot(x2 - x1, z2 - z1) + .008
        piece.rotation.y = -Math.atan2(z2 - z1, x2 - x1)
        piece.visible = !index || position >= 1.55
      }
    }
    stylus.position.x = -.625 + read([-2.73, 2.73, 0, 0], position)
    stylus.position.y = .94 + .042 * Math.sin(seconds * 4) * Math.sin(Math.PI * (position % 1))
    stylus.position.z = .56 + .15 * Math.sin(position * 2)
    gauge(position >= 1.55 ? bow / .27 * 6 : 0)
  }
}

function ruler(k: Kit, x: number, z: number, tint: string) {
  const group = k.group(x, .65, z)
  k.box(2.46, .01, 0, 5.63, .15, .69, c.oak, group)
  k.box(2.46, .094, 0, 5.57, .034, .65, tint, group)
  k.box(2.46, .111, .298, 5.50, .025, .035, c.bright, group)
  const ticks = Array.from({ length: 25 }, (_, i) => {
    const mark = k.box(i / 4, .119, .235, i % 4 ? .013 : .024, .012, i % 4 ? .12 : .25, c.charcoal, group)
    return mark
  })
  const labels = Array.from({ length: 6 }, (_, i) => k.label(String(i * 10), i, .222, -.17, .33, group))
  // Scale numbers stay on their ticks at their own size; the notebook sign carries the reading.
  k.keep(...labels)
  return { group, ticks, labels }
}

const rulers: Exhibit = k => {
  table(k, c.walnut)
  mount(k, 0, -.15, 7.60, 3.06)
  for (const z of [-1.86, 1.39]) rail(k, 0, z, 7.66)
  ruler(k, -3.17, -.85, c.greenLight)
  const copy = ruler(k, -3.17, .41, c.bright)
  copy.group.userData.step = 1
  for (const x of [-3.17, 1.83]) {
    k.box(x, .646, -.10, .028, .046, .85, c.green)
    k.box(x, .68, .89, .058, .136, .16, c.greenDark)
  }
  const gauge = dial(k, 3.29, 1.7, -.97, 'mm')
  mount(k, 3.28, -1.02, 1.06, 1.04, .63)
  const handle = k.group(-2.41, .88, 1.03)
  k.box(0, -.11, 0, .56, .18, .36, c.steel, handle)
  k.cylinder(0, .03, 0, .21, .19, .24, c.brass, handle, 13)
  bolt(k, 0, .162, 0, handle)
  handle.userData.step = 1
  k.label('ANA CETVEL', -.66, 1.22, -1.20, 1.92)
  k.label('KOPYA', -.78, .79, 1.77, 1.70)
  return position => {
    const shift = read([.50, 0, 0, 0], position)
    const pitch = read([1.10, 1.10, 1.10, 1], position)
    copy.group.position.x = -3.17 + shift
    for (const [i, mark] of copy.ticks.entries()) mark.position.x = i / 4 * pitch
    for (const [i, label] of copy.labels.entries()) label.position.x = i * pitch
    handle.position.x = -2.41 + shift
    handle.rotation.y = shift * 3
    gauge(Math.round(position) === 1 ? shift * 10 : (shift + (pitch - 1) * 5) * 10)
  }
}

const square: Exhibit = k => {
  table(k, c.wood)
  mount(k, -.48, -.04, 7.66, 3.65)
  const base = k.group(-3.07, .72, -1.38)
  const two = k.group(0, 0, 0, base)
  k.box(2.06, 0, -.21, 4.67, .19, .34, c.brass, base)
  k.box(-.24, 0, 1.08, .37, .19, 2.40, c.brass, base)
  for (const x of [.12, .75, 1.38, 2.01, 2.64, 3.27, 3.9]) k.box(x, .1, -.12, .026, .014, .13, c.charcoal, base)
  for (const z of [.18, .6, 1.02, 1.44, 1.86, 2.28]) k.box(-.12, .1, z, .12, .014, .026, c.charcoal, base)
  k.box(0, -.05, 1.28, .12, .13, 2.56, c.greenDark, two)
  bolt(k, 0, .16, 0, base)
  const floor = Array.from({ length: 12 }, (_, i) => {
    const tile = k.box((i % 4 + .5) * .94 + .13, -.018, (Math.floor(i / 4) + .5) * .82, .9, .05, .78, c.cream, base)
    const insert = k.box(tile.position.x, .016, tile.position.z, .867, .037, .734, c.greenLight, base)
    insert.userData.step = i < 4 ? 2 : 3
    return { tile, insert }
  })
  const curl = k.group(2.73, .74, .35)
  mount(k, 2.72, .35, 1.97, 2.45, .56)
  for (let i = 0; i < 6; i++) k.box(.035 * i, i * .047, 0, .86, .043, .73, c.cream, curl)
  k.box(.15, .31, 0, 1.17, .046, .81, c.walnut, curl)
  k.rod([.48, .38, -.45], [.59, .38, .42], .045, c.brass, curl)
  k.label('4 m × 3 m', -1.17, .78, 1.65, 2.39)
  return position => {
    two.rotation.y = (90 - read([67, 90, 90, 90], position)) * Math.PI / 180
    const count = read([0, 0, 4, 12], position)
    for (const [i, { tile, insert }] of floor.entries()) {
      const ease = clamp(count - i, 0, 1)
      tile.visible = position >= .82
      insert.visible = ease > .01
      insert.scale.set(.867 * ease, .037, .734 * ease)
    }
    curl.position.y = .74 + (count >= 12 ? .04 : 0)
  }
}

const fit: Exhibit = k => {
  table(k, c.wood)
  mount(k, .10, .0, 7.91, 3.32)
  rail(k, .08, -1.26, 7.4)
  rail(k, .08, 1.22, 7.4)
  const unit = .071
  const gap = 22 * unit
  for (const side of [-1, 1]) {
    const z = side * (gap / 2 + .237)
    k.box(1.16, .88, z, 2.65, .62, .46, c.green, undefined)
    k.box(1.18, 1.218, z, 2.61, .095, .46, c.steel)
    k.box(1.0, .91, z - side * .231, 2.35, .62, .065, c.charcoal)
    for (const x of [.09, .70, 1.54, 2.18]) bolt(k, x, 1.279, z)
    k.rod([-.41, .746, side * gap / 2], [2.48, .746, side * gap / 2], .024, c.bright)
  }
  k.box(2.64, .89, 0, .26, .63, 2.46, c.greenDark)
  bolt(k, 2.64, 1.21, -.82)
  bolt(k, 2.64, 1.21, .82)
  const sample = k.group(-2.34, .752, 0)
  const wood = k.box(0, .12, 0, 2.55, .25, gap, c.edge, sample)
  const iron = k.box(0, .12, 0, 2.55, .25, gap, c.greenLight, sample)
  for (const mark of [-1, 1]) {
    k.box(mark * .95, .249, 0, .12, .017, gap - .08, c.brass, sample)
    k.box(0, .247, mark * (gap / 2 - .09), 2.1, .015, .024, c.walnut, sample)
  }
  sample.userData.step = 1
  const handle = k.group(3.13, .89, .0)
  k.rod([-.61, 0, 0], [.48, 0, 0], .12, c.charcoal, handle)
  k.rod([.23, -.34, 0], [.23, .34, 0], .062, c.brass, handle)
  for (const y of [-.35, .35]) k.sphere(.23, y, 0, .105, c.walnut, handle)
  handle.userData.step = 3
  const readout = dial(k, 3.32, 1.92, -.39, 'mm')
  mount(k, 3.32, -.36, 1.07, 1.04, .9)
  const flag = k.box(-.13, 1.22, -.76, .21, .13, .14, c.red)
  flag.userData.step = 2
  k.label('22 mm · mastar', .91, 1.07, 1.72, 2.60)
  return position => {
    const first = position < 1.5
    const width = first ? 22 : read([24, 24, 24, 21], position)
    const approach = read([-2.76, .85, -1.43, .92], position)
    wood.visible = first
    iron.visible = !first
    sample.position.x = width > 22 ? Math.min(approach, -1.43) : approach
    sample.scale.z = width / 22
    sample.userData.step = Math.min(3, Math.round(position) + 1)
    handle.rotation.x = read([0, Math.PI, Math.PI, turn * 1.5], position)
    flag.visible = width > 22
    readout(width - 22)
  }
}

const lever: Exhibit = k => {
  table(k, c.walnut)
  mount(k, 0, 0, 2.20, 2.57)
  const pivotY = 1.72
  for (const side of [-1, 1]) {
    const z = side * .77
    k.rod([-.71, .58, z], [0, pivotY, z], .184, c.greenDark)
    k.rod([.71, .58, z], [0, pivotY, z], .184, c.greenDark)
    k.rod([-.71, .58, z], [.71, .58, z], .16, c.steel)
  }
  k.rod([0, pivotY, -1.05], [0, pivotY, 1.06], .16, c.brass)
  k.rod([0, pivotY, 1.01], [0, pivotY, 1.12], .23, c.charcoal)
  const beam = k.group(0, pivotY, 0)
  k.box(0, 0, 0, 6.93, .16, .49, c.oak, beam)
  k.box(0, .093, 0, 6.88, .056, .43, c.wood, beam)
  k.box(0, .124, .13, 6.83, .036, .11, c.bright, beam)
  for (let i = -5; i <= 5; i++) k.box(i * .61, .145, .14, .019, .009, i ? .061 : .109, c.charcoal, beam)

  const hanger = (tint: string) => {
    const group = k.group()
    k.box(0, .025, 0, .37, .268, .62, c.greenDark, group)
    k.rod([0, -.12, 0], [0, -.50, 0], .063, c.brass, group)
    k.cylinder(0, -.53, 0, .31, .34, .11, c.charcoal, group, 16)
    k.cylinder(0, -.65, 0, .286, .30, .20, tint, group, 16)
    k.cylinder(0, -.78, 0, .29, .315, .08, c.brass, group, 16)
    return group
  }
  const load = hanger(c.copper)
  const effort = hanger(c.greenLight)
  effort.userData.step = 2
  const left = k.label('6 N', -1.47, 2.7, .44, .98)
  const right = k.label('3 N', 1.56, 2.7, .44, .98)
  const gauge = dial(k, 3.57, 1.76, -1.25, 'N·cm')
  mount(k, 3.57, -1.25, 1.16, 1.05)
  return position => {
    const force = read([0, 3, 3, 3], position)
    const arm = read([2, 2, 4, 5], position)
    const net = force * arm - 12
    const slope = -Math.tanh(net / 10) * .24
    beam.rotation.z = slope
    const place = (weight: Group, x: number) => weight.position.set(x * Math.cos(slope), pivotY + x * Math.sin(slope), 0)
    place(load, -1.22)
    place(effort, arm * .61)
    effort.visible = force > .025
    effort.scale.y = clamp(force / 3, .05, 1)
    left.position.y = load.position.y + .49
    left.position.x = load.position.x
    right.position.y = effort.position.y + .49
    right.position.x = effort.position.x
    right.visible = force > 2.98
    gauge(net)
  }
}

function metal(color: string, roughness = .48) {
  return new MeshStandardMaterial({ color, roughness, metalness: .28 })
}

function axisMesh(k: Kit, radius: number, color: string, parent?: Group) {
  return k.cylinder(0, 0, 0, radius, radius, 1, color, parent, 20)
}

function openCollar(x: number, y: number, z: number, radius: number, breadth: number, color: string, group: Group, arc = turn) {
  const rim = new Mesh(new TorusGeometry(radius, breadth, 8, 38, arc), metal(color))
  rim.position.set(x, y, z)
  rim.rotation.y = Math.PI / 2
  rim.castShadow = rim.receiveShadow = true
  group.add(rim)
  return rim
}

const alignment: Exhibit = k => {
  table(k, c.walnut)
  rail(k, 0, -.89, 7.19)
  rail(k, 0, .91, 7.19)
  const bedY = (value: number) => 1.60 + (value - 15) * .123
  const fixedX = -2.58
  const endX = 1.70
  const collar = (x: number, height: number) => {
    mount(k, x, 0, 1.24, 1.92)
    const stem = k.box(x, .98, 0, .68, .96, .84, c.greenDark)
    const shaft = k.group(x, height, 0)
    const lower = k.group(0, 0, 0, shaft)
    for (const edge of [-.15, .15]) openCollar(edge, 0, 0, .376, .097, c.green, lower, Math.PI)
    lower.rotation.x = Math.PI
    k.box(0, -.34, 0, .43, .23, .55, c.greenDark, shaft)
    const cap = k.group(0, 0, 0, shaft)
    for (const edge of [-.15, .15]) openCollar(edge, 0, 0, .376, .097, c.greenLight, cap, Math.PI)
    k.box(0, .423, 0, .52, .09, .38, c.greenLight, cap)
    for (const z of [-.23, .23]) bolt(k, 0, .484, z, cap)
    const ringA = openCollar(-.31, 0, 0, .202, .058, c.brass, shaft)
    const ringB = openCollar(.31, 0, 0, .202, .058, c.brass, shaft)
    const pointer = k.sphere(0, 0, .379, .061, c.red, shaft)
    return { shaft, cap, stem, ringA, ringB, pointer }
  }
  const left = collar(fixedX, bedY(22))
  const right = collar(endX, bedY(15))
  const shaft = axisMesh(k, .145, c.brass)
  const referenceY = bedY(22)
  for (let i = 0; i < 19; i++) k.box(-3.2 + i * .258, referenceY, .55, .15, .018, .017, c.greenLight)
  const last = k.sphere(endX, bedY(15), .56, .047, c.red)
  const heightKnob = k.group(1.71, .73, 1.22)
  k.rod([0, 0, -.65], [0, 0, .33], .078, c.brass, heightKnob)
  k.rod([-.24, 0, .32], [.24, 0, .32], .049, c.copper, heightKnob)
  for (const x of [-.26, .26]) k.sphere(x, 0, .32, .084, c.walnut, heightKnob)
  const gauge = dial(k, 3.49, 2.52, -.32, 'mm')
  mount(k, 3.50, -.32, 1.12, 1.18)
  k.box(3.49, 1.21, -.34, .21, 1.40, .18, c.steel)
  k.label('SOL · 22 mm', -2.56, .73, 1.68, 1.88)
  k.label('SAĞ YATAK', 1.63, .71, 1.68, 1.83)
  heightKnob.userData.step = 2
  return position => {
    const [fixed, height] = alignmentHeights(position)
    const leftY = bedY(fixed), rightY = bedY(height)
    const rise = (rightY - leftY) / (endX - fixedX)
    left.shaft.position.y = leftY
    right.shaft.position.y = rightY
    const posts = [[left, leftY], [right, rightY]] as const
    for (const [side, y] of posts) {
      const length = y - .79
      side.stem.position.y = .56 + length / 2
      side.stem.scale.y = length
    }
    stretch(shaft, [fixedX - .67, leftY - .67 * rise, 0], [endX + .77, rightY + .77 * rise, 0])
    const apart = read([0, 0, 0, 0, 0, 1], position)
    right.cap.position.y = apart * .78
    right.ringA.position.x = -.31 - apart * .41
    right.ringB.position.x = .31 + apart * .54
    right.cap.userData.step = Math.min(5, Math.round(position) + 1)
    right.shaft.userData.step = Math.min(5, Math.round(position) + 1)
    last.visible = position >= 1.55
    heightKnob.rotation.z = (height - 15) * .42
    heightKnob.userData.step = Math.min(5, Math.round(position) + 1)
    gauge(height - fixed)
  }
}

const moduleRadius = .088
function gear(k: Kit, x: number, teeth: number, color: string) {
  const pitch = teeth * moduleRadius
  const tooth = [[-.5, -.145], [-.31, -.145], [-.20, 0], [-.14, .113], [.14, .113], [.20, 0], [.31, -.145]]
  const outline = new Shape()
  let first = true
  for (let i = 0; i < teeth; i++) for (const [fraction, height] of tooth) {
    const angle = turn * (i + fraction) / teeth
    const xx = Math.cos(angle) * (pitch + height)
    const yy = Math.sin(angle) * (pitch + height)
    if (first) {
      outline.moveTo(xx, yy)
      first = false
    } else outline.lineTo(xx, yy)
  }
  outline.closePath()
  const hub = k.group(x, 1.17, 0)
  const rotor = new Mesh(new ExtrudeGeometry(outline, { depth: .32, bevelEnabled: true, bevelSize: .008, bevelThickness: .02, bevelSegments: 1 }), metal(color))
  rotor.rotation.x = -Math.PI / 2
  rotor.castShadow = rotor.receiveShadow = true
  hub.add(rotor)
  k.cylinder(0, .354, 0, pitch * .31, pitch * .34, .15, c.charcoal, hub, 35)
  k.cylinder(0, .439, 0, pitch * .18, pitch * .19, .09, c.brass, hub, 20)
  k.box(pitch * .72, .348, 0, pitch * .51, .046, .126, c.bright, hub)
  for (let i = 0; i < 6; i++) bolt(k, pitch * .54 * Math.cos(i * turn / 6), .333, pitch * .54 * Math.sin(i * turn / 6), hub)
  return hub
}

const gears: Exhibit = k => {
  table(k, c.walnut)
  mount(k, -.47, 0, 7.11, 4.17)
  const leftX = -2.48
  const rightX = leftX + (12 + 24) * moduleRadius
  for (const x of [leftX, rightX]) {
    k.cylinder(x, .70, 0, .38, .53, .26, c.greenDark, undefined, 20)
    k.cylinder(x, .94, 0, .22, .26, .27, c.steel, undefined, 20)
    for (const z of [-.34, .34]) bolt(k, x, .78, z)
  }
  const left = gear(k, leftX, 12, c.brass)
  const right = gear(k, rightX, 24, c.greenLight)
  k.rod([0, .503, 0], [.55, .503, 0], .075, c.steel, left)
  k.cylinder(.55, .632, 0, .107, .142, .27, c.walnut, left, 14)
  k.rod([leftX + 12 * moduleRadius, .087, 2.22], [leftX + 12 * moduleRadius, 1.03, 1.66], .04, c.copper)
  const labels = [k.label('12 DİŞ', leftX, .75, 1.89, 1.56), k.label('24 DİŞ', rightX, .74, 2.24, 1.53)]
  labels[0].userData.step = 1
  return position => {
    const turns = read([0, 1, 2, 4, 6], position)
    left.rotation.y = turns * turn
    right.rotation.y = Math.PI - Math.PI / 24 - turns * turn / 2
    left.userData.step = Math.min(4, Math.round(position) + 1)
  }
}

const maintenance: Exhibit = k => {
  table(k)
  mount(k, -2, -.14, 3.86, 2.09)
  rail(k, -2, -.77, 3.66)
  rail(k, -2, .48, 3.68)
  for (const x of [-3.45, -.57]) k.box(x, .976, -.14, .44, .69, .91, c.greenDark)
  const lifted = k.group(-.57, 1.32, -.14)
  openCollar(0, 0, 0, .237, .078, c.greenLight, lifted)
  openCollar(-3.45, 1.32, -.14, .237, .078, c.greenLight, k.root)
  const shim = k.box(-.57, 1.251, -.14, .55, .055, .93, c.bright)
  const shaft = axisMesh(k, .105, c.brass)
  const rotor = k.group(-2.43, 1.32, -.14)
  const disk = k.cylinder(0, 0, 0, .41, .41, .235, c.copper, rotor, 26)
  disk.rotation.z = Math.PI / 2
  k.box(.132, .25, 0, .043, .23, .11, c.bright, rotor)
  openCollar(-2.43, 1.32, -.14, .577, .11, c.steel, k.root, Math.PI)
  k.box(-2.43, 1.91, -.14, .37, .08, .32, c.green, k.root)
  bolt(k, -2.43, 1.961, -.14)
  const chart = k.group(2.34, 1.99, -.33)
  k.box(0, 0, 0, 2.72, 2.03, .14, c.oak, chart)
  k.box(0, .011, .086, 2.50, 1.85, .051, c.cream, chart)
  k.box(-1.31, -.98, -.06, .16, .89, .16, c.charcoal, chart)
  k.box(1.31, -.98, -.06, .16, .89, .16, c.charcoal, chart)
  k.label('10 sn', .68, -.68, .133, .80, chart)
  k.label('ÖNCE', -.57, .77, .132, 1.05, chart)
  k.label('SONRA', .55, .77, .132, 1.03, chart)
  for (let count = 0; count <= 5; count++) k.box(0, -.59 + count * .238, .115, 1.96, .015, .009, c.wood, chart)
  k.box(-.98, 0, .128, .016, 1.19, .012, c.charcoal, chart)
  const initial = axisMesh(k, .031, c.green, chart)
  const repeated = axisMesh(k, .035, c.red, chart)
  const start: Point = [-.98, -.59, .153]
  const tick = (time: number, count: number): Point => [-.98 + time * .196, -.59 + count * .238, .153]
  const control = k.group(-.54, .83, 1.09)
  k.cylinder(0, 0, 0, .178, .151, .232, c.brass, control, 12)
  bolt(k, 0, .116, 0, control)
  control.userData.step = 2
  chart.userData.step = 3
  return position => {
    const raised = read([0, 0, .28, .28], position)
    const before = read([0, 10, 10, 10], position)
    const after = read([0, 0, 0, 10], position)
    lifted.position.y = 1.32 + raised
    lifted.userData.step = 2
    shim.scale.y = raised
    shim.position.y = 1.251 + raised / 2
    shim.visible = raised > .001
    stretch(shaft, [-3.77, 1.32, -.14], [-.29, 1.32 + raised, -.14])
    rotor.position.y = 1.32 + raised * .38
    rotor.rotation.x = (before * .4 + after * .5) * turn
    stretch(initial, start, tick(before, before * .4))
    stretch(repeated, start, tick(after, after * .5))
    control.rotation.y = raised * 5
  }
}

export const mechanicalExhibits: Record<string, Exhibit> = {
  'ortak-olcu/malzeme': straightedge,
  'ortak-olcu/cetvel': rulers,
  'ortak-olcu/gonye': square,
  'ortak-olcu/mastarla-kopyala': fit,
  'cark-makine/kaldirac': lever,
  'cark-makine/mil-yatak': alignment,
  'cark-makine/disli-orani': gears,
  'cark-makine/bakim': maintenance,
}

// Parts shared with the "Kendin dene" bench scenes in src/benches/.
export { c as colors, table, mount, rail, bolt, dial, ruler, gear, moduleRadius, openCollar, axisMesh, stretch }
