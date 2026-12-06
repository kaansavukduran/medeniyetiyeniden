import { run } from '../labs.ts'
import type { Point, Rig } from './geometry.ts'

type DigitalState = { branch: number; angle: number; memory: number }

function rail(rig: Rig, x: number, y: number, length: number) {
  for (const end of [x, x + length - 7]) {
    rig.box(end, y - 2, 0, 7, 11, 5, 'iron')
    rig.screw(end + 3.5, y + 3, 5.2)
  }
  rig.box(x, y, 5, length, 7, 4, 'steel')
  rig.line([[x, y + 3.5, 9.2], [x + length, y + 3.5, 9.2]], 'iron')
}

function socket(rig: Rig, x: number, y: number, z = 0) {
  rig.box(x - 10, y - 9, z, 20, 18, 3, 'iron')
  rig.disc(x, y, z + 3, 6, 3, 'steel')
  rig.screw(x - 7, y - 6, z + 3.2)
  rig.screw(x + 7, y + 6, z + 3.2)
}

function lamp(rig: Rig, x: number, y: number, on: boolean, z = 0) {
  socket(rig, x, y, z)
  rig.disc(x, y, z + 6, 4.5, 3.5, 'brass')
  rig.disc(x, y, z + 9.5, 4, 2, on ? 'accent' : 'dark')
  rig.disc(x, y, z + 11.5, 3.1, 1, on ? 'accent' : 'glass')
}

function rocker(rig: Rig, x: number, y: number, on: boolean, z: number) {
  rig.box(x - 11, y - 11, z, 22, 22, 3, 'iron')
  rig.box(x - 8, y - 8, z + 3, 16, 16, 3, 'paper')
  rig.screw(x - 8.5, y - 8.5, z + 3.2)
  rig.screw(x + 8.5, y + 8.5, z + 3.2)
  rig.disc(x, y, z + 6, 4, 3, 'steel')
  rig.rod([x, y, z + 9], [x, y + (on ? 5 : -5), z + 20], 1.7, 'steel')
  rig.disc(x, y + (on ? 5 : -5), z + 20, 2.8, 3, on ? 'green' : 'dark')
}

function knifeSwitch(rig: Rig, x: number, y: number, closed: boolean) {
  rig.box(x - 18, y - 10, 0, 36, 20, 5, 'paper')
  for (const terminal of [x - 12, x + 12]) {
    rig.disc(terminal, y, 5, 4.7, 2, 'brass')
    rig.disc(terminal, y, 7, 3.2, 5, 'copper')
    rig.screw(terminal, y, 12.1)
  }
  rig.rod([x - 12, y, 12.5], [x + (closed ? 12 : 3), y, closed ? 12.5 : 28], 1.3, 'brass')
  rig.rod([x - 2, y, closed ? 12.5 : 22.8], [x + (closed ? 4 : 3), y, closed ? 12.5 : 28], 2.6, 'dark')
}

function meterBank(rig: Rig, x: number, y: number, values: number[], z: number) {
  rig.box(x, y, z, 44, 25, 7, 'iron')
  rig.box(x + 2, y + 2, z + 7, 40, 21, 1, 'green')
  for (let i = 0; i < values.length; i++) {
    const pin = x + 7 + i * 8
    rig.disc(pin, y + 12, z + 8, 2.4, 1, 'copper')
    rig.disc(pin, y + 12, z + 9, 1.4, 1.5, values[i] ? 'accent' : 'dark')
    rig.line([[pin, y + 7, z + 8.1], [pin, y + 5, z + 8.1]], 'brass')
  }
  rig.screw(x + 3, y + 4, z + 8.2)
  rig.screw(x + 41, y + 21, z + 8.2)
}

function display(rig: Rig, x: number, y: number, z: number, width: number, height: number, text: string) {
  rig.box(x, y, z, width, 4, height, 'dark')
  rig.box(x + 4, y + 4, z + 4, width - 8, 1, height - 8, 'green')
  rig.label(text, [x + width / 2, y + 5.2, z + height / 2], 'paper', 1)
}

