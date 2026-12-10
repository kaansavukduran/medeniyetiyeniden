import type { Point, Rig } from './geometry.ts'

function mount(rig: Rig, x: number, y: number, width: number, depth: number, z = 0) {
  rig.box(x, y, z, width, depth, 3, 'iron')
  for (const a of [x + 3, x + width - 3]) {
    for (const b of [y + 3, y + depth - 3]) rig.screw(a, b, z + 3)
  }
}

function rail(rig: Rig, x: number, y: number, length: number, z = 0) {
  rig.box(x, y - 4, z, length, 8, 3, 'iron')
  rig.box(x + 2, y - 2, z + 3, length - 4, 4, 2, 'steel')
  for (const a of [x + 4, x + length * .25, x + length * .5, x + length * .75, x + length - 4]) {
    rig.screw(a, y, z + 5)
  }
}

function collar(rig: Rig, x: number, y: number, z: number, outer: number, depth: number, material: 'iron' | 'brass') {
  const inner = 4.5
  const onRing = (radius: number, angle: number): Point => [x, y + radius * Math.cos(angle), z + radius * Math.sin(angle)]
  for (let i = 0; i < 12; i++) {
    const from = i * Math.PI / 6
    const to = (i + 1) * Math.PI / 6
    rig.solid([onRing(outer, from), onRing(outer, to), onRing(inner, to), onRing(inner, from)], [depth, 0, 0], material)
  }
}

function bearing(rig: Rig, x: number, y: number, center: number) {
  mount(rig, x - 10, y - 13, 20, 26)
  rig.box(x - 6, y - 6, 3, 12, 12, center - 12, 'iron')
  collar(rig, x - 8, y, center, 9, 16, 'iron')
  collar(rig, x - 9, y, center, 6.5, 1, 'brass')
  collar(rig, x + 8, y, center, 6.5, 1, 'brass')
}

function topTicks(rig: Rig, x: number, y: number, z: number, pitch: number, count: number, majorEvery = 5) {
  for (let i = 0; i <= count; i++) {
    const at = x + i * pitch
    const major = i % majorEvery === 0
    rig.line([[at, y, z], [at, y - (major ? 5 : 2), z]], 'dark', 1, major ? 1 : .65)
  }
}

function straightedge(rig: Rig, [bend, turned]: number[]) {
  rig.base('wood')
  mount(rig, -101, -29, 202, 75)
  rig.box(-94, -23, 3, 188, 63, 2, 'paper')
  rail(rig, -95, -36, 190)
  rail(rig, -95, 47, 190)

  const trace = (side: number, offset = 0): Point[] => Array.from({ length: 13 }, (_, i) => {
    const t = i / 12
    return [-80 + t * 160, offset + side * bend * 2 * 4 * t * (1 - t), 5.1]
  })
  rig.line(trace(1), 'iron', 1, 1.1)
  if (turned) rig.line(trace(-1), 'accent', 1, 1.4)

  const edge = trace(turned ? 1 : -1, -25).map(([x, y]): Point => [x, y, 7])
  const back = [...edge].reverse().map(([x, y, z]): Point => [x, y - 8, z])
  rig.solid([...edge, ...back], [0, 0, 4], 'wood')
  for (const x of [-80, 80]) {
    rig.box(x - 5, -20, 5, 10, 28, 2, 'brass')
    rig.disc(x, 0, 7, 1.7, 1.8, 'iron')
    rig.screw(x, -17, 7)
  }
  if (turned && bend) {
    rig.box(-4, -2 * bend, 5.2, 8, 4 * bend, 1.4, 'brass', 2)
    rig.rod([0, 2 * bend, 6.6], [16, 25, 8], 1.25, 'steel', 2)
  }
  rig.box(53, 28, 5.2, 35, 7, 2, 'iron')
  topTicks(rig, 56, 35, 7.2, 4.5, 6)
}

