/*
 * Köz tezgâhı (page ilk-72-saat/surtnme, bench `ember`).
 *
 * Concept: a bow-drill bench. On a base plank sit the fireboard, the upright spindle with its bearing
 * block, a resting bow and a tinder nest. In front, a tray on two rails carries three sample dishes (A
 * dark powder, B a rising flame tongue, C a small glowing ember) and slides the chosen one under a lens on
 * an arm. Behind, a ledger has a turning pointer over three record marks (powder, ember, flame). The lit
 * part is the ember in dish C: it is the thing the quest asks the reader to find and name.
 *
 * Parts (42):
 *   base (5): platter, base plank, two tray rails, ledger board
 *   structure (11): fireboard, spindle, bearing block, bow, bow cord, tinder nest, lens post foot, post,
 *                   arm, lens, two rail stops
 *   mechanism (10): tray, three dishes, three tray letter plates (slide `tray`); dial base, knob,
 *                   pointer (turn `record`)
 *   controls (4): three record mark plates, pencil
 *   subject (12): powder heap, flame tongue, flame base, ember, ember ash ring, fireboard notch block,
 *                 ledger pages, ledger ribbon, spare spindle, two wood shavings, charred dust strip
 */
import { figure, VERT } from '../lib/figure.mjs'
import * as drive from './surtnme.drive.ts'
import { DISH } from './surtnme.drive.ts'

const D2R = Math.PI / 180

/** Stroke glyphs (3 wide, 3 tall, y up) for the letters and the record marks. */
const GLYPH = {
  A: 'M0 0L1.5 3L3 0M0.6 1.2H2.4',
  B: 'M0 0V3H2L3 2.5V2L2 1.5H0M2 1.5L3 1V0.5L2 0H0',
  C: 'M3 0H0V3H3',
  dust: 'M0 0.4H0.6M1.2 0.8H1.8M2.4 0.3H3M0.6 1.6H1.2M1.8 1.9H2.4',
  ember: 'M1.5 0L3 1.5L1.5 3L0 1.5Z',
  flame: 'M0 0H3L1.5 3Z',
}