function console(rig: Rig, x: number, width: number, text: string, active = true) {
  rig.box(x, -32, 0, width, 28, 10, 'iron')
  rig.box(x + 8, -28, 10, width - 16, 17, 12, 'steel')
  rig.box(x + 3, -37, 22, width - 6, 26, 41, 'paper')
  rig.box(x + 3, -11, 22, width - 6, 2, 41, 'iron')
  display(rig, x + 8, -9, 28, width - 16, 28, text)
  for (const corner of [x + 7, x + width - 7]) rig.screw(corner, -11.2, 62.8)
  for (let i = 0; i < 6; i++) rig.box(x + 6 + i * 3, -29, 63, 1, 10, .5, 'dark')
  rig.box(x + width - 15, -9, 24, 5, 2, 2, active ? 'accent' : 'dark')
  rig.box(x + 5, 2, 0, width - 10, 26, 4, 'iron')
  rig.box(x + 7, 4, 4, width - 14, 22, 1, 'steel')
  for (let row = 0; row < 3; row++) {
    for (let key = 0; key < 7; key++) {
      const pitch = (width - 20) / 7
      rig.box(x + 10 + key * pitch, 7 + 6 * row, 5, pitch - 1.4, 4, 1.6,
        row === 2 && key === 6 ? 'green' : 'paper')
    }
  }
}

function cardDock(rig: Rig, x: number, y: number, inserted: boolean, selected = false) {
  rig.box(x - 19, y - 11, 0, 38, 22, 2, 'iron')
  rig.box(x - 17, y - 9, 2, 34, 18, 1, 'dark')
  for (const side of [-1, 1]) {
    rig.box(x - 18, y + side * 7 - 1, 3, 36, 2, 3, 'steel')
    rig.screw(x - 15, y + side * 7, 6.1)
    rig.screw(x + 15, y + side * 7, 6.1)
  }
  if (inserted) {
    rig.box(x - 13, y - 5, 3, 26, 10, 2, selected ? 'accent' : 'wood')
    rig.box(x - 6, y - 3, 5, 13, 6, .6, 'paper')
    for (let i = -3; i <= 3; i += 2) rig.box(x + 9, y + i, 5, 3, .9, .4, 'copper')
    rig.rod([x - 16, y - 2, 4.6], [x - 16, y + 2, 4.6], 1.2, 'iron')
  }
}