function ruler(rig: Rig, [offset, interval]: number[]) {
  rig.base('wood')
  mount(rig, -106, -44, 212, 88)
  for (const y of [-34, 35]) rail(rig, -103, y, 206, 3)
  for (const x of [-101, 91]) {
    rig.box(x, -37, 6, 9, 11, 7, 'iron')
    rig.box(x, 28, 6, 9, 11, 7, 'iron')
    rig.screw(x + 4, -31, 13)
    rig.screw(x + 4, 34, 13)
  }

  const origin = -72
  const moving = origin + offset * 2.4
  const length = interval * 12
  rig.box(origin - 6, -26, 5, 134, 18, 4, 'steel')
  rig.box(moving - 5, 8, 5, length + 10, 18, 4, 'brass')
  topTicks(rig, origin, -8, 9, 6, 20, 4)
  topTicks(rig, moving, 26, 9, interval * .6, 20, 4)
  for (const x of [origin, origin + 120]) {
    rig.box(x - .7, -8, 3.1, 1.4, 16, .9, 'steel')
    rig.box(x - 1, -25, 9, 2, 4, .6, 'accent')
  }
  for (const x of [moving, moving + length]) rig.box(x - 1.2, 8, 9, 2.4, 5, .7, 'accent')
  rig.box(moving + length / 2 - 10, 27, 4, 20, 10, 5, 'iron')
  rig.disc(moving + length / 2, 33, 9, 4.3, 5, 'brass')
  rig.screw(moving + length / 2, 33, 14)
}

function area(rig: Rig, [length, width]: number[]) {
  rig.base('wood')
  mount(rig, -93, -51, 182, 102)
  const x = -65
  const y = -42
  const side = 10.5
  const span = side * 8
  rig.box(x - 2, y - 2, 3, span + 4, span + 4, 2, 'paper')

  for (let col = 0; col < 8; col++) {
    for (let row = 0; row < 8; row++) {
      const covered = col < length && row < width
      rig.box(x + side * col + .4, y + side * row + .4, 5, side - .8, side - .8, covered ? 1.3 : .45,
        covered ? 'green' : 'paper')
    }
  }
  rig.box(x - 11, y - 9, 4, span + 16, 8, 3, 'brass')
  rig.box(x - 11, y - 1, 4, 10, span + 7, 3, 'brass')
  rig.screw(x - 6, y - 5, 7)
  rig.screw(x - 6, y + span - 1, 7)
  rig.screw(x + span, y - 5, 7)
  topTicks(rig, x, y - 1, 7, side, 8)
  for (let i = 0; i <= 8; i++) {
    rig.line([[x - 1, y + side * i, 7.2], [x - 5, y + side * i, 7.2]], 'dark', 1, .8)
  }
  rig.box(x + side * length - .75, y, 6.3, 1.5, side * width, 1, 'accent')
  rig.box(x, y + side * width - .75, 6.3, side * length, 1.5, 1, 'accent')
  rig.box(42, -37, 3, 32, 67, 2, 'wood')
  rig.box(49, -30, 5, 18, 50, 1.2, 'paper')
  rig.rod([56, -24, 7], [56, 12, 7], 1.4, 'brass')
}

function fit(rig: Rig, [first, second]: number[]) {
  rig.base('iron')
  rail(rig, -107, -49, 202)
  rail(rig, -107, 49, 202)
  const scale = 1.37
  const gap = 22 * scale
  for (const [centre, width] of [[-25, first], [25, second]]) {
    mount(rig, -18, centre - 22, 98, 44)
    for (const side of [centre - gap / 2 - 6, centre + gap / 2]) {
      rig.box(-10, side, 3, 80, 6, 15, 'steel')
      rig.box(-8, side + 1, 18, 76, 4, 2, 'iron')
      for (const x of [1, 22, 45, 62]) rig.screw(x, side + 3, 20)
    }
    rig.box(61, centre - gap / 2, 3, 8, gap, 12, 'iron')
    rig.box(-99, centre - gap / 2, 3, 160, gap, 4, 'wood')
    const end = width > 22 ? -10 : 51
    const size = width * scale
    rig.box(end - 68, centre - size / 2, 7, 68, size, 7, centre < 0 ? 'wood' : 'green')
    rig.box(end - 66, centre - size / 2 + 1.6, 12, 64, size - 3.2, 2, 'paper')
    rig.box(end - 69, centre - 8, 14, 10, 16, 3, 'iron')
    rig.disc(end - 64, centre, 17, 5, 5, 'brass')
    rig.screw(end - 64, centre, 22)
  }
}