export default figure({
  id: 'ilk-72-saat/surtnme',
  bench: 'ember',
  title: 'Köz tezgâhı',
  label: 'Döner tabla üstünde bir yay matkabı tezgâhı: kor tahtası, dik mil ve yay; önde üç örnek kabı taşıyan kayar bir tepsi ve mercek, arkada üç kayıt işareti olan döner ibreli bir defter.',
  radius: 46,
  tall: 22,
  azimuth: 38,
  elevation: 32,
  drive,
  drivePath: './surtnme.drive.ts',
  parts(ctx) {
    const { T, root, top, box, poly, post, lines } = ctx

    // The bow drill on its base plank.
    box('base', { x: -32, y: -20, w: 24, d: 15, r: 0.8 }, top, 1.4, { tone: 'lo', bevel: 0 })
    const BZ = top + 1.4
    box('fireboard', { x: -28, y: -16, w: 16, d: 5, r: 0.4 }, BZ, 1.6, { tone: 'mid', bevel: 0 })
    box('fireboard.notch', { x: -22, y: -11, w: 3, d: 1.2, r: 0.3 }, BZ, 0.8, { material: 'rubber', bevel: 0 })
    post('spindle', -20.5, -13.5, BZ + 1.6, 7, 0.9, { material: 'copper' })
    box('bearing', { x: -23, y: -15.2, w: 5, d: 3.4, r: 0.8 }, BZ + 8.6, 2, { material: 'gunmetal', bevel: 0.3 })
    box('bow', { x: -30, y: -9.2, w: 20, d: 1.2, r: 0.5 }, BZ, 1.2, { tone: 'hi', bevel: 0 })
    box('bow.cord', { x: -29, y: -8, w: 18, d: 0.3, r: 0.1 }, BZ, 0.3, { material: 'rubber', bevel: 0 })
    poly('tinder', Array.from({ length: 6 }, (_, j) => [-10.4 + 2.4 * Math.cos(j * 60 * D2R), -18.2 + 1.7 * Math.sin(j * 60 * D2R)]), BZ, 1.4, { material: 'brass', tone: 'lo', bevel: 0 })
    post('spare.spindle', -29.5, -17.5, BZ, 0.6, 1.2, { material: 'copper' })
    box('shaving.0', { x: -11.5, y: -11, w: 2.2, d: 0.8, r: 0.3 }, BZ, 0.2, { tone: 'hi', bevel: 0 })
    box('shaving.1', { x: -14, y: -6.8, w: 1.4, d: 0.7, r: 0.3 }, BZ, 0.2, { tone: 'hi', bevel: 0 })
    box('dust', { x: -18.6, y: -10.4, w: 3.4, d: 0.8, r: 0.3 }, BZ, 0.15, { material: 'rubber', bevel: 0 })

    // The tray on its rails with three dishes; it slides the chosen dish under the lens.
    const X0 = 12
    const Y0 = 10
    for (const [i, y] of [Y0 - 4, Y0 + 3.4].entries()) box('rail.' + i, { x: -14, y, w: 54, d: 0.6, r: 0.1 }, top, 0.8, { material: 'steel', bevel: 0 })
    box('rail.stop.0', { x: -15.4, y: Y0 - 4.4, w: 1.4, d: 8.4, r: 0.2 }, top, 1.6, { material: 'gunmetal', bevel: 0 })
    box('rail.stop.1', { x: 40, y: Y0 - 4.4, w: 1.4, d: 8.4, r: 0.2 }, top, 1.6, { material: 'gunmetal', bevel: 0 })
    const tray = T.group('tray', { parent: root, slide: { direction: [-1, 0, 0], travel: 2 * DISH } })
    const TZ = top + 0.8
    box('tray', { x: X0 - 5, y: Y0 - 4.4, w: 2 * DISH + 10, d: 8.4, r: 0.8 }, TZ, 0.8, { group: tray, material: 'gunmetal', bevel: 0 })
    const DZ = TZ + 0.8
    ;['A', 'B', 'C'].forEach((letter, i) => {
      const x = X0 + i * DISH
      T.round({ name: 'dish.' + letter, group: tray, layer: ctx.layer, F: VERT(x, Y0), s0: DZ, s1: DZ + 0.8, r: 3.4, material: 'steel', tone: 'hi', crease: 'faint' })
      const tag = box('tray.tag.' + letter, { x: x - 1.6, y: Y0 + 3.6, w: 3.2, d: 0.8, r: 0.2 }, DZ, 0.3, { group: tray, material: 'brass', bevel: 0 })
      lines(tag, [x - 0.9, Y0 + 4.3, DZ + 0.3], [0.6, 0, 0], [0, -0.2, 0], `<path class="iso-line" data-tone="lo" d="${GLYPH[letter]}"/>`)
    })
    const SZ = DZ + 0.8
    poly('sample.dust', Array.from({ length: 6 }, (_, j) => [X0 + 2 * Math.cos((j * 60 + 10) * D2R), Y0 + 1.6 * Math.sin((j * 60 + 10) * D2R)]), SZ, 0.6, { group: tray, material: 'rubber', bevel: 0 })
    poly('sample.flame.base', [[X0 + DISH - 1.6, Y0 - 1], [X0 + DISH + 1.6, Y0 - 1], [X0 + DISH + 1.6, Y0 + 1], [X0 + DISH - 1.6, Y0 + 1]], SZ, 0.5, { group: tray, material: 'rubber', bevel: 0 })
    poly('sample.flame', [[X0 + DISH - 0.8, Y0], [X0 + DISH, Y0 - 0.5], [X0 + DISH + 0.8, Y0], [X0 + DISH, Y0 + 0.5]], SZ + 0.5, 4.2, { group: tray, material: 'copper', tone: 'mid', bevel: 0 })
    post('sample.ash', X0 + 2 * DISH, Y0, SZ, 0.2, 1.8, { group: tray, tone: 'lo' })
    post('sample.ember', X0 + 2 * DISH, Y0, SZ + 0.2, 0.7, 0.9, { group: tray, material: 'copper', lit: true })

    // The lens on an arm over the inspection spot.
    box('lens.foot', { x: X0 - 2, y: Y0 - 13, w: 4, d: 4, r: 0.5 }, top, 1.2, { tone: 'lo', bevel: 0 })
    box('lens.post', { x: X0 - 0.5, y: Y0 - 11.5, w: 1, d: 1, r: 0.2 }, top + 1.2, 6.6, { material: 'steel', bevel: 0 })
    box('lens.arm', { x: X0 - 0.5, y: Y0 - 11.5, w: 1, d: 8.9, r: 0.2 }, top + 7.8, 0.8, { material: 'gunmetal', bevel: 0 })
    poly('lens', Array.from({ length: 8 }, (_, j) => [X0 + 2.6 * Math.cos((j * 45 + 22.5) * D2R), Y0 - 0.2 + 2.6 * Math.sin((j * 45 + 22.5) * D2R)]), top + 7.8, 0.5, { material: 'brass', tone: 'hi', bevel: 0 })

    // The ledger with its record pointer.
    box('ledger', { x: 10, y: -26, w: 20, d: 15, r: 0.6 }, top, 1.2, { tone: 'lo', bevel: 0 })
    const pages = box('ledger.pages', { x: 11, y: -25, w: 18, d: 13, r: 0.4 }, top + 1.2, 0.6, { tone: 'hi', bevel: 0 })
    lines(pages, [12, -24, top + 1.8], [1, 0, 0], [0, 1, 0], [1.5, 3, 4.5, 9.5, 11].map((v) => `<path class="iso-line" data-tone="faint" d="M0 ${v}H7"/>`).join(''))
    box('ledger.ribbon', { x: 26, y: -11, w: 1, d: 3, r: 0.2 }, top, 0.3, { material: 'copper', bevel: 0 })
    const D = [24, -18.5]
    post('dial.base', D[0], D[1], top + 1.8, 0.4, 3.2, { material: 'gunmetal' })
    const record = T.group('record', { parent: root, turn: { pivot: D } })
    post('dial.knob', D[0], D[1], top + 2.2, 1.4, 1.2, { group: record, material: 'gunmetal' })
    poly('dial.pointer', [[D[0] - 1.2, D[1] - 0.5], [D[0] - 5.4, D[1] - 0.2], [D[0] - 6.2, D[1]], [D[0] - 5.4, D[1] + 0.2], [D[0] - 1.2, D[1] + 0.5]], top + 2.6, 0.4, { group: record, material: 'brass', tone: 'hi', bevel: 0 })
    ;[['dust', 50], ['ember', 0], ['flame', -50]].forEach(([mark, a], i) => {
      const r = 6.6
      const x = D[0] - r * Math.cos(a * D2R)
      const y = D[1] - r * Math.sin(a * D2R)
      const p = box('record.mark.' + i, { x: x - 1.4, y: y - 1.4, w: 2.8, d: 2.8, r: 0.3 }, top + 1.8, 0.3, { material: i === 1 ? 'copper' : 'steel', bevel: 0 })
      lines(p, [x - 0.9, y + 0.9, top + 2.1], [0.6, 0, 0], [0, -0.6, 0], `<path class="iso-line" data-tone="lo" d="${GLYPH[mark]}"/>`)
    })
    box('pencil', { x: 12, y: -10, w: 10, d: 0.8, r: 0.3 }, top, 0.8, { material: 'brass', bevel: 0 })
    return {}
  },
})
