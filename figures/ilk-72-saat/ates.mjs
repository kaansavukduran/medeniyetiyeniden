/*
 * Ateş güvenliği standı (page ilk-72-saat/ates, bench `fire`).
 *
 * Concept: a fire-safety stand on a turntable. A low steel fire bowl holds two logs and two small
 * flames; a steel snuffer lid runs on two rails over four posts, from the bowl to a parking place at the
 * side, so the fire can be uncovered or smothered. Beside the bowl is a seat: a dry insulation pad slides
 * from a crate onto it. Behind the seat a slatted windbreak runs on its own rails between its parked
 * place and the seat. A wind vane on a mast shows the wind blowing toward the fire, and a wind flag
 * climbs the mast when the wind is strong. Dry grass tufts
 * and a sand bucket sit near the bowl. The lit part is the flames: whether they should be uncovered in
 * strong wind is the whole quest.
 *
 * Parts (43):
 *   base (5): platter, four dry grass tufts
 *   structure (12): fire bowl, ash bed, two logs, two snuffer rails, four rail posts, seat, two seat legs
 *   mechanism (13): lid, lid knob (slide `lid`); insulation pad (slide `mat`); windbreak base, three slats
 *                   (slide `shield`); wind flag ring, flag cloth (slide `wind`); vane hub, arrow shaft,
 *                   arrow head, fin; two windbreak rails
 *   controls (4): crate, two rail stops, mast base
 *   subject (6): two flames, mast, sand bucket, bucket sand, bucket handle
 */
import { figure } from '../lib/figure.mjs'
import * as drive from './ates.drive.ts'
import { LID_TRAVEL, MAT_TRAVEL, SHIELD_TRAVEL, WIND_UP } from './ates.drive.ts'

const D2R = Math.PI / 180