function lever(rig: Rig, [load, left, right, force]: number[]) {
  rig.base('wood')
  mount(rig, -25, -26, 50, 51)
  for (const y of [-20, 10]) {
    rig.solid([[-23, y, 3], [23, y, 3], [0, y, 42]], [0, 9, 0], 'iron')
  }
  const pivot = 42
  const angle = Math.tanh((load * left - force * right) / 30) * .24
  const zcos = Math.cos(angle)
  const zsin = Math.sin(angle)
  const onBeam = (x: number, y: number, z: number): Point => [x * zcos - z * zsin, y, pivot + x * zsin + z * zcos]
  const bar = (x: number, y: number, z: number, length: number, depth: number, height: number, material: 'wood' | 'brass' | 'iron') =>
    rig.solid([onBeam(x, y, z), onBeam(x + length, y, z), onBeam(x + length, y, z + height), onBeam(x, y, z + height)], [0, depth, 0], material)
  rig.disc(0, -23, pivot, 8, 47, 'steel', 'y')
  for (const y of [-25, 24]) rig.disc(0, y, pivot, 4, 2, 'brass', 'y')
  bar(-98, -9, -2, 196, 18, 7, 'wood')
  bar(-98, 7, 5, 196, 4, 2, 'brass')
  for (let i = -9; i <= 9; i++) {
    rig.line([onBeam(i * 10, 11, 7.1), onBeam(i * 10, i % 5 ? 9 : 7.2, 7.1)], 'dark', 1, i % 5 ? .65 : 1)
  }

  const [loadX, , loadZ] = onBeam(-left * 10, 0, 8)
  const [effortX, , effortZ] = onBeam(right * 10, 0, 8)
  for (const anchor of [-left * 10, right * 10]) {
    bar(anchor - 8, -11, 4.5, 16, 22, 3.5, 'iron')
    for (const delta of [-5, 5]) {
      const [sx, sy, sz] = onBeam(anchor + delta, 8, 8)
      rig.screw(sx, sy, sz)
    }
  }
  rig.disc(loadX, -1, loadZ, 10, 3, 'steel')
  let height = loadZ + 3
  for (let i = 0; i < Math.ceil(load / 3); i++) {
    const weightHeight = Math.min(3, load - i * 3) * 1.75
    rig.disc(loadX, -1, height, 8, weightHeight, 'brass')
    height += weightHeight
  }
  rig.disc(loadX, -1, height, 3.4, 3, 'iron')

  rig.box(effortX - 7, -8, effortZ, 14, 16, 39, 'iron')
  rig.box(effortX - 4, 8, effortZ + 4, 8, 1.8, 32, 'paper')
  for (let i = 0; i <= 12; i++) {
    const y = effortZ + 4 + i * 2.5
    rig.line([[effortX - 3, 9.8, y], [effortX - (i % 3 ? 1.25 : -.2), 9.8, y]], 'dark', 1, .65)
  }
  rig.box(effortX, 9.6, effortZ + 4 + force * 2.5, 5, 1.4, 1.2, 'accent', 2)
  rig.disc(effortX, 0, effortZ + 39, 4, 4, 'brass')
}

const gearPitch = 1.52
const turn = Math.PI * 2

