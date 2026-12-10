/*
 * Su istasyonu (page ilk-72-saat/su, bench `water`).
 *
 * Concept: a water station on a plank deck beside a creek. The drinking-water can has a filler collar
 * and a lid that slides along two rails to close it; a separate can waits for creek water that still
 * needs treatment. In front, a pail rides a short track between three stations: under the drinking can,
 * at the separate can, or parked at the far stop (do not use). On the shore a warning flag climbs its
 * pole when there is a fuel trace at the water's edge. The lit part is the lid knob: keeping the clean
 * water closed is the half of the quest that does not depend on the creek.
 *
 * Parts (42):
 *   base (11): platter, four deck planks, shore strip, creek slab, three creek stones, deck cup
 *   structure (10): drinking can body, filler collar, two lid rails; separate can body, cap, filter
 *                   cloth, label plate; two track rails
 *   mechanism (6): lid (slide `lid`), pail carriage, pail, pail handle (slide `pail`), flag, flag ring (slide `flag`)
 *   controls (6): lid knob, tap, tap lever, two track stops, flag pole base
 *   subject (9): three station plates, flag pole, fuel film on the shore, two oil drops, drinking can band, label tag
 */
import { figure, VERT } from '../lib/figure.mjs'
import * as drive from './su.drive.ts'
import { FLAG_UP, LID_OPEN, STATION } from './su.drive.ts'

