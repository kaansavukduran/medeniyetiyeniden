/*
 * Gözlem istasyonu (page ilk-72-saat/gozlem, bench `observation`).
 *
 * Concept: a field survey board on a telescoping stand beside a stream bank with two staff gauges.
 * The board has two ruled rows (gözlem above, yorum below), each with three statement plates and a
 * brass rider on a rail that slides over the chosen plate. The second staff gauge lies folded on
 * the bank until the second branch is examined; then it swings up on its hinge and shows a debris
 * line at the same height as the first gauge, which is what turns the interpretation into a
 * testable claim. The lit part is the observation rider: the quest is about that row first.
 *
 * Parts (49):
 *   base (5): platter, bank tier, back tier, stream slab, 4 stones (4 more) -> 8
 *   structure (13): gauge 1 foot, post, face plate, cap; gauge 2 cheeks x2;
 *                   stand feet x3, hub, lower tube, collar, upper tube, head, tilt wedge
 *   mechanism (10): gauge 2 knuckle discs x2, post, face plate, cap (hinge `gauge`);
 *                   observation rider (slide `seen`), interpretation rider (slide `meaning`), two rails, thumb screw
 *   controls (3): clip base, clip bar, pencil
 *   subject (11): board, paper, six statement plates, debris clumps x4 (2 per gauge)
 */
import { figure, frameOf, k, G } from '../lib/figure.mjs'
import * as drive from './gozlem.drive.ts'

const D2R = Math.PI / 180