export default figure({
  id: 'ilk-72-saat/ates',
  bench: 'fire',
  title: 'Ateş güvenliği standı',
  label: 'Döner tabla üstünde bir ateş güvenliği standı: taş halka içinde odunlar ve küçük alevler, kayar bir söndürme kapağı, kuru yalıtım minderi olan bir oturak, raylı bir rüzgâr siperi ve rüzgâr gülü.',
  radius: 48,
  tall: 26,
  azimuth: 42,
  elevation: 31,
  drive,
  drivePath: './ates.drive.ts',
  parts(ctx) {
    const { T, root, top, box, poly, post } = ctx
    const C = [0, -8]

    // The fire bowl: a low steel bowl full of ash, two logs and two small flames between them.
    post('bowl', C[0], C[1], top, 3, 8, { material: 'gunmetal', details: { seams: [top + 1] } })
    post('bowl.ash', C[0], C[1], top + 3, 0.2, 6.6, { tone: 'lo' })
    const FZ = top + 3.2
    box('fire.log.0', { x: C[0] - 4.4, y: C[1] - 3, w: 8.8, d: 1.8, r: 0.8 }, FZ, 1.6, { material: 'rubber', bevel: 0 })
    box('fire.log.1', { x: C[0] - 4.4, y: C[1] + 1.2, w: 8.8, d: 1.8, r: 0.8 }, FZ, 1.6, { material: 'rubber', bevel: 0 })
    for (const [i, x] of [-2.2, 2.2].entries()) {
      poly('fire.flame.' + i, [[C[0] + x - 1, C[1]], [C[0] + x, C[1] - 0.6], [C[0] + x + 1, C[1]], [C[0] + x, C[1] + 0.6]], FZ, 2.6, { material: 'copper', lit: true, tone: 'hi', bevel: 0 })
    }

    // The snuffer: two rails on four posts run from over the bowl to the side; the lid slides along them.
    const RZ = top + 7
    for (const [i, y] of [C[1] - 10, C[1] + 9].entries()) {
      box('snuffer.rail.' + i, { x: -10, y, w: 38, d: 1, r: 0.2 }, RZ, 1, { material: 'steel', bevel: 0 })
      for (const [j, x] of [-10, 27].entries()) box('snuffer.post.' + i + j, { x, y, w: 1, d: 1, r: 0.2 }, top, RZ - top, { material: 'gunmetal', bevel: 0 })
    }
    const lid = T.group('lid', { parent: root, slide: { direction: [1, 0, 0], travel: LID_TRAVEL } })
    box('lid', { x: C[0] - 9, y: C[1] - 10, w: 18, d: 20, r: 1 }, RZ + 1, 0.6, { group: lid, material: 'steel', tone: 'hi', bevel: 0.2 })
    box('lid.knob', { x: C[0] - 1, y: C[1] - 1, w: 2, d: 2, r: 0.5 }, RZ + 1.6, 1, { group: lid, material: 'brass', bevel: 0.15 })

    // The seat, the crate beside it and the insulation pad that slides from the crate onto the seat.
    box('seat', { x: -12, y: 8, w: 16, d: 5, r: 0.6 }, top + 1.5, 2.5, { material: 'rubber', tone: 'mid', bevel: 0 })
    for (const [i, x] of [-10.5, 0.5].entries()) box('seat.leg.' + i, { x, y: 8.5, w: 2.5, d: 4, r: 0.3 }, top, 1.5, { tone: 'lo', bevel: 0 })
    box('crate', { x: 4.4, y: 8, w: 9.6, d: 5, r: 0.4 }, top, 4, { tone: 'mid', bevel: 0, details: { seams: [top + 2] } })
    const mat = T.group('mat', { parent: root, slide: { direction: [-1, 0, 0], travel: MAT_TRAVEL } })
    box('mat', { x: 5, y: 8.5, w: 8.4, d: 4, r: 0.5 }, top + 4, 0.6, { group: mat, material: 'brass', tone: 'mid', bevel: 0 })

    // The windbreak: two rails behind the seat, a base bar and three slats.
    const RY = 17
    for (const [i, y] of [RY, RY + 2.6].entries()) box('rail.' + i, { x: -14, y, w: 48, d: 0.6, r: 0.1 }, top, 0.8, { material: 'steel', bevel: 0 })
    box('rail.stop.0', { x: -15.2, y: RY - 0.4, w: 1.2, d: 4, r: 0.2 }, top, 1.6, { material: 'gunmetal', bevel: 0 })
    box('rail.stop.1', { x: 34, y: RY - 0.4, w: 1.2, d: 4, r: 0.2 }, top, 1.6, { material: 'gunmetal', bevel: 0 })
    const shield = T.group('shield', { parent: root, slide: { direction: [-1, 0, 0], travel: SHIELD_TRAVEL } })
    box('shield.base', { x: 17.6, y: RY - 0.2, w: 16, d: 3.6, r: 0.4 }, top + 0.8, 1, { group: shield, material: 'gunmetal', bevel: 0 })
    for (let i = 0; i < 3; i++) box('shield.slat.' + i, { x: 18 + i * 5.2, y: RY + 0.9, w: 4.8, d: 0.8, r: 0.2 }, top + 1.8, 9, { group: shield, tone: 'hi', bevel: 0 })

    // The wind vane: a mast on a base, a fixed vane showing the wind's direction, and a flag that climbs in strong wind.
    const M = [-30, -4]
    box('mast.base', { x: M[0] - 2, y: M[1] - 2, w: 4, d: 4, r: 0.5 }, top, 1.2, { tone: 'lo', bevel: 0 })
    box('mast', { x: M[0] - 0.4, y: M[1] - 0.4, w: 0.8, d: 0.8, r: 0.1 }, top + 1.2, 9, { material: 'steel', bevel: 0 })
    // In strong wind the arrow points from the open side toward the fire ring (toward +x, -y).
    const dir = [Math.cos(-25 * D2R), Math.sin(-25 * D2R)]
    const side = [-dir[1], dir[0]]
    const along = (s, t) => [M[0] + dir[0] * s + side[0] * t, M[1] + dir[1] * s + side[1] * t]
    const VZ = top + 10.2
    poly('vane.hub', [along(-0.8, -0.8), along(0.8, -0.8), along(0.8, 0.8), along(-0.8, 0.8)], VZ, 1.2, { material: 'gunmetal', bevel: 0 })
    poly('vane.arrow', [along(0.8, -0.3), along(6, -0.3), along(6, 0.3), along(0.8, 0.3)], VZ + 0.3, 0.6, { material: 'brass', tone: 'hi', bevel: 0 })
    poly('vane.head', [along(6, -1.3), along(8.4, 0), along(6, 1.3)], VZ + 0.3, 0.6, { material: 'brass', tone: 'hi', bevel: 0 })
    poly('vane.fin', [along(-6, -0.15), along(-0.8, -0.15), along(-0.8, 0.15), along(-6, 0.15)], VZ, 3, { material: 'brass', bevel: 0 })

    const wind = T.group('wind', { parent: root, slide: { direction: [0, 0, 1], travel: WIND_UP } })
    box('wind.ring', { x: M[0] - 0.6, y: M[1] + 0.4, w: 1.2, d: 0.5, r: 0.1 }, top + 3, 3.6, { group: wind, material: 'gunmetal', bevel: 0 })
    box('wind.flag', { x: M[0] - 0.1, y: M[1] + 0.9, w: 0.2, d: 5, r: 0 }, top + 3.3, 3, { group: wind, material: 'rubber', bevel: 0 })

    // Dry grass near the ring, and the sand bucket.
    for (const [i, [x, y]] of [[-14, -16], [-11, -24], [14, -24], [22, 8]].entries()) {
      poly('grass.' + i, Array.from({ length: 6 }, (_, j) => [x + 2 * Math.cos((j * 60 + i * 13) * D2R), y + 1.6 * Math.sin((j * 60 + i * 13) * D2R)]), top, 1.4, { tone: 'lo', bevel: 0 })
    }
    post('bucket', -22, -24, top, 5.5, 3, { material: 'gunmetal', details: { seams: [top + 4.6] } })
    post('bucket.sand', -22, -24, top + 5.5, 0.3, 2.6, { tone: 'hi' })
    box('bucket.handle', { x: -24.4, y: -24.2, w: 4.8, d: 0.4, r: 0.1 }, top + 5.8, 0.4, { material: 'steel', bevel: 0 })
    return {}
  },
})