export default figure({
  id: 'ilk-72-saat/su',
  bench: 'water',
  title: 'Su istasyonu',
  label: 'Dere kıyısında bir su istasyonu: kapağı raylı içme suyu kabı, işlenecek su için ayrı bir kap, üç duraklı bir kova rayı ve yakıt izi görülünce yükselen bir uyarı bayrağı.',
  radius: 50,
  tall: 24,
  azimuth: 40,
  elevation: 31,
  drive,
  drivePath: './su.drive.ts',
  parts(ctx) {
    const { T, root, top, box, poly, post, rod, lines, frameOf } = ctx

    // Deck: four planks; behind it a gravel shore and the creek with three stones.
    const DZ = top + 1.5
    for (const [i, [y0, y1]] of [[-16, -7], [-6.6, 2.4], [2.8, 11.8], [12.2, 21.2]].entries()) {
      box('deck.plank.' + i, { x: -30, y: y0, w: 60, d: y1 - y0, r: 0.3 }, top, 1.5, { tone: i % 2 ? 'mid' : 'hi', bevel: 0, details: { dots: [[-28, y0 + 1.2], [28, y0 + 1.2], [-28, y1 - 1.2], [28, y1 - 1.2]].map(([x, y]) => ({ at: [DZ, x, y], normal: [0, 0, 1], size: 0.35 })) } })
    }
    box('shore', { x: -30, y: -25.6, w: 60, d: 9, r: 0.6 }, top, 1, { tone: 'lo', bevel: 0, details: { dots: Array.from({ length: 14 }, (_, i) => ({ at: [top + 1, -27 + ((i * 13) % 54), -24.6 + ((i * 7) % 8)], normal: [0, 0, 1], size: 0.32, tone: 'lo' })) } })
    const creek = poly('water.creek', [[-30, -36], [30, -36], [30, -26], [-30, -26]], top, 0.6, { tone: 'lo', bevel: 0 })
    lines(creek, [0, 0, top + 0.6], [1, 0, 0], [0, 1, 0], [-24, -8, 6, 18].map((x, i) => `<path class="iso-line" data-tone="faint" data-free="" d="M${x} ${-33 + (i % 2) * 3.4}h${6 + (i % 3) * 3}"/>`).join(''))
    for (const [i, [x, y]] of [[-18, -31], [2, -33], [20, -30]].entries()) {
      poly('stone.' + i, [[x, y], [x + 2.6, y - 0.4], [x + 3.2, y + 1.4], [x + 1.4, y + 2.4], [x - 0.6, y + 1.4]], top + 0.6, 0.9, { tone: 'mid', bevel: 0 })
    }

    // The drinking-water can: body, filler collar, two rails and the sliding lid with its knob.
    const CZ = DZ + 10
    box('can.body', { x: -14, y: -8, w: 12, d: 7, r: 0.8 }, DZ, 10, { material: 'steel', tone: 'hi', bevel: 0.3, details: { seams: [DZ + 2, DZ + 8.4] } })
    box('can.collar', { x: -11, y: -6, w: 4, d: 3, r: 0.4 }, CZ, 1, { material: 'gunmetal', bevel: 0 })
    box('can.rail.back', { x: -13.6, y: -7.5, w: 11.2, d: 0.5, r: 0.1 }, CZ, 1, { material: 'gunmetal', bevel: 0 })
    box('can.rail.front', { x: -13.6, y: -2.5, w: 11.2, d: 0.5, r: 0.1 }, CZ, 1, { material: 'gunmetal', bevel: 0 })
    const lid = T.group('lid', { parent: root, slide: { direction: [1, 0, 0], travel: LID_OPEN } })
    box('can.lid', { x: -11.3, y: -7.5, w: 4.6, d: 5.5, r: 0.5 }, CZ + 1, 0.6, { group: lid, material: 'brass', tone: 'hi', bevel: 0.15 })
    box('can.lid.knob', { x: -9.7, y: -5.4, w: 1.4, d: 1.3, r: 0.3 }, CZ + 1.6, 0.8, { group: lid, material: 'brass', lit: true, bevel: 0.1 })
    rod('can.tap', frameOf([-9, -1, DZ + 3.4], [0, 1, 0], [0, 0, 1]), 0, 2.6, 0.6, { material: 'brass' })
    box('can.tap.lever', { x: -9.3, y: 0.6, w: 0.6, d: 1, r: 0.1 }, DZ + 4, 1.6, { material: 'gunmetal', bevel: 0 })
    post('deck.cup', -9, 0.8, DZ, 1.6, 0.9, { material: 'gunmetal' })

    // The separate can for water that still needs treatment: cap, filter cloth and a label plate.
    box('spare.body', { x: 2, y: -8, w: 10, d: 7, r: 0.8 }, DZ, 10, { material: 'gunmetal', bevel: 0.3, details: { seams: [DZ + 8.4] } })
    post('spare.cap', 4.6, -4.5, DZ + 10, 1.2, 1.4, { material: 'steel' })
    box('spare.cloth', { x: 7, y: -7, w: 4, d: 5, r: 0.3 }, DZ + 10, 0.3, { material: 'rubber', bevel: 0 })
    const label = box('spare.label', { x: 3.5, y: -1, w: 7, d: 0.4, r: 0.1 }, DZ + 3, 4.6, { tone: 'hi', bevel: 0 })
    lines(label, [4.3, -0.6, DZ + 3.8], [1, 0, 0], [0, 0, 1], '<path class="iso-line" data-tone="lo" data-free="" d="M0 2.8H5.4M0 1.4H3.6"/>')

    // The pail track in front: two rails, two stops, three station plates and the pail on its carriage.
    const Y0 = 14.4
    box('track.rail.back', { x: -14, y: Y0, w: 41, d: 0.6, r: 0.1 }, DZ, 0.8, { material: 'steel', bevel: 0 })
    box('track.rail.front', { x: -14, y: Y0 + 3.6, w: 41, d: 0.6, r: 0.1 }, DZ, 0.8, { material: 'steel', bevel: 0 })
    box('track.stop.0', { x: -15.2, y: Y0 - 0.2, w: 1.2, d: 4.6, r: 0.2 }, DZ, 1.6, { material: 'gunmetal', bevel: 0 })
    box('track.stop.1', { x: 27, y: Y0 - 0.2, w: 1.2, d: 4.6, r: 0.2 }, DZ, 1.6, { material: 'gunmetal', bevel: 0 })
    const glyphs = ['M0 0H2.4M1.2 0V3', 'M0 0H2.4M0 3H2.4M1.2 0V3', 'M0 0L2.4 3M0 3L2.4 0']
    for (let i = 0; i < 3; i++) {
      const x = -9 + i * STATION
      const plate = box('track.station.' + i, { x: x - 2, y: Y0 + 5, w: 4, d: 1.6, r: 0.3 }, DZ, 0.4, { material: i === 2 ? 'gunmetal' : 'steel', bevel: 0 })
      lines(plate, [x - 1.2, Y0 + 6.2, DZ + 0.4], [1, 0, 0], [0, -0.3, 0], `<path class="iso-line" data-tone="hi" d="${glyphs[i]}"/>`)
    }
    const pail = T.group('pail', { parent: root, slide: { direction: [1, 0, 0], travel: 2 * STATION } })
    box('pail.carriage', { x: -12, y: Y0 - 0.2, w: 6, d: 4.6, r: 0.4 }, DZ + 0.8, 0.6, { group: pail, material: 'gunmetal', bevel: 0 })
    ctx.T.round({ name: 'pail.body', group: pail, layer: ctx.layer, F: VERT(-9, Y0 + 2.1), s0: DZ + 1.4, s1: DZ + 6.2, r: 2.2, material: 'steel', tone: 'mid', crease: 'faint', details: { seams: [DZ + 5.4] } })
    box('pail.handle', { x: -11.4, y: Y0 + 1.9, w: 4.8, d: 0.4, r: 0.1 }, DZ + 6.2, 0.5, { group: pail, material: 'brass', bevel: 0 })

    // The warning flag on the shore: a base, a pole, and the flag on a ring that climbs it.
    const FX = 22
    const FY = -21
    box('flag.base', { x: FX - 1.6, y: FY - 1.6, w: 3.2, d: 3.2, r: 0.4 }, top + 1, 1, { tone: 'lo', bevel: 0 })
    box('flag.pole', { x: FX - 0.4, y: FY - 0.4, w: 0.8, d: 0.8, r: 0.1 }, top + 2, 17, { material: 'steel', bevel: 0 })
    const flag = T.group('flag', { parent: root, slide: { direction: [0, 0, 1], travel: FLAG_UP } })
    box('flag.ring', { x: FX + 0.4, y: FY - 0.6, w: 0.5, d: 1.2, r: 0.1 }, top + 3, 4.6, { group: flag, material: 'gunmetal', bevel: 0 })
    poly('flag.cloth', [[FX + 0.9, FY - 0.1], [FX + 6.4, FY - 0.1], [FX + 6.4, FY + 0.1], [FX + 0.9, FY + 0.1]], top + 3.4, 3.8, { group: flag, material: 'rubber', bevel: 0 })
    // The fuel film the flag warns about: a dark sheen at the shore edge and two drops.
    box('shore.film', { x: 7, y: -25.4, w: 10, d: 3.6, r: 1.2 }, top + 1, 0.12, { material: 'rubber', bevel: 0 })
    box('shore.drop.0', { x: 12, y: -21.4, w: 1.2, d: 1, r: 0.4 }, top + 1, 0.12, { material: 'rubber', bevel: 0 })
    box('shore.drop.1', { x: 16, y: -20, w: 0.9, d: 0.8, r: 0.3 }, top + 1, 0.12, { material: 'rubber', bevel: 0 })
    return {}
  },
})
