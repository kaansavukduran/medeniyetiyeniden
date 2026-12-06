import type { Point, Rig } from './geometry.ts'

function instrument(rig: Rig, x: number, y: number, w: number, d: number, h: number) {
  rig.box(x, y, 0, w, d, 4, 'iron')
  rig.box(x + 2, y + 2, 4, w - 4, d - 4, h, 'steel')
  rig.box(x + 3, y + 3, h + 4, w - 6, d - 6, 2, 'iron')
  for (const sx of [x + 5, x + w - 5]) {
    for (const sy of [y + 5, y + d - 5]) rig.screw(sx, sy, h + 6)
  }
  for (let slot = 0; slot < 5; slot++) {
    rig.box(x + w - 1.8, y + 5 + slot * ((d - 10) / 5), 9, .4, 2.5, Math.min(7, h / 2), 'dark')
  }
}

function dial(rig: Rig, x: number, y: number, z: number, r: number, advance: number, reference?: number) {
  rig.disc(x, y, z, r + 2, 3, 'iron', 'y')
  rig.disc(x, y + 3, z, r + .5, 1.2, 'brass', 'y')
  rig.disc(x, y + 4.2, z, r - 1, .7, 'paper', 'y')
  const onFace = (radius: number, angle: number): Point => [x + Math.sin(angle) * radius, y + 5, z + Math.cos(angle) * radius]
  const sweep = Math.PI * .7
  for (let i = 0; i <= 10; i++) {
    const t = -sweep + i * (2 * sweep / 10)
    rig.line([onFace(r - (i % 5 ? 3.5 : 5), t), onFace(r - 1.4, t)], 'iron', 1, .65)
  }
  if (reference !== undefined) rig.line([onFace(0, 0), onFace(r - 6, -sweep + 2 * sweep * reference)], 'steel', 1, .85)
  rig.line([onFace(0, 0), onFace(r - 4, -sweep + 2 * sweep * advance)], 'accent', 1, 1.35)
  rig.disc(x, y + 5, z, 1.7, .8, 'iron', 'y', 1)
}

// The display digits are drawn in the plane of the instrument's front window.
const glyphs: Record<string, number[]> = {
  '0': [0, 1, 2, 3, 4, 5], '1': [1, 2], '2': [0, 1, 6, 4, 3],
  '3': [0, 1, 2, 3, 6], '4': [5, 6, 1, 2], '5': [0, 5, 6, 2, 3],
  '6': [0, 5, 4, 3, 2, 6], '7': [0, 1, 2], '8': [0, 1, 2, 3, 4, 5, 6],
  '9': [0, 1, 2, 3, 5, 6], '−': [6],
}
const segments = [
  [1, 12, 5, 12], [6, 7, 6, 11], [6, 1, 6, 5], [1, 0, 5, 0],
  [0, 1, 0, 5], [0, 7, 0, 11], [1, 6, 5, 6],
]

function display(rig: Rig, x: number, y: number, z: number, w: number, value: number, scale = 1) {
  rig.box(x, y, z, w, 2, 12 * scale + 8, 'iron')
  rig.box(x + 1.4, y + 2, z + 1.2, w - 2.8, .45, 12 * scale + 5.6, 'dark')
  const str = String(value).replace('-', '−').replace('.', ',')
  const width = [...str].reduce((sum, char) => sum + (char === ',' ? 3 : 9), -3)
  let offset = x + (w - width * scale) / 2
  for (const char of str) {
    if (char === ',') {
      rig.disc(offset, y + 2.5, z + 4, .75 * scale, .25, 'accent', 'y', 1)
      offset += 3 * scale
      continue
    }
    for (const idx of glyphs[char] ?? []) {
      const [x1, z1, x2, z2] = segments[idx]
      rig.line([[offset + x1 * scale, y + 2.5, z + 4 + z1 * scale],
        [offset + x2 * scale, y + 2.5, z + 4 + z2 * scale]], 'accent', 1, 1.1 * scale)
    }
    offset += 9 * scale
  }
}