function gear(rig: Rig, x: number, z: number, teeth: number, phase: number, driving: boolean) {
  const pitch = teeth * gearPitch
  const root = pitch - 2.5
  const profile = [[-.5, root], [-.29, root], [-.18, pitch], [-.12, pitch + 1.75],
    [.12, pitch + 1.75], [.18, pitch], [.29, root]]
  const outline: Point[] = []
  for (let i = 0; i < teeth; i++) {
    for (const [step, radius] of profile) {
      const angle = phase + (i + step) * turn / teeth
      outline.push([x + radius * Math.cos(angle), radius * Math.sin(angle), z])
    }
  }
  rig.solid(outline, [0, 0, 5], driving ? 'brass' : 'steel')
  rig.disc(x, 0, z + 5, Math.max(4.5, root * .43), 2.2, 'iron')
  rig.disc(x, 0, z + 7.2, Math.max(3.4, root * .25), 3.3, 'brass')
  for (const offset of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    rig.screw(x + Math.cos(phase + offset) * root * .35, Math.sin(phase + offset) * root * .35, z + 7.2)
  }
  rig.rod([x + Math.cos(phase) * root * .47, Math.sin(phase) * root * .47, z + 5.4],
    [x + Math.cos(phase) * root * .87, Math.sin(phase) * root * .87, z + 5.4], 1.25, 'accent')
}

function gears(rig: Rig, [input, output, turns]: number[]) {
  rig.base('iron')
  mount(rig, -102, -51, 204, 102)
  for (const y of [-43, 43]) rail(rig, -102, y, 204, 3)
  const inX = -output * gearPitch
  const outX = input * gearPitch
  for (const x of [inX, outX]) {
    mount(rig, x - 11, -12, 22, 24, 3)
    rig.disc(x, 0, 6, 8, 5, 'iron')
    rig.disc(x, 0, 11, 5, 8, 'steel')
    rig.disc(x, 0, 19, 4, 4, 'brass')
  }
  const inPhase = turns * turn
  const outPhase = Math.PI - Math.PI / output - turns * input / output * turn
  gear(rig, inX, 23, input, inPhase, true)
  gear(rig, outX, 23, output, outPhase, false)
  const handle = Math.max(6, input * gearPitch * .41)
  const tipX = inX + Math.cos(inPhase + Math.PI / 2) * handle
  const tipY = Math.sin(inPhase + Math.PI / 2) * handle
  rig.rod([inX, 0, 34], [tipX, tipY, 34], 2.1, 'iron')
  rig.disc(tipX, tipY, 34, 3, 8, 'wood')
}

function maintenance(rig: Rig, [separated, adjusted, oil]: number[]) {
  rig.base('iron')
  for (const y of [-35, 34]) rail(rig, -104, y, 208)
  bearing(rig, -56, 0, 35)
  const rise = adjusted ? 8 : 0
  bearing(rig, 51, 0, 35 + rise)
  const axis = (x: number) => 35 + (x + 56) * rise / 107
  rig.rod([-83, 0, axis(-83)], [80, 0, axis(80)], 3.6, 'steel')
  rig.rod([-10, 0, axis(-10)], [-3, 0, axis(-3)], 24, 'wood')
  rig.rod([-11, 0, axis(-11)], [-10, 0, axis(-10)], 11, 'iron')
  rig.rod([-3, 0, axis(-3)], [-2, 0, axis(-2)], 11, 'brass')
  const coverZ = axis(-10) + 24
  for (const x of [-26, 9]) {
    mount(rig, x - 4, -27, 8, 10)
    rig.box(x - 2, -25, 3, 4, 4, coverZ - 3, 'iron')
    rig.disc(x, -23, coverZ, 3, 2, 'brass')
  }
  if (separated) {
    rig.solid([[-29, -25, coverZ], [11, -25, coverZ], [11, -29, coverZ + 24], [-29, -29, coverZ + 24]],
      [0, 2, 0], 'brass')
  } else {
    rig.box(-29, -25, coverZ, 40, 50, 3, 'brass')
    rig.box(-28, 23, coverZ - 2, 38, 2, 5, 'iron')
  }
  for (const x of [-74, 72]) rig.disc(x, 0, axis(x), 6, 2, 'brass', 'x')
  rig.disc(71, 0, axis(71), 10, 4, 'wood', 'x')
  // The narrow sight cup stands on the bearing whose oil state it shows.
  rig.disc(-56, 0, axis(-56) + 9, 3.3, 3, 'brass')
  rig.disc(-56, 0, axis(-56) + 12, 2.25, 7, oil ? 'accent' : 'dark')
  rig.disc(-56, 0, axis(-56) + 19, 3, 2, 'steel')
  if (oil) rig.disc(-46.8, 0, axis(-46.8), 4, 3, 'accent', 'x')
  rig.box(-39, 39, 3, 78, 9, 2, 'paper')
  topTicks(rig, -35, 48, 5, 6, 11)
}