export const digitalScenes = {
  bits(rig: Rig, values: number[]) {
    rig.base('iron')
    rig.box(-105, -31, 0, 210, 73, 4, 'green')
    rig.box(-102, 5, 4, 204, 13, 2, 'brass')
    for (let i = 0; i < 4; i++) {
      const x = -76 + i * 50
      const on = values[i] === 1
      rocker(rig, x, 29, on, 4)
      lamp(rig, x, -20, on, 4)
      rig.rod([x, 18, 7.4], [x, -13, 7.4], 1.2, on ? 'copper' : 'iron')
      rig.label(String(2 ** (3 - i)), [x, 12, 6.2], 'dark', 1)
      rig.screw(x - 13, 9, 6.2)
      rig.screw(x + 13, 9, 6.2)
    }
  },

  logic(rig: Rig, [first, second, ...table]: number[]) {
    rig.base('iron')
    rig.box(-106, -30, 0, 212, 78, 2, 'paper')
    rig.box(-100, -9, 2, 30, 24, 19, 'green')
    rig.box(-97, -6, 21, 24, 18, 2, 'iron')
    rig.disc(-89, 5, 23, 2.6, 2, 'copper')
    rig.disc(-89, -17, 2, 3, 3, 'iron')
    rig.rod([-89, 5, 25], [-73, 5, 25], 1.2, 'copper')
    rig.rod([-73, 5, 25], [-73, 5, 12], 1.2, 'copper')
    knifeSwitch(rig, -34, 5, first === 1)
    knifeSwitch(rig, 24, 5, second === 1)
    rig.rod([-73, 5, 12], [-46, 5, 12], 1.2, 'copper')
    rig.rod([-22, 5, 12], [12, 5, 12], 1.2, first ? 'copper' : 'iron')
    rig.rod([36, 5, 12], [78, 5, 12], 1.2, first && second ? 'copper' : 'iron')
    lamp(rig, 82, 5, !!(first && second), 2)
    rig.rod([82, 0, 5], [82, -17, 5], 1.1, 'iron')
    rig.rod([82, -17, 5], [-89, -17, 5], 1.1, 'iron')
    for (const x of [-62, -5, 50, 67]) {
      rig.box(x - 2, 2, 2, 4, 6, 8.8, 'steel')
      rig.box(x - 2, -20, 2, 4, 6, 2, 'brass')
    }
    for (let row = 0; row < 4; row++) {
      const x = -101 + row * 51
      const selected = row === first * 2 + second
      rig.box(x, 23, 2, 47, 20, 4, selected ? 'brass' : 'steel')
      rig.box(x + 3, 26, 6, 41, 14, 1, 'dark')
      rig.disc(x + 36, 32, 7, 2.8, 1.6, table[row] ? 'accent' : 'iron')
      rig.label(String(row >> 1) + String(row & 1), [x + 13, 33, 7.1], 'paper', 1)
      rig.screw(x + 4, 24, 6.1)
      rig.screw(x + 43, 42, 6.1)
    }
  },

  memory(rig: Rig, [first, second, write, stored]: number[], state: DigitalState) {
    const bit = stored ?? state.memory
    rig.base('iron')
    rig.box(-110, -36, 0, 220, 72, 2, 'green')
    rocker(rig, -87, -19, first === 1, 2)
    rocker(rig, -87, 13, second === 1, 2)
    meterBank(rig, -53, -12, [first, second, first ^ second, first & second], 2)
    rocker(rig, 12, 22, write === 1, 2)
    meterBank(rig, 53, -13, [bit], 2)
    lamp(rig, 8, -24, !!(first ^ second), 2)
    lamp(rig, 40, -24, !!(first & second), 2)
    lamp(rig, 78, 22, bit === 1, 2)
    for (const [n, y] of [-19, 13].entries()) {
      const path: Point[] = [[-76, y, 3.5], [-66, y, 3.5], [-66, n ? 5 : -5, 3.5], [-53, n ? 5 : -5, 3.5]]
      rig.line(path, (n ? second : first) ? 'copper' : 'iron', 0, 1.2)
    }
    rig.line([[-9, -8, 3], [8, -8, 3], [8, -14, 3]], 'brass')
    rig.line([[-9, -12, 3], [-2, -12, 3], [-2, -36, 3], [40, -36, 3], [40, -32, 3]], 'copper')
    rig.line([[23, 22, 3], [44, 22, 3], [44, 3, 3], [53, 3, 3]], write ? 'copper' : 'iron')
    rig.line([[78, 13, 3], [78, 12, 3]], bit ? 'copper' : 'iron')
  },

  program(rig: Rig, [first, second, third, step]: number[]) {
    const slots = [first, second, third]
    const { trace, halt } = run(slots)
    const at = Math.min(step, trace.length - 1)
    const stopped = halt > 0 && step >= halt
    rig.base('iron')
    console(rig, 11, 95, (stopped ? 'DUR · ' : '') + trace[at], !stopped)
    rail(rig, -108, -33, 100)
    rail(rig, -108, -5, 100)
    for (let slot = 0; slot < 4; slot++) {
      const x = -104 + slot * 23
      const instruction = slots[slot - 1]
      const label = slot === 0 ? '0' : instruction === 3 ? 'DUR' : '+' + (instruction + 2)
      rig.box(x, -33, 9, 20, 35, 4, 'iron')
      rig.box(x + 2, -25, 13, 16, 20, 2, slot === at ? 'accent' : 'paper')
      rig.label(label, [x + 10, -17, 15.2], 'dark', 1)
      for (let hole = 0; hole <= slot; hole++) rig.disc(x + 6 + hole * 2, -8, 15, .7, .2, 'dark')
    }
    const x = -101 + at * 23
    rig.box(x, -34, 13, 13, 5, 4, 'steel')
    rig.rod([x + 6, -31, 17], [x + 6, -24, 17], 1.2, 'brass')
    rig.rod([x + 6, -24, 17], [x + 6, -24, 15], 1.1, 'brass')
    rig.box(-108, 12, 0, 100, 9, 7, 'iron')
    for (const x of [-94, -71, -48, -25]) rig.screw(x, 16, 7.1)
  },

  archive(rig: Rig, [copy, open]: number[]) {
    const mark = ['·', 'A', 'B', 'C'][copy]
    const copyReading = copy && open ? ['·', 'A · V2', 'B · HATA', 'C · V3'][copy] : mark
    rig.base('iron')
    console(rig, -106, 91, 'V3')
    console(rig, 15, 91, copyReading, !!copy && (!open || copy !== 2))
    rig.box(-100, 31, 0, 84, 19, 3, 'iron')
    for (const [i, x] of [-87, -58, -29].entries()) {
      rig.box(x - 11, 35, 3, 22, 12, 2, 'dark')
      rig.box(x - 9, 36, 5, 18, 9, 2, copy === i + 1 ? 'accent' : 'wood')
      rig.label('ABC'[i], [x, 40, 7.2], 'dark', 1)
      rig.screw(x - 9, 33, 3.2)
      rig.screw(x + 9, 48, 3.2)
    }
    cardDock(rig, 60, 42, copy !== 0, open === 1 && copy === 3)
    if (copy) rig.label(mark, [58, 42, 5.7], 'dark', 1)
    rig.rod([-16, 42, 5], [40.5, 42, 5], 1.3, copy ? 'copper' : 'iron')
    for (const x of [-8, 9, 27]) rig.box(x - 2, 39, 0, 4, 6, 3.8, 'steel')
  },

  wafer(rig: Rig, [stage, back, report]: number[]) {
    const station = back ? back - 1 : stage
    rig.base('iron')
    rail(rig, -110, -19, 220)
    rail(rig, -110, 19, 220)
    for (const [i, x] of [-81, -27, 27, 81].entries()) {
      rig.box(x - 19, -20, 9, 38, 45, 4, 'steel')
      rig.box(x - 15, -16, 13, 30, 32, 3, i === station ? 'brass' : 'iron')
      for (const offset of [-15, 15]) rig.screw(x + offset, 21, 13.2)
      rig.box(x - 5, -30, 0, 10, 10, 42, 'iron')
      rig.box(x - 8, -29, 42, 16, 29, 6, 'steel')
      rig.disc(x, -3, 34, 4, 8, i === station ? 'brass' : 'steel')
      rig.disc(x, -3, 30, 2.3, 4, 'copper')
    }
    const x = -81 + station * 54
    rig.disc(x, 3, 16, 12.7, 1.5, 'steel')
    rig.disc(x, 3, 17.5, 10, stage ? 1 : 6, stage === 0 ? 'earth' : 'paper')
    if (stage > 1) {
      for (let row = -1; row <= 1; row++) {
        for (let column = -1; column <= 1; column++) rig.box(x + column * 5 - 1.4, 1 + row * 5, 18.5, 2.8, 3, .4,
          stage === 3 && row === 0 && column === 0 ? 'accent' : 'copper')
      }
    }
    if (stage === 3) {
      rig.box(70, 26, 0, 32, 16, 3, 'iron')
      rig.box(73, 28, 3, 26, 12, 1, 'paper')
      rig.box(77, 31, 4, 4, 6, 2, 'steel')
      rig.box(91, 31, 4, 4, 6, report ? 5 : 2, report ? 'brass' : 'steel')
    }
  },

  layers(rig: Rig, [across, along, base]: number[]) {
    const reference = base * 2
    rig.base('iron')
    rig.box(-67, -47, 0, 134, 94, 4, 'steel')
    rig.box(reference - 45, -29, 4, 90, 58, 3, 'green')
    const dx = across * 2
    const dy = along * 1.3
    for (const x of [-61, 61]) {
      for (const y of [-42, 42]) {
        rig.disc(x, y, 4, 3.6, 5, 'iron')
        rig.disc(x, y, 9, 2.4, 32, 'steel')
        rig.disc(x, y, 41, 3.1, 3, 'brass')
      }
      rig.rod([x, -42, 38], [x, 42, 38], 1.9, 'steel')
      for (const y of [-28 + dy, 28 + dy]) {
        rig.box(x - 3, y - 3.5, 34, 6, 7, 4, 'iron')
        rig.screw(x, y, 38.2)
      }
    }
    for (const y of [-28 + dy, 28 + dy]) rig.rod([-58, y, 34], [58, y, 34], 1.4, 'steel')
    for (const side of [-1, 1]) {
      rig.box(-43 + dx, side * 28 + dy - 2, 34, 86, 4, 4, 'brass')
      rig.box(side * 41 + dx - 2, -27 + dy, 34, 4, 54, 4, 'brass')
      rig.rod([-41 + dx, side * 21 + dy, 35.5], [41 + dx, side * 21 + dy, 35.5], 1, 'steel')
      for (const x of [-24, 24]) {
        rig.disc(x + reference, side * 16, 7, 3.1, 1.2, 'copper')
        rig.rod([x + dx, side * 21 + dy, 35.5], [x + dx, side * 16 + dy, 35.5], 1, 'steel')
        rig.disc(x + dx, side * 16 + dy, 34, 2.8, 2, across === base && along === 0 ? 'accent' : 'brass')
        rig.disc(x + dx, side * 16 + dy, 36, 1.1, .25, 'dark')
      }
    }
    rig.ruler(-54, 42, 1, 108)
  },

  source(rig: Rig, [record, dated, fresh]: number[]) {
    const tags = ['Dün', 'Sabah', 'Tahmin', 'Ö.S.']
    const noRecord = record === 3 && !fresh
    rig.base('wood')
    rig.box(-110, -32, 0, 76, 51, 8, 'iron')
    rig.box(-108, -30, 8, 72, 48, 80, 'wood')
    rig.box(-108, 16, 10, 72, 3, 75, 'dark')
    for (const i of [0, 1, 2, 3]) {
      const open = i === record
      const present = i < 3 || !!fresh
      const y = open ? 37 : 20
      const z = 12 + 18 * i
      rig.box(-102, y - 30, z, 60, 30, 9, present ? 'paper' : 'iron')
      rig.box(-105, y, z, 66, 3, 13, 'wood')
      rig.box(-83, y + 3, z + 3, 23, 1, 7, 'brass')
      rig.rod([-91, y + 4, z + 5], [-84, y + 4, z + 5], 1.5, 'iron')
      if (i === 2 || (dated && present)) rig.label(tags[i], [-71, y + 4.3, z + 7], 'dark', 1)
      if (open && present) {
        rig.box(-97, y - 17, z + 9, 48, 15, 1, i === 2 ? 'steel' : 'paper')
        for (const dy of [-6, -9, -12]) rig.line([[-94, y + dy, z + 10.1], [-54, y + dy, z + 10.1]], 'brass')
      }
    }
    console(rig, 14, 93, noRecord ? '·' : ['40', '26', '~30', '21'][record], !noRecord)
  },

  handover(rig: Rig, [first, second, third, present]: number[]) {
    rig.base('iron')
    rail(rig, -110, -12, 163)
    rail(rig, -110, 25, 163)
    const sequence = [first, second, third]
    const cards = ['wood', 'green', 'brass'] as const
    for (const [i, x] of [-84, -30, 24].entries()) {
      const step = sequence[i]
      rig.box(x - 22, -13, 9, 44, 45, 4, 'steel')
      rig.box(x - 18, -8, 13, 36, 16, 26, 'iron')
      rig.box(x - 18, 8, 13, 36, 2, 26, 'paper')
      rig.box(x - 12, 10, 26, 24, 1, 2, 'dark')
      rig.disc(x + 12, 10, 33, 2, 1.6, cards[step], 'y')
      rig.disc(x - 10, 10, 20, 2.8, 2, 'brass', 'y')
      for (const corner of [-15, 15]) rig.screw(x + corner, 28, 13.1)
      rig.box(x - 13, 11, 26, 26, 16, 2, cards[step])
      rig.box(x - 9, 14, 28, 18, 10, 1, 'paper')
      rig.label(['K', 'Y', 'B'][step], [x, 19, 29.3], 'dark', 1)
    }
    socket(rig, 82, 5)
    rig.disc(82, 5, 6, 3, 2, 'dark')
    if (present) {
      rig.rod([82, 5, 8], [82, 5, 27], 1.8, 'brass')
      rig.disc(82, 4, 28, 5.5, 2, 'brass', 'y')
    }
    lamp(rig, 82, 30, present === 1)
  },
}