function specimenBottle(rig: Rig, x: number, y: number, z: number, wrap: boolean) {
  rig.disc(x, y, z, 20, 2, 'iron')
  rig.disc(x, y, z + 2, 18, 33, 'glass')
  rig.disc(x, y, z + 35, 18.6, 2, 'steel')
  rig.disc(x, y, z + 37, 16.8, 1, 'water')
  rig.disc(x, y, z + 38, 4, 1.7, 'brass')
  rig.rod([x, y, z + 22], [x, y, z + 68], 1.5, 'steel')
  if (wrap) {
    rig.disc(x, y, z + 5, 19, 24, 'wood')
    for (const height of [8, 13, 18, 23, 28]) rig.disc(x, y, z + height, 19.3, .65, 'brass')
  } else {
    rig.disc(x, y, z + 5, 18.2, .8, 'steel')
    rig.disc(x, y, z + 24, 18.2, .8, 'steel')
  }
  rig.box(x - 4, y - 2, z + 62, 8, 4, 6, 'iron')
}

function carrier(rig: Rig, x: number, y: number, z: number, w: number) {
  rig.box(x, y, z, w, 34, 4, 'wood')
  rig.box(x, y, z + 4, w, 3, 26, 'wood')
  rig.box(x, y, z + 4, 3, 32, 13, 'brass')
  rig.box(x + w - 3, y, z + 4, 3, 32, 13, 'brass')
  rig.box(x, y + 30, z + 4, w, 3, 8, 'wood')
  for (let i = 1; i <= 2; i++) rig.box(x + i * w / 3 - 1.5, y + 3, z + 4, 3, 28, 12, 'wood')
}

function messageCard(rig: Rig, x: number, y: number, z: number, id: number, material: 'paper' | 'accent') {
  rig.box(x, y, z, 22, 2, 43, material)
  rig.box(x + 1, y + 2, z + 33, 20, .35, 7, 'wood')
  for (let i = 0; i < 3; i++) rig.box(x + 3, y + 2, z + 19 - 4 * i, 16 - i * 2, .35, .5, 'iron')
  for (let i = 0; i < id; i++) rig.disc(x + 6 + i * 5, y + 2.4, z + 36.5, .9, .3, 'paper', 'y')
}

function lamp(rig: Rig, x: number, y: number, lit: number) {
  rig.box(x - 10, y - 7, 0, 20, 14, 6, 'iron')
  rig.disc(x, y, 6, 4, 20, 'steel')
  rig.disc(x, y, 26, 8, 7, 'brass')
  rig.disc(x, y, 33, 6, 7, lit ? 'accent' : 'glass')
  rig.disc(x, y, 40, 9, 2, 'steel')
}

function supplyBranch(rig: Rig, x: number, y: number, active: number) {
  rig.box(x - 10, y - 6, 0, 20, 13, 4, 'iron')
  for (const sx of [x - 5, x + 5]) rig.disc(sx, y, 4, 2.5, 2, 'brass')
  rig.rod([x - 5, y, 6], [x + 5, y, active ? 6 : 12], 1, active ? 'copper' : 'iron')
}