export default figure({
  id: 'ilk-72-saat/gozlem',
  bench: 'observation',
  title: 'Saha gözlem istasyonu',
  label: 'Dere kıyısında bir saha gözlem istasyonu: iki satırlı bir kayıt tahtası, kıyıda iki taşkın ölçüm direği. İkinci direk incelenince kalkar ve aynı hizadaki birikintiyi gösterir.',
  radius: 56,
  tall: 60,
  azimuth: 36,
  elevation: 31,
  drive,
  drivePath: './gozlem.drive.ts',
  parts(ctx) {
    const { T, root, layer, top, box, poly, plate, post, rod, lines } = ctx
    const arc = (r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => {
      const a = (from + (to - from) * i / n) * D2R
      return [r * Math.cos(a), r * Math.sin(a)]
    })

    // Base: the bank in two tiers, the stream at its foot and stones along the far edge of the water.
    const BANK = 9
    const chord = Math.sqrt(52 * 52 - 36)
    const pebbles = Array.from({ length: 26 }, (_, i) => {
      const a = (200 + (i * 137.5) % 140) * D2R
      const r = 14 + (i * 23) % 34
      return { at: [BANK, r * Math.cos(a), Math.min(-8, r * Math.sin(a))], normal: [0, 0, 1], size: 0.38 + (i % 3) * 0.08, tone: 'lo' }
    }).filter(({ at: [, x, y] }) => Math.hypot(x, y) < 48 && !(Math.abs(x - 12) < 9 && y < -6 && y > -44) && Math.hypot(x + 22, y + 16) > 7)
    poly('bank', [[-chord, -6], ...arc(52, 187, 353, 22), [chord, -6]], top, BANK - top, { tone: 'mid', bevel: 0, details: { seams: [top + 2.2], dots: pebbles } })
    poly('bank.back', [[-42, -24], [-14, -30], [-16, -46], [-30, -42]], BANK, 4, { tone: 'mid', bevel: 0, details: { seams: [BANK + 1.4] } })
    for (const [i, [x, y]] of [[-6, -40], [30, -26], [-40, -10]].entries()) {
      const hexOf = (r) => Array.from({ length: 6 }, (_, j) => [x + r * Math.cos((j * 60 + i * 17) * D2R), y + r * 0.8 * Math.sin((j * 60 + i * 17) * D2R)])
      poly('bank.tussock.' + i, hexOf(2.6), BANK, 1.6, { tone: 'lo', bevel: 0 })
    }
    const water = poly('water.stream', [[-chord, -6], [chord, -6], [Math.sqrt(52 * 52 - 36), 6], [-Math.sqrt(52 * 52 - 36), 6]], top, 0.6, { tone: 'lo', bevel: 0 })
    lines(water, [0, 0, top + 0.6], [1, 0, 0], [0, 1, 0], [-40, -22, -6, 12, 30].map((x, i) => `<path class="iso-line" data-tone="faint" data-free="" d="M${x} ${(-3 + (i % 3) * 2.4).toFixed(1)}h${8 + (i % 2) * 5}"/>`).join(''))
    for (const [i, [x, y, w]] of [[-34, 8, 4], [-20, 7.2, 3], [4, 7.8, 5], [-8, 10.5, 2.6]].entries()) {
      poly('stone.' + i, [[x, y], [x + w, y - 0.4], [x + w + 1, y + 1.6], [x + w * 0.5, y + 2.6], [x - 0.6, y + 1.8]], top, 1.2 + (i % 2) * 0.6, { tone: 'lo', bevel: 0.2 })
    }

    // Staff gauge 1: a post on a foot block, a graduated face plate and the debris caught on it.
    const g1 = [-22, -16]
    box('gauge1.foot', { x: g1[0] - 4, y: g1[1] - 4, w: 8, d: 8, r: 0.8 }, BANK, 3, { tone: 'lo' })
    box('gauge1.post', { x: g1[0] - 2, y: g1[1] - 2, w: 4, d: 4, r: 0.4 }, BANK + 3, 36, { material: 'gunmetal', bevel: 0.3 })
    const face1 = box('gauge1.face', { x: g1[0] - 1.6, y: g1[1] + 2, w: 3.2, d: 0.6, r: 0.1 }, BANK + 5, 32, { material: 'steel', tone: 'hi', bevel: 0 })
    lines(face1, [g1[0] - 1.6, g1[1] + 2.6, BANK + 5], [1, 0, 0], [0, 0, 1], scale(3.2, 32))
    box('gauge1.cap', { x: g1[0] - 2.6, y: g1[1] - 2.6, w: 5.2, d: 5.2, r: 0.6 }, BANK + 39, 1.4, { material: 'gunmetal' })
    debris('gauge1', g1, BANK + 3 + 13.6, root)

    // Staff gauge 2: built lying on the bank (its rest pose); the hinge stands it up when the second
    // branch is examined. Its own frame runs along the post: s up the staff, v toward the face.
    const g2 = [12, -15]
    const HINGE_Z = BANK + 2.7
    const hinge = T.group('gauge', { parent: root, hinge: { point: [g2[0], g2[1], HINGE_Z], axis: [-1, 0, 0], range: [0, 88] } })
    for (const [side, x0] of [['l', g2[0] - 5.2], ['r', g2[0] + 3.2]]) {
      box('gauge2.cheek.' + side, { x: x0, y: g2[1] - 2.6, w: 2, d: 5.2, r: 0.3 }, BANK, 5.6, { material: 'gunmetal', details: { dots: [{ at: [HINGE_Z, x0 + (side === 'l' ? 0 : 2), g2[1]], normal: [side === 'l' ? -1 : 1, 0, 0], size: 0.5 }] } })
    }
    for (const [side, x0] of [['l', g2[0] - 3.2], ['r', g2[0] + 2]]) {
      rod('gauge2.knuckle.' + side, frameOf([x0, g2[1], HINGE_Z], [1, 0, 0], [0, 0, 1]), 0, 1.2, 2.5, { group: hinge, material: 'steel' })
    }
    const L2 = { o: [g2[0], g2[1], HINGE_Z], a: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] }
    const sq = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
    plate('gauge2.post', L2, sq(-2, 2, -2, 2), 0, 27, { group: hinge, material: 'gunmetal', round: 0.4, bevel: 0.3 })
    const face2 = plate('gauge2.face', L2, sq(-1.6, 1.6, 2, 2.6), 2.3, 25.3, { group: hinge, material: 'steel', tone: 'hi', bevel: 0 })
    lines(face2, [g2[0] - 1.6, g2[1] - 2.3, HINGE_Z + 2.6], [1, 0, 0], [0, -1, 0], scale(3.2, 23))
    plate('gauge2.cap', L2, sq(-2.6, 2.6, -2.6, 2.6), 27, 28.4, { group: hinge, material: 'gunmetal', round: 0.6 })
    plate('gauge2.debris.l', L2, [[-2, -1.6], [-2, 1.4], [-3.4, 0.9], [-3.6, -0.6]], 13.9, 15.7, { group: hinge, material: 'rubber', bevel: 0 })
    plate('gauge2.debris.r', L2, [[2, -1.4], [2, 1.6], [3.3, 1.1], [3.7, -0.2]], 14.2, 15.7, { group: hinge, material: 'rubber', bevel: 0 })

    function debris(name, [x, y], z, group) {
      // Mud and dry grass caught on both sides of the post, at the flood's height.
      poly(name + '.debris.l', [[x - 2, y - 1.6], [x - 2, y + 1.4], [x - 3.4, y + 0.9], [x - 3.6, y - 0.6]], z, 1.8, { group, material: 'rubber', bevel: 0 })
      poly(name + '.debris.r', [[x + 2, y - 1.4], [x + 2, y + 1.6], [x + 3.3, y + 1.1], [x + 3.7, y - 0.2]], z + 0.3, 1.5, { group, material: 'rubber', bevel: 0 })
    }

    // The stand: three feet round a hub, a telescoping column with a clamp collar, a head and a tilt wedge.
    const S0 = [17, 27]
    for (const [i, phi] of [90, 210, 330].entries()) {
      const c = Math.cos(phi * D2R)
      const s = Math.sin(phi * D2R)
      const at = (r, t) => [S0[0] + c * r - s * t, S0[1] + s * r + c * t]
      poly('stand.foot.' + i, [at(4, -1.3), at(14, -1.1), at(14.6, 0), at(14, 1.1), at(4, 1.3)], top, 2, { material: 'gunmetal', bevel: 0.25 })
    }
    post('stand.hub', S0[0], S0[1], top, 3.5, 4, { material: 'gunmetal', details: { seams: [top + 2] } })
    post('stand.tube', S0[0], S0[1], top + 3.5, 14, 1.6, { material: 'steel' })
    post('stand.collar', S0[0], S0[1], top + 17.5, 3, 2.6, { material: 'gunmetal', details: { seams: [top + 18.2, top + 19.8] } })
    const d = [Math.cos(45 * D2R), Math.sin(45 * D2R), 0]
    const U = [-d[1], d[0], 0]
    rod('stand.screw', frameOf([S0[0] + U[0] * 2.6, S0[1] + U[1] * 2.6, top + 19], U, [0, 0, 1]), 0, 2.4, 0.85, { material: 'brass' })
    post('stand.column', S0[0], S0[1], top + 20.5, 13.5, 1.25, { material: 'steel' })
    const HEAD_Z = top + 34
    const square = (cx, cy, a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [cx + d[0] * p + U[0] * q, cy + d[1] * p + U[1] * q])
    poly('stand.head', square(S0[0], S0[1], 2.6, 3), HEAD_Z, 4, { material: 'gunmetal', details: { seams: [HEAD_Z + 1.2] } })
    const TILT = 62 * D2R
    const rise = Math.tan(TILT)
    const LIFT = 6
    const OFF = 8
    plate('stand.wedge', { o: [S0[0], S0[1], HEAD_Z + 4], a: G.cross3(d, [0, 0, 1]), u: d, v: [0, 0, 1] }, [[-2.2, 0], [2.2, 0], [2.2, LIFT - rise * 2.2], [-2.2, LIFT + rise * 2.2]], -3, 3, { material: 'gunmetal' })

    // The board: a tilted plate whose underside lies on the wedge's top face.
    const Q = [S0[0], S0[1], HEAD_Z + 4 + LIFT]
    const n = [Math.sin(TILT) * d[0], Math.sin(TILT) * d[1], Math.cos(TILT)]
    const V = G.cross3(n, U)
    const B = { o: Q, a: n, u: U, v: V }
    const at = (s, u, v) => G.add3(G.add3(Q, G.mul3(n, s)), G.add3(G.mul3(U, u), G.mul3(V, v)))
    const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
    plate('board', B, rect(-21, 21, -13 + OFF, 13 + OFF), 0, 1.6, { tone: 'mid', bevel: 0, details: { dots: [[-19.4, -11.4 + OFF], [19.4, -11.4 + OFF], [-19.4, 11.4 + OFF], [19.4, 11.4 + OFF]].map(([u, v]) => ({ at: [1.6, u, v], normal: n, size: 0.5 })) } })
    const paper = plate('board.paper', B, rect(-18, 18, -11 + OFF, 9.4 + OFF), 1.6, 1.8, { tone: 'hi', bevel: 0 })
    lines(paper, at(1.8, -18, -11 + OFF), U, V, [3.4, 11.6, 19.8].map((v) => `<path class="iso-line" data-tone="faint" d="M0 ${v}H36"/>`).join(''))
    const ROWS = [{ name: 'seen', v: 2.6 + OFF }, { name: 'meaning', v: -6.4 + OFF }]
    for (const row of ROWS) {
      for (const [i, u] of [-11, 0, 11].entries()) {
        const p = plate(`board.${row.name}.plate.${i}`, B, rect(u - 4.6, u + 4.6, row.v - 1.8, row.v + 1.8), 1.8, 2.1, { tone: 'mid', bevel: 0 })
        lines(p, at(2.1, u - 3.8, row.v - 0.8), U, V, `<path class="iso-line" data-tone="lo" data-free="" d="M0 1.7H6.8M0 0.4H4.6"/>`)
      }
      plate(`board.${row.name}.rail`, B, rect(-16.4, 16.4, row.v + 3, row.v + 3.8), 1.8, 2.3, { material: 'steel', bevel: 0 })
      const group = T.group(row.name, { parent: root, slide: { direction: U, travel: 22 } })
      const r = row.v
      plate(`board.${row.name}.rider`, B, [[-12.8, r + 4.5], [-9.2, r + 4.5], [-9.2, r + 2.9], [-11, r + 2.05], [-12.8, r + 2.9]], 2.3, 3.5, {
        group, material: 'brass', lit: row.name === 'seen', tone: 'hi', bevel: 0.2,
        details: { dots: [{ at: [3.5, -11, r + 3.7], normal: n, size: 0.5 }] },
      })
    }
    plate('board.clip', B, rect(-7, 7, 9.8 + OFF, 12.6 + OFF), 1.6, 2.6, { material: 'gunmetal', bevel: 0.3 })
    plate('board.clip.bar', B, rect(-5, 5, 10.4 + OFF, 12 + OFF), 2.6, 3.4, { material: 'brass', bevel: 0.2, details: { dots: [[-3.6, 11.2 + OFF], [3.6, 11.2 + OFF]].map(([u, v]) => ({ at: [3.4, u, v], normal: n, size: 0.45 })) } })
    const hex = Array.from({ length: 6 }, (_, i) => [0.8 * Math.cos(i * 60 * D2R), 0.8 * Math.sin(i * 60 * D2R)])
    const pencilAt = at(1.6 + 0.8 * Math.cos(30 * D2R), 0, -12 + OFF)
    plate('board.pencil', { o: pencilAt, a: U, u: V, v: n }, hex, -14, 5, { material: 'brass', bevel: 0 })

    return { crowd: [] }
  },
})

/** Ruler lines for a gauge face of width w and height h: an edge rule, ticks every 2, majors every 10, the flood band. */
function scale(w, h) {
  const minor = []
  const major = []
  for (let v = 2; v < h; v += 2) ((v % 10) ? minor : major).push(`M0 ${v}H${(v % 10) ? 1.1 : 2.2}`)
  return `<path class="iso-line" data-tone="lo" d="M0 0V${h}"/><path class="iso-line" data-tone="lo" d="${minor.join('')}"/><path class="iso-line" data-tone="hi" d="${major.join('')}"/>`
}

void k