function jig(rig: Rig, [flipped, gap, turned]: number[]) {
  rig.base('wood')
  mount(rig, -84, -45, 168, 90)
  const x0 = -56
  const scale = 2.5
  for (const [index, y] of [-23, 24].entries()) {
    const isFlipped = index === 1 && !!flipped
    const isTurned = index === 1 && !!turned
    const clearance = index ? gap * scale : 0
    const guide = isFlipped ? x0 + 40 * scale - clearance : x0 + clearance
    rail(rig, -76, y - 17, 152, 3)
    rig.box(x0 - 4, y - 12, 3, 108, 4, 9, 'steel')
    for (const x of [-55, -16, 24, 48]) rig.screw(x, y - 10, 12)
    rig.box(x0, y - 3, 3, 40 * scale, 20, 3, 'paper')
    rig.box(x0 + 2, y + 15, 6, 40 * scale - 4, 2, .8, 'wood')
    // Both ends are marked on the specimen while the guide moves relative to it.
    rig.box(guide - 3, y - 11, 11, 6, 31, 7, 'iron')
    rig.screw(guide, y - 6, 18)
    rig.screw(guide, y + 14, 18)
    const mark = guide + (isFlipped ? -12 : 12) * scale
    rig.disc(mark, y + 5, 6, 5, 2.5, 'brass')
    rig.disc(mark, y + 5, 8.5, 2.5, .5, 'dark')
    rig.box(x0 + (isTurned ? 91 : 4), y - 2, 6, 5, 3, 1, 'accent')
    rig.box(x0 + (isTurned ? 4 : 91), y - 2, 6, 5, 3, 1, 'steel')
  }
  rig.ruler(-59, 47, 3, 110)
}

function fixture(rig: Rig, [stage, clamp, passes]: number[]) {
  rig.base('iron')
  for (const y of [-14, 15, 38]) rail(rig, -106, y, 210)
  const height = 34
  const radius = (22 - (stage !== 0 && clamp ? passes : 0)) / 2
  const shift = clamp ? 0 : 5
  bearing(rig, -68, -12, height)
  bearing(rig, 68, -12, height)
  rig.disc(-80, -12, height, 3.6, 22, 'brass', 'x')
  rig.disc(56, -12, height, 3.6, 24, 'steel', 'x')
  rig.disc(-57 + shift, -12, height, radius, 113, 'steel', 'x')
  rig.disc(-60, -12, height, 15, 12, 'iron', 'x')
  rig.disc(54, -12, height, 14, 8, 'brass', 'x')
  for (const y of [-17, -7]) {
    rig.box(-54, y - 2, height - 15 - (clamp ? 0 : 3), 7, 4, 8, clamp ? 'brass' : 'iron')
    rig.box(-54, y - 2, height + 8 + (clamp ? 0 : 3), 7, 4, 8, clamp ? 'brass' : 'iron')
  }

  const x = stage === 0 ? -36 : stage === 1 ? -27 + passes * 13 : 34
  mount(rig, x - 12, 13, 24, 32, 5)
  rig.box(x - 7, 18, 8, 14, 16, height - 8, 'iron')
  rig.box(x - 6, 14, height, 12, 23, 6, 'steel')
  rig.disc(x, 22, height + 6, 5, 5, 'brass')
  rig.screw(x, 22, height + 11)
  if (stage === 1) {
    rig.solid([[x - 4, 14, height + 1], [x + 5, 14, height + 1], [x, -.5, height + 1]], [0, 0, 3], 'accent')
  }
  if (stage === 2) {
    const reach = clamp ? -12 : -1
    rig.box(x - 2.5, reach, height + radius, 5, 23 - reach, 3, 'brass')
    rig.box(x - 2.5, reach, height - radius - 3, 5, 23 - reach, 3, 'brass')
    rig.box(x - 2.5, 21, height - radius, 5, 4, radius * 2, 'steel')
  }
  rig.ruler(-87, 46, 3, 174)
}

