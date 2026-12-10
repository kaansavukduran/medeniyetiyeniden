/*
 * Su defteri masası (page ilk-72-saat/stok, bench `stock`).
 *
 * Concept: a ledger table that adds and subtracts water with sliding riders. Four graduated bars lie on
 * a base board, one under the other: start, added, used, and what the ledger says is left. Each bar has a
 * brass rider at its value and stops at both ends; operator plates at the left read "+", "−" and "=". The
 * bottom bar carries a lit brass notch at the 10 L actually measured in the can. The can itself stands at
 * the right with its tap and a cup, and the notebook lies in front with a pencil. The quest is solved when
 * the bottom rider sits on the notch.
 *
 * Parts (42):
 *   base (3): platter, base board, notebook
 *   structure (12): four bars, eight end stops
 *   mechanism (4): start, added, used and left riders (slides `start`, `added`, `used`, `left`)
 *   controls (8): four name tags, three operator plates, pencil
 *   subject (15): measured notch, can, can band, can lid, tap, cup, cup handle, notebook pages, ribbon,
 *                 two spare riders, jug, jug handle, eraser, tally clip
 */
import { figure } from '../lib/figure.mjs'
import * as drive from './stok.drive.ts'
import { FULL, MEASURED, PER_LITRE } from './stok.drive.ts'

const GLYPH = {
  plus: 'M0 1.2H2.4M1.2 0V2.4',
  minus: 'M0 1.2H2.4',
  equals: 'M0 0.7H2.4M0 1.7H2.4',
}

