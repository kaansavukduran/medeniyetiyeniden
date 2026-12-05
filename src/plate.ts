import { guideFoot, guideSize, stampGuide } from './atlas'
import { polygon, rectangle } from './scene'
import type { LabName } from './labs'

type Point = [number, number]
export const plateWidth = 720
export const plateHeight = 440
export const widePlate = (name: LabName) => name === 'observation' || name === 'wheel' || name === 'focus'

export function paintPlate(canvas: HTMLCanvasElement, name: LabName, values: number[], guide: HTMLImageElement, frame: number, angle: number, branch: number) {
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, plateWidth, plateHeight)
  const rect = (color: string, x: number, y: number, w: number, h: number) => rectangle(ctx, color, x, y, w, h)
  const shape = (color: string, points: Point[]) => polygon(ctx, color, points)
  const dash = (color: string, x1: number, y1: number, x2: number, y2: number, size = 1) => {
    const steps = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))
    for (let i = 0; i <= steps; i++) rect(color, x1 + (x2 - x1) * i / (steps || 1), y1 + (y2 - y1) * i / (steps || 1), size, size)
  }
  const circle = (color: string, x: number, y: number, radius: number, start = 0, teeth = 0) => shape(color,
    Array.from({ length: teeth ? teeth * 4 : 48 }, (_, i) => {
      const a = i * Math.PI * 2 / (teeth ? teeth * 4 : 48) + start
      const r = radius - (teeth && i % 4 < 2 ? 4 : 0)
      return [x + Math.cos(a) * r, y + Math.sin(a) * r]
    }))
  const actor = (x: number, floor: number, size: number) => {
    shape('#15282388', [[x + 9, floor], [x + size * .76, floor - 3], [x + size * .88, floor + 2], [x + size * .72, floor + 5], [x + 12, floor + 3]])
    stampGuide(ctx, guide, frame, x * 2, Math.round((floor - guideFoot(guide) / guideSize(guide) * size) * 2), size * 2)
  }
  const wood = '#47372c'
  const bark = '#775945'
  const edge = '#b58b52'
  const light = '#fae8aa'
  if (name === 'observation') {
    actor(16, 207, 126)
    for (const [i, x] of [184, 279].entries()) {
      shape('#1f322ac0', [[x - 24, 201], [x + 11, 194], [x + 33, 198], [x + 23, 206], [x - 24, 207]])
      shape(wood, [[x - 12, 200], [x - 9, 151], [x - 6, 86], [x + 4, 76], [x + 11, 93], [x + 8, 154], [x + 16, 200], [x + 2, 205]])
      shape(bark, [[x - 8, 193], [x - 4, 152], [x, 81], [x + 5, 91], [x + 2, 153], [x + 8, 200]])
      shape(wood, [[x + 2, 145], [x + 19, 134], [x + 48, 116], [x + 47, 124], [x + 10, 156]])
      dash(edge, x + 6, 144, x + 41, 122, 1.5)
      for (let n = 0; n < 10; n++) rect(n % 2 ? edge : '#3d3930', x - 5 + n % 4 * 2, 96 + n * 9, 1.5, 5)
      if (!i || values[0]) {
        rect('#856047', x + 12, 136, 27, 5)
        dash('#ded08a', x + 12, 136, x + 28, 129, 1.5)
        dash('#a8b878', x + 24, 134, x + 39, 128, 1.5)
      }
    }
    if (branch >= 0) {
      const x = branch ? 297 : 202
      dash(light, x, 127, x, 91)
      dash(light, x, 91, 265, 79)
      rect('#242e28', 209, 18, 136, 62)
      rect('#d1af71', 211, 20, 132, 58)
      rect('#eee1bc', 213, 22, 128, 54)
      shape(wood, [[222, 64], [255, 48], [328, 35], [331, 48], [269, 59], [235, 72]])
      shape(bark, [[225, 64], [257, 51], [330, 38], [329, 43], [266, 56], [233, 70]])
      if (!branch || values[0]) {
        shape('#99683d', [[248, 59], [257, 45], [281, 40], [313, 41], [307, 48], [270, 55]])
        for (let i = 0; i < 5; i++) dash(i % 2 ? '#d2be73' : '#77784a', 254 + i * 9, 52 - i * 2, 264 + i * 10, 40 - i * 2, 1.5)
      }
    }
    return
  }
  if (name === 'wheel') {
    const [flow, connected] = values
    actor(12, 205, 119)
    const x = 211
    const y = 128
    rect('#272e2b', 266, 95, 11, 93)
    rect('#836343', 264, 107, 6, 74)
    rect('#242c29', 273, 122, 63, 13)
    rect(connected ? '#d6a868' : '#847762', 271, 125, 61, 5)
    if (connected) rect('#f0ce7d', 300, 126 + 3 * Math.sin(angle), 28, 2)
    circle('#27332b', x, y, 54, angle, 16)
    circle('#68482f', x, y, 49, angle, 16)
    circle('#b08853', x, y, 44)
    circle('#304848', x, y, 36)
    for (let i = 0; i < 8; i++) {
      const radian = angle + i * Math.PI / 4
      const tx = Math.cos(radian) * 43
      const ty = Math.sin(radian) * 43
      dash('#523f2c', x, y, x + tx, y + ty, 5)
      dash('#d0a368', x, y - 1, x + tx, y + ty - 1, 1.5)
    }
    circle('#553d31', x, y, 11)
    circle('#c6aa73', x, y, 6)
    for (let i = 0; i < flow; i++) {
      const offset = Math.round((angle * 26 + i * 13) % 48)
      dash(i % 2 ? '#9dccca' : '#c9e1d2', 142 + offset, 183 + i * 2, 155 + offset, 183 + i * 2)
    }
    if (connected) rect('#e4c478', 265, 126, 18, 6)
    return
  }
  if (name === 'focus') {
    const [value] = values
    actor(4, 202, 100)
    const x = 156 + value * 3.1
    shape(wood, [[76, 177], [333, 177], [350, 185], [347, 205], [86, 205], [72, 194]])
    rect(edge, 82, 178, 255, 3)
    rect('#6b5f45', 96, 164, 219, 8)
    rect('#c3a46e', 96, 164, 219, 2)
    for (let i = 0; i < 21; i++) rect('#dac597', 104 + i * 10, 166, 1, i % 3 ? 3 : 5)
    dash('#cdb991', 78, 115, 333, 115)
    dash('#f2ca7c', 84, 88, 156, 88)
    dash('#f2ca7c', 156, 88, 333, 88 + 177 * 54 / 93)
    dash('#eadb9d', 84, 88, 156, 115)
    dash('#eadb9d', 156, 115, 333, 115 + 177 * 27 / 93)
    dash(light, 84, 115, 84, 88, 2)
    dash(light, 84, 88, 79, 94)
    dash(light, 84, 88, 89, 94)
    shape('#71a5a0', [[156, 64], [162, 82], [163, 107], [163, 135], [156, 164], [150, 138], [148, 111], [149, 88]])
    dash('#dbece0', 155, 73, 155, 153, 1.5)
    rect('#554c3c', x - 2, 76, 10, 88)
    rect(value === 30 ? '#fff3c0' : '#b4c6bf', x, 79, 5, 80)
    rect('#c0a36d', x - 8, 165, 20, 3)
    if (value === 30) {
      dash('#5e5333', x - 8, 115, x - 8, 141, 2)
      dash('#5e5333', x - 12, 136, x - 8, 141)
      dash('#5e5333', x - 8, 141, x - 4, 136)
    }
  }
}