function flow(rig: Rig, [litres, seconds]: number[]) {
  rig.base('iron')
  mount(rig, -91, -19, 58, 53)
  const source = 46
  const nozzle = 42
  for (const x of [-87, -40]) {
    for (const y of [-15, 27]) {
      rig.box(x, y, 3, 4, 4, source - 11, 'iron')
      rig.disc(x + 2, y + 2, source - 8, 2.7, 1.5, 'brass')
    }
  }
  rig.box(-91, -19, source - 9, 58, 53, 5, 'steel')
  rig.box(-88, -16, source - 4, 54, 47, 4, 'iron')
  for (const y of [-16, 28]) rig.box(-88, y, source, 54, 3, 21, 'steel')
  for (const x of [-88, -37]) rig.box(x, -13, source, 3, 41, 21, 'steel')
  rig.box(-85, -13, source, 48, 41, 15, 'water')
  for (const y of [-16, 28]) {
    rig.box(-88, y - 1, source + 21, 54, 5, 1.6, 'brass')
    for (const x of [-83, -70, -54, -39]) rig.screw(x, y + 1, source + 22.6)
  }
  rig.rod([-34, -8, source + 8], [-13, -8, source + 8], 3.8, 'copper')
  rig.rod([-13, -8, source + 8], [-13, -8, nozzle], 3.8, 'copper')
  rig.disc(-13, -8, source + 8, 3.8, 2, 'brass')
  rig.disc(-13, -8, nozzle, 5.5, 2, 'iron')

  mount(rig, -31, -38, 57, 47)
  rig.box(-29, -36, 3, 53, 43, 4, 'iron')
  rig.box(-29, -36, 7, 53, 3, 29, 'steel')
  rig.box(-29, -33, 7, 3, 37, 29, 'steel')
  // The two open cutaway faces expose the graduated vessel's changing volume.
  rig.box(21, -33, 7, 3, 37, 2, 'glass')
  rig.box(-29, 4, 7, 53, 3, 2, 'glass')
  rig.box(21, -33, 9, 3, 3, 27, 'iron')
  if (litres) {
    rig.box(-26, -33, 7, 47, 37, litres * 1.35, 'water')
    rig.rod([-13, -8, 7 + litres * 1.35], [-13, -8, nozzle], 1.2 + Math.min(1.7, litres / seconds), 'water')
  }
  for (const x of [-29, 22]) {
    rig.box(x, 5.5, 7, 2, 3, 29, 'iron')
    rig.screw(x + 1, 7, 36)
  }
  rig.box(-29, 4, 35, 53, 4, 1.5, 'brass')
  rig.box(12, 4, 7, 6, 3, 28, 'paper')
  for (let i = 0; i <= 10; i++) {
    const tick = 7 + i * 2.7
    rig.line([[17, 7.1, tick], [17 - (i % 5 ? 2 : 5), 7.1, tick]], 'dark', 1, .65)
  }

  mount(rig, 28, -37, 29, 19)
  rig.box(38, -30, 3, 8, 5, source + 3, 'brass')
  for (let z = 8; z <= source; z += 4) {
    rig.line([[38, -24.9, z], [38 + (z % 20 === 8 ? 6.2 : 3.3), -24.9, z]], 'dark', undefined, .7)
  }
  for (const z of [7, source + 7]) rig.rod([34, -26, z], [49, -26, z], 1.8, 'accent')

  mount(rig, 37, 10, 65, 37)
  rig.disc(70, 26, 3, 19, 5, 'iron')
  rig.disc(70, 26, 8, 16, 2, 'paper')
  for (let i = 0; i < 12; i++) {
    const radians = i / 12 * turn
    rig.line([[70 + 11 * Math.cos(radians), 26 + 11 * Math.sin(radians), 10],
      [70 + 14 * Math.cos(radians), 26 + 14 * Math.sin(radians), 10]], 'iron', undefined, .8)
  }
  const phase = seconds / 60 * turn - Math.PI / 2
  rig.rod([70, 26, 10.6], [70 + 11 * Math.cos(phase), 26 + 11 * Math.sin(phase), 10.6], .9, 'accent')
  rig.disc(70, 26, 10.6, 2.1, 1, 'brass')
  rig.rod([70, 6, 5.5], [70, 11, 5.5], 2, 'steel')
}