export default figure({
  id: 'ilk-72-saat/stok',
  bench: 'stock',
  title: 'Su defteri masası',
  label: 'Döner tabla üstünde bir su defteri masası: başlangıç, eklenen, kullanılan ve kalan su için dört ölçekli çubuk ve kayan pirinç göstergeler, sağda musluklu su kabı, önde defter. Kalan çubuğunda ölçülen 10 litrenin çentiği var.',
  radius: 40,
  tall: 12,
  azimuth: 34,
  elevation: 34,
  drive,
  drivePath: './stok.drive.ts',
  parts(ctx) {
    const { T, root, top, box, post, lines } = ctx
    const B = top + 1.2
    box('base', { x: -32, y: -18, w: 48, d: 30, r: 1 }, top, 1.2, { tone: 'lo', bevel: 0 })
    const X0 = -20
    const LEN = FULL * PER_LITRE
    const ticks = () => {
      const minor = []
      const major = []
      for (let l = 0; l <= FULL; l += 2) ((l % 10) ? minor : major).push(`M${(l * PER_LITRE).toFixed(1)} 0V${(l % 10) ? 0.7 : 1.4}`)
      return `<path class="iso-line" data-tone="lo" d="${minor.join('')}"/><path class="iso-line" data-tone="hi" d="${major.join('')}"/>`
    }
    const glyphs = ['M0 0H2.2M0 0V2.2', 'M0 0H2.2M0 0V2.2M1.1 0V2.2', 'M0 0H2.2M0 0V2.2M0.7 0V2.2M1.5 0V2.2', 'M0 1.1H2.2']
    const bar = (name, y, index, tone) => {
      const plate = box(name + '.bar', { x: X0 - 2, y, w: LEN + 4, d: 3, r: 0.3 }, B, 0.8, { material: 'steel', tone: 'hi', bevel: 0 })
      lines(plate, [X0, y + 0.2, B + 0.8], [1, 0, 0], [0, 1, 0], ticks())
      box(name + '.stop.0', { x: X0 - 3.4, y: y - 0.3, w: 1.4, d: 3.6, r: 0.2 }, B, 1.6, { material: 'gunmetal', bevel: 0 })
      box(name + '.stop.1', { x: X0 + LEN + 2, y: y - 0.3, w: 1.4, d: 3.6, r: 0.2 }, B, 1.6, { material: 'gunmetal', bevel: 0 })
      const group = T.group(name, { parent: root, slide: { direction: [1, 0, 0], travel: LEN } })
      box(name + '.rider', { x: X0 - 0.8, y: y - 0.2, w: 1.6, d: 3.4, r: 0.3 }, B + 0.8, 1.2, { group, material: 'brass', tone, bevel: 0.15 })
      const tag = box(name + '.tag', { x: X0 - 7.4, y, w: 3, d: 3, r: 0.3 }, B, 0.3, { material: 'brass', tone: 'lo', bevel: 0 })
      lines(tag, [X0 - 7, y + 0.4, B + 0.3], [1, 0, 0], [0, 1, 0], `<path class="iso-line" data-tone="lo" d="${glyphs[index]}"/>`)
    }
    const ROWS = [['start', -15, 'hi'], ['added', -9, 'hi'], ['used', -3, 'mid'], ['left', 3.6, 'hi']]
    ROWS.forEach(([name, y, tone], i) => bar(name, y, i, tone))
    for (const [i, [y, glyph]] of [[-12.6, 'plus'], [-6.6, 'minus'], [0.6, 'equals']].entries()) {
      const p = box('op.' + i, { x: X0 - 11.4, y: y - 1.2, w: 3, d: 2.4, r: 0.3 }, B, 0.3, { material: 'steel', bevel: 0 })
      lines(p, [X0 - 11.1, y - 1.2, B + 0.3], [1, 0, 0], [0, 1, 0], `<path class="iso-line" data-tone="lo" d="${GLYPH[glyph]}"/>`)
    }
    // The measured notch on the front face of the bottom bar, at 10 L.
    box('left.mark', { x: X0 + MEASURED * PER_LITRE - 0.5, y: 6.6, w: 1, d: 0.6, r: 0.1 }, B, 0.8, { material: 'brass', lit: true, bevel: 0 })

    // The can at the right with its tap, a cup under the tap, and a jug.
    post('can', 24, -6, top, 10, 5.5, { material: 'steel', tone: 'mid', details: { seams: [top + 2, top + 8.4] } })
    post('can.band', 24, -6, top + 10, 0.8, 4.2, { material: 'gunmetal' })
    post('can.lid', 24, -6, top + 10.8, 0.8, 2.4, { material: 'brass' })
    ctx.rod('can.tap', ctx.frameOf([24, -0.5, top + 3], [0, 1, 0], [0, 0, 1]), 0, 2, 0.5, { material: 'brass' })
    post('cup', 24, 2.8, top, 1.8, 1.3, { material: 'gunmetal' })
    box('cup.handle', { x: 25.3, y: 2.5, w: 0.7, d: 0.6, r: 0.1 }, top + 0.4, 1, { material: 'gunmetal', bevel: 0 })
    post('jug', 22, -16, top, 4.4, 2.2, { material: 'copper' })
    box('jug.handle', { x: 24.2, y: -16.3, w: 0.8, d: 0.6, r: 0.1 }, top + 1, 2.4, { material: 'copper', bevel: 0 })

    // The notebook in front of the board, with a pencil, a ribbon, an eraser, a clip and two spare riders.
    box('book', { x: -28, y: 14, w: 26, d: 13, r: 0.6 }, top, 1, { tone: 'mid', bevel: 0 })
    const pages = box('book.pages', { x: -27, y: 15, w: 24, d: 11, r: 0.4 }, top + 1, 0.5, { tone: 'hi', bevel: 0 })
    lines(pages, [-26, 16, top + 1.5], [1, 0, 0], [0, 1, 0], [1.5, 3.5, 5.5, 7.5].map((v) => `<path class="iso-line" data-tone="faint" d="M0 ${v}H22"/>`).join('') + '<path class="iso-line" data-tone="lo" d="M14 0V9"/>')
    box('book.ribbon', { x: -10, y: 27, w: 1, d: 3, r: 0.2 }, top, 0.3, { material: 'copper', bevel: 0 })
    box('book.clip', { x: -20, y: 15.2, w: 6, d: 1.4, r: 0.3 }, top + 1.5, 0.6, { material: 'gunmetal', bevel: 0 })
    box('pencil', { x: 2, y: 16, w: 12, d: 0.9, r: 0.3 }, top, 0.9, { material: 'brass', bevel: 0 })
    box('eraser', { x: 4, y: 20, w: 3, d: 2, r: 0.4 }, top, 1, { material: 'rubber', bevel: 0 })
    for (let i = 0; i < 2; i++) box('spare.rider.' + i, { x: 10 + i * 3, y: 20, w: 1.6, d: 3.4, r: 0.3 }, top, 1.2, { material: 'brass', tone: 'lo', bevel: 0.15 })
    return {}
  },
})