export const scienceScenes = {
  generator(rig: Rig, [speed, load, cable]: number[], state: { angle: number }) {
    rig.base('iron')
    for (const x of [-92, -43]) {
      rig.box(x, -29, 0, 18, 44, 8, 'iron')
      rig.box(x + 3, -20, 8, 12, 24, 34, 'steel')
      for (const y of [-25, 12]) rig.screw(x + 9, y, 8)
    }
    const shaft: Point = [-102, -8, 47]
    rig.rod(shaft, [23, -8, 47], 3.4, 'steel')
    rig.disc(-90, -8, 47, 27, 5, 'iron', 'x')
    rig.disc(-85, -8, 47, 23, 48, 'steel', 'x')
    for (let n = 0; n < 15; n++) rig.disc(-82 + n * 3, -8, 47, 24, 1.8, 'copper', 'x')
    rig.disc(-39, -8, 47, 27, 6, 'iron', 'x')
    rig.disc(-33, -8, 47, 10, 5, 'brass', 'x')
    for (let n = 0; n < 8; n++) {
      const t = n * Math.PI / 4
      rig.disc(-32.8, -8 + 21 * Math.sin(t), 47 + 21 * Math.cos(t), 1.7, 1.2, 'steel', 'x')
    }
    rig.disc(12, -8, 47, 8, 5, 'iron', 'x')
    const pose = state.angle || Math.PI * speed / 55
    const y = -8 + Math.sin(pose) * 21
    const z = 47 + Math.cos(pose) * 21
    rig.rod([17, -8, 47], [17, y, z], 2.4, 'steel')
    rig.rod([17, y, z], [31, y, z], 3, 'wood')
    for (const x of [19, 28, 31]) rig.disc(x, y, z, 3.5, 1, 'iron', 'x')
    instrument(rig, 45, -12, 56, 29, 69)
    const level = speed * (load ? .7 : 1) * (cable ? .85 : 1)
    dial(rig, 73, 15.3, 46, 22, level / 100, .4)
    for (const [coilY, meterY] of [[-15, -6], [-8, 2]]) {
      const rise = cable ? 84 : 80
      const bend = cable ? 39 : 36
      const material = cable ? 'steel' : 'copper'
      rig.disc(-61, coilY, 70, 1.8, 4, 'brass')
      rig.disc(43, meterY, 15, 2, 4, 'brass', 'x')
      rig.rod([-61, coilY, 74], [-61, coilY, rise], .9, material)
      rig.rod([-61, coilY, rise], [bend, coilY, rise], .9, material)
      rig.rod([bend, coilY, rise], [bend, coilY, 15], .9, material)
      rig.rod([bend, coilY, 15], [43, meterY, 15], .9, material)
    }
    rig.box(-24, 19, 0, 47, 21, 4, 'iron')
    rig.box(-20, 21, 4, 39, 17, load ? 11 : 6, load ? 'copper' : 'steel')
    for (let i = 0; i < 8; i++) rig.box(-16 + i * 4, 23, load ? 15 : 10, 1.1, 13, 1.5, 'iron')
    for (const y of [24, 34]) {
      rig.disc(19, y, 7, 1.8, 4, 'brass', 'x')
      rig.disc(45, y, 7, 1.8, 5, 'brass', 'x')
      rig.rod([23, y, 7], [45, y, 7], .9, 'copper')
    }
    rig.box(45, 17, 0, 14, 23, 11, 'iron')
    rig.rod([52, 38, 7], [52, 19, 10], 1.1, 'copper')
    rig.rod([52, 19, 10], [52, 15, 14], 1.1, 'copper')
  },

  energy(rig: Rig, [power, hours]: number[]) {
    rig.base('wood')
    const parameters = [[-101, power / 50], [-39, hours / 10]] as const
    for (const [x, fraction] of parameters) {
      instrument(rig, x, -28, 50, 36, 61)
      dial(rig, x + 25, 6, 42, 17, fraction)
      rig.disc(x + 25, 7, 14, 6, 5, 'brass', 'y')
      rig.rod([x + 25, 12, 14], [x + 25 + Math.sin(fraction * 4) * 4, 12, 14 + Math.cos(fraction * 4) * 4], .7, 'iron')
      rig.disc(x + 25, 19, 2, 2.4, 2, 'copper')
      rig.rod([x + 25, 12, 6], [x + 25, 19, 4], .9, 'copper')
    }
    instrument(rig, 23, -22, 76, 44, 56)
    const amount = Math.round(power * hours * 10) / 10
    display(rig, 28, 20, 35, 66, amount, 1.1)
    for (const sx of [39, 83]) {
      rig.disc(sx, 22, 20, 3.3, 1.6, 'brass', 'y')
      rig.disc(sx, 23.6, 20, 1.15, .55, 'copper', 'y')
    }
    const a: Point = [-76, 19, 4]
    const b: Point = [-14, 19, 4]
    rig.rod(a, [-76, 35, 4], .9, 'copper')
    rig.rod([-76, 35, 4], [39, 35, 4], .9, 'copper')
    rig.rod([39, 35, 4], [39, 24, 20], .9, 'copper')
    rig.rod(b, [-14, 27, 4], .9, 'copper')
    rig.rod([-14, 27, 4], [83, 27, 4], .9, 'copper')
    rig.rod([83, 27, 4], [83, 24, 20], .9, 'copper')
  },

  message(rig: Rig, [missing, readback, resend]: number[]) {
    rig.base('wood')
    carrier(rig, -101, -30, 9, 85)
    carrier(rig, 13, -30, 9, 85)
    for (const x of [-103, -29, 11, 85]) {
      rig.box(x, -27, 0, 14, 29, 9, 'iron')
      rig.screw(x + 7, -25, 9)
      rig.screw(x + 7, -1, 9)
    }
    for (let index = 0; index < 3; index++) {
      messageCard(rig, -96 + index * 27, -17, 14, index + 1, 'paper')
      const filled = index !== missing || resend === index + 1 || resend === 4
      if (readback && filled) {
        messageCard(rig, 18 + index * 27, -17, 14, index + 1, index === missing ? 'accent' : 'paper')
      } else {
        rig.box(18 + index * 27, -16, 13, 22, 3, 1, readback ? 'accent' : 'wood')
      }
    }
    if (!readback) {
      rig.box(17, -21, 15, 76, 7, 39, 'wood')
      rig.box(21, -13.8, 40, 68, .75, 10, 'iron')
      rig.disc(55, -13, 45, 2.5, .8, 'brass', 'y')
    }
    rig.box(-38, 17, 0, 76, 25, 3, 'iron')
    rig.box(-36, 19, 3, 72, 21, 1, 'paper')
    for (const y of [23, 28, 33]) rig.line([[-33, y, 4.1], [33, y, 4.1]], 'wood', 1, .35)
    for (let index = 0; index < 3; index++) {
      if (resend !== index + 1 && resend !== 4) continue
      const x = -33 + index * 23
      rig.box(x, 20, 4, 21, 18, .6, 'accent')
      for (let mark = 0; mark <= index; mark++) rig.disc(x + 5 + mark * 5, 34, 4.6, 1.15, .35, 'paper')
    }
  },

  budget(rig: Rig, values: number[]) {
    rig.base('iron')
    const remaining = 25 - values[0] * 5 - values[1] * 5 - values[2] * 4
    instrument(rig, -103, -27, 69, 44, 49)
    display(rig, -96, 15, 26, 54, remaining)
    for (const x of [-90, -48]) {
      rig.disc(x, 19, 5, 3, 2, 'brass')
      rig.disc(x, 19, 7, 1.3, 1, 'copper')
    }
    instrument(rig, -19, -34, 39, 25, 34)
    rig.box(-13, -11, 14, 27, 2, 13, values[0] ? 'green' : 'dark')
    for (let grille = 0; grille < 5; grille++) rig.box(-13 + grille * 5, -8.8, 14, 1.1, .5, 9, 'iron')
    rig.rod([-8, -23, 40], [-8, -23, 65], 1.1, 'steel')
    rig.disc(-8, -23, 65, 1.8, 2, 'brass')
    lamp(rig, 49, -21, values[1])
    lamp(rig, 86, -21, values[2])
    rig.rod([-48, 19, 7], [-48, 36, 7], 1, 'copper')
    rig.rod([-48, 36, 7], [88, 36, 7], 1, 'copper')
    for (const [i, x] of [1, 49, 86].entries()) {
      supplyBranch(rig, x, 18, values[i])
      rig.box(x - 13, 23, 0, 22, 8, 6, 'iron')
      display(rig, x - 11, 29, 6, 18, values[i], .7)
      const face = i === 0 ? -10 : -14
      const returnHeight = i === 0 ? 8 : 4
      rig.disc(x + 4, face, 2, 1.15, 3, 'brass', 'y')
      rig.disc(x - 4, face, returnHeight, 1.15, 3, 'brass', 'y')
      rig.rod([x - 5, 18, 6], [x - 5, 36, 7], .8, 'copper')
      rig.rod([x + 5, 18, 6], [x + 5, 6, 4], .8, 'copper')
      rig.rod([x + 5, 6, 4], [x + 4, face + 3, 2], .8, 'copper')
      rig.rod([x - 2, 44, 10], [x - 2, 5, 10], .8, 'steel')
      rig.rod([x - 2, 5, 10], [x - 4, face + 3, returnHeight], .8, 'steel')
    }
    rig.rod([-90, 19, 8], [-90, 44, 8], 1, 'steel')
    rig.rod([-90, 44, 8], [84, 44, 10], 1, 'steel')
  },

  experiment(rig: Rig, [wrap, hotter, shorter]: number[]) {
    rig.base('wood')
    for (const [i, x] of [-61, 50].entries()) {
      rig.box(x - 27, -26, 0, 54, 52, 3, 'iron')
      for (const sx of [x - 24, x + 24]) for (const y of [-23, 23]) rig.screw(sx, y, 3)
      specimenBottle(rig, x, 4, 3, i === 1 && wrap === 1)
      instrument(rig, x - 38, -46, 76, 19, 42)
      display(rig, x - 34, -28.5, 25, 32, 40 + i * hotter * 10, .8)
      display(rig, x + 2, -28.5, 25, 32, 30 + i * (wrap * 5 + hotter * 6 + shorter * 4), .8)
      rig.disc(x - 18, -26, 20, 1.2, .9, 'brass', 'y')
      rig.disc(x + 18, -26, 20, 1.2, .9, 'copper', 'y')
      rig.disc(x, 4, 70, 1.8, 2, 'brass')
      rig.rod([x, 4, 72], [x + 3, 0, 77], .9, 'copper')
      rig.rod([x + 3, 0, 77], [x + 3, -32, 77], .9, 'copper')
      rig.rod([x + 3, -32, 77], [x + 3, -32, 48], .9, 'copper')
      rig.disc(x + 3, -32, 48, 1.6, 1.3, 'brass')
      rig.box(x + 25, 11, 0, 18, 12, 22, 'iron')
      dial(rig, x + 34, 22, 20, 8, i === 1 && shorter ? .38 : .72)
    }
  },

  lensQuality(rig: Rig, [scratch, focus, record]: number[]) {
    rig.base('iron')
    for (const y of [-24, 24]) rig.rod([-106, y, 7], [105, y, 7], 1.7, 'steel')
    for (const x of [-105, 105]) for (const y of [-24, 24]) {
      rig.box(x - 4, y - 5, 0, 8, 10, 8, 'iron')
      rig.screw(x, y, 8)
    }
    rig.ruler(-102, 36, 1.5, 196, 'x')
    const screen = focus ? -82 : -53
    for (const x of [screen - 2, 14, 87]) {
      rig.box(x - 7, -29, 3, 16, 58, 7, 'iron')
      for (const y of [-22, 22]) rig.screw(x + 3, y, 10)
      rig.box(x - 3, -9, 10, 7, 18, 16, 'steel')
    }
    rig.box(screen - 4, -29, 26, 5, 58, 55, 'wood')
    rig.box(screen + 1, -25, 30, .6, 50, 47, 'paper')
    rig.box(84, -20, 28, 7, 40, 43, 'iron')
    rig.box(83.5, -17, 31, .5, 34, 37, 'paper')
    for (let i = -2; i <= 2; i++) {
      rig.box(83.1, i * 5 - .5, 38, .4, 1, 23, 'wood')
      const width = focus ? 1 : 3
      rig.box(screen + 1.6, i * (focus ? 5 : 7) - width / 2, 38, .45, width, 22, focus ? 'iron' : 'wood', 1)
    }
    rig.box(12, -8, 22, 7, 16, 14, 'iron')
    rig.disc(11, 0, 52, 23, 4.5, 'iron', 'x')
    rig.disc(15.5, 0, 52, 21, 1, 'brass', 'x')
    rig.disc(16.5, 0, 52, 18.5, 1.7, 'glass', 'x')
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) rig.disc(16, 21 * Math.sin(angle), 52 + 21 * Math.cos(angle), .8, .7, 'steel', 'x')
    for (let i = -1; i <= 1; i++) {
      const intercept = 52 + i * 12
      const hit = focus ? 52 : 52 + i * 6
      rig.line([[83, 0, 52], [18.2, i * 2, intercept]], 'brass', 1, .6)
      rig.line([[10.9, i * 2, intercept], [screen + 2.15, 0, hit]], 'brass', 1, .6)
    }
    if (scratch) {
      rig.line([[18.3, -8, 59], [18.3, -3, 53], [18.3, 4, 49], [18.3, 8, 42]], 'iron', 1, .85)
      rig.line([[10.9, -3, 53], [screen + 2.2, 20, 66]], 'brass', 1, .55)
      rig.line([[10.9, 4, 49], [screen + 2.2, -19, 35]], 'brass', 1, .55)
      rig.line([[screen + 2.2, -11, 57], [screen + 2.2, -5, 53], [screen + 2.2, 3, 51], [screen + 2.2, 12, 46]], 'brass', 1, 1.9)
    }
    rig.box(-41, 44, 0, 80, 10, 1.3, 'wood')
    rig.box(-39, 45, 1.3, 75, 8, .6, 'paper')
    rig.box(-39, 45, 2, 3, 8, .8, 'brass')
    for (let i = 0; i < 3; i++) rig.line([[-31, 47 + i * 2, 2], [27, 47 + i * 2, 2]], 'wood', 1, .32)
    if (record === 1) rig.line([[-16, 47, 2.2], [1, 51, 2.2], [17, 47, 2.2]], 'accent', 1, 1.2)
    if (record === 2) rig.line([[-16, 50, 2.2], [-5, 47, 2.2], [4, 51, 2.2], [17, 48, 2.2]], 'copper', 1, 1.2)
  },

  temperature(rig: Rig, [start, end]: number[]) {
    rig.base('iron')
    rig.box(-100, -33, 0, 76, 65, 7, 'iron')
    rig.box(-100, -33, 7, 8, 65, 73, 'steel')
    rig.box(-31, -33, 7, 7, 65, 73, 'steel')
    rig.box(-92, -33, 7, 61, 7, 73, 'steel')
    rig.box(-100, -33, 80, 76, 65, 8, 'iron')
    rig.box(-92, -26, 8, 61, 55, 3, 'paper')
    for (const z of [19, 43]) {
      for (const x of [-89, -34]) rig.box(x, -24, z - 2, 2, 48, 4, 'iron')
      rig.box(-89, -24, z + 2, 57, 48, 2, 'steel')
      rig.box(-83, -10, z + 4, 21, 25, 11, 'paper')
      rig.box(-81, -11, z + 8, 15, 1, 5, 'wood')
      rig.box(-56, -15, z + 4, 20, 19, 11, 'wood')
      rig.box(-54, 4, z + 8, 15, .7, 5, 'paper')
    }
    for (const z of [14, 67]) {
      rig.disc(-97, 34, z, 2.4, 6, 'brass')
      rig.screw(-97, 34, z + 6)
    }
    rig.box(-28, 22, 46, 3, 7, 3, 'dark')
    rig.rod([-25, 27, 47], [3, 27, 47], .9, 'copper')
    rig.rod([3, 27, 47], [3, 27, 7], .9, 'copper')
    rig.rod([3, 27, 7], [15, 27, 7], .9, 'copper')
    instrument(rig, 11, -11, 90, 35, 58)
    rig.disc(15, 23, 7, 1.7, 4, 'brass', 'y')
    display(rig, 16, 22, 35, 34, start)
    display(rig, 59, 22, 35, 35, end)
    for (const x of [33, 76]) rig.disc(x, 24.2, 25, 2.2, 1.1, 'brass', 'y')
    const delta = end - start
    const center = 57
    rig.box(24, 22, 12, 66, 2, 6, 'dark')
    rig.box(center - .4, 24, 12, .8, .7, 6, 'paper')
    const size = Math.abs(delta) * 32 / 25
    if (delta) rig.box(delta < 0 ? center - size : center, 24.1, 13, size, .6, 4, 'copper')
  },
}