function valve(rig: Rig, x: number, y: number, level: number, open: number) {
  rig.disc(x - 10, y, level, 6.5, 3, 'iron', 'x')
  rig.disc(x - 7, y, level, 6, 14, 'brass', 'x')
  rig.disc(x + 7, y, level, 6.5, 3, 'iron', 'x')
  rig.disc(x, y, level + 5, 4, 8, 'iron')
  rig.disc(x, y, level + 13, 3.8, 3, 'brass')
  if (open) rig.rod([x - 11, y, level + 17], [x + 12, y, level + 17], 2.3, 'accent')
  else rig.rod([x, y - 11, level + 17], [x, y + 12, level + 17], 2.3, 'steel')
}

function shutoff(rig: Rig, [main, upper, lower]: number[]) {
  rig.base('iron')
  mount(rig, -107, -22, 38, 44)
  rig.box(-102, -17, 3, 28, 34, 35, 'steel')
  rig.box(-104, -19, 38, 32, 38, 3, 'iron')
  rig.disc(-87, 0, 41, 6, 3, 'brass')
  rig.screw(-87, 0, 44)
  const level = 21
  rig.rod([-72, 0, level], [-68, 0, level], 4, 'copper')
  valve(rig, -58, 0, level, main)
  rig.rod([-48, 0, level], [-46, 0, level], 4, main ? 'water' : 'steel')
  rig.disc(-72, 0, level, 6, 3, 'iron', 'x')
  rig.rod([-46, -32, level], [-46, 32, level], 4, main ? 'water' : 'steel')
  rig.disc(-46, 0, level - 4, 4.8, 8, 'brass')

  for (const [open, y] of [[upper, -31], [lower, 31]]) {
    const flowing = main && open
    for (const x of [-40, 39]) {
      mount(rig, x - 5, y - 6, 10, 12)
      rig.box(x - 2, y - 4, 3, 4, 8, level - 7, 'iron')
      rig.disc(x - 1, y, level, 5, 2, 'brass', 'x')
    }
    rig.rod([-46, y, level], [-8, y, level], 3.8, main ? 'water' : 'steel')
    valve(rig, 2, y, level, open)
    rig.rod([12, y, level], [58, y, level], 3.8, flowing ? 'water' : 'steel')
    rig.rod([58, y, level], [58, y, 12], 3.8, 'copper')
    rig.disc(58, y, 12, 5, 2, 'brass')
    mount(rig, 48, y - 14, 48, 28)
    rig.box(51, y - 12, 3, 43, 24, 2, 'steel')
    for (const t of [-12, 10]) rig.box(51, y + t, 5, 43, 2, 7, 'steel')
    for (const x of [51, 92]) rig.box(x, y - 10, 5, 2, 20, 7, 'steel')
    if (flowing) {
      rig.box(53, y - 10, 5, 39, 20, 3, 'water')
      rig.rod([58, y, 8], [58, y, 12], 1.4, 'water')
    }
  }
}

export const mechanicalScenes = { straightedge, ruler, area, fit, lever, gears, maintenance, jig, fixture, flow, shutoff }
