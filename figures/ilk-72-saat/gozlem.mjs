/*
 * Gözlem istasyonu (page ilk-72-saat/gozlem, bench `observation`).
 *
 * Concept: a plane table (a flat survey board on a tripod) beside a stream bank with two staff gauges.
 * The board has two ruled rows (gözlem nearer the gauges, yorum behind it), each with three statement
 * plates and a brass rider on a rail that slides over the chosen plate. Both gauges carry debris caught at
 * the last flood; examining the second branch slides a brass marker up the second gauge to its debris
 * line, at the same height as the first gauge's, which is what turns the interpretation into a testable
 * claim. The lit part is the observation rider: the quest is about that row first.
 *
 * Parts (52):
 *   base (14): platter, bank in five blocks, back tier, three tussocks, stream slab, four stones
 *   structure (16): gauge 1 foot, post, face plate, cap; gauge 2 foot, post, face plate, cap;
 *                   tripod feet x3, hub, lower tube, collar, column, head
 *   mechanism (5): gauge 2 marker (slide `gauge`), observation rider (slide `seen`),
 *                  interpretation rider (slide `meaning`), two rails
 *   controls (4): thumb screw, clip base, clip bar, pencil
 *   subject (13): board, paper, six statement plates, debris clumps x4 (2 per gauge)
 */
import { figure, frameOf, k, G } from '../lib/figure.mjs'
import * as drive from './gozlem.drive.ts'

const D2R = Math.PI / 180

export default figure({
  id: 'ilk-72-saat/gozlem',
  bench: 'observation',
  title: 'Saha gözlem istasyonu',
  label: 'Dere kıyısında bir saha gözlem istasyonu: üç ayak üstünde iki satırlı bir kayıt tahtası, kıyıda iki taşkın ölçüm direği. İkinci direk incelenince pirinç işaret aynı hizadaki birikintiye çıkar.',
  radius: 56,
  tall: 44,
  azimuth: 36,
  elevation: 31,
  drive,
  drivePath: './gozlem.drive.ts',
  parts(ctx) {
    const { T, root, top, box, poly, plate, post, rod, lines } = ctx
    const arc = (r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => {
      const a = (from + (to - from) * i / n) * D2R
      return [r * Math.cos(a), r * Math.sin(a)]
    })

    // Base: the bank in three blocks (no long side face), a back tier, the stream and stones.
    const BANK = 6
    const chord = Math.sqrt(52 * 52 - 36)
    const pebbles = Array.from({ length: 26 }, (_, i) => {
      const a = (200 + (i * 137.5) % 140) * D2R
      const r = 14 + (i * 23) % 34
      return { at: [BANK, r * Math.cos(a), Math.min(-8, r * Math.sin(a))], normal: [0, 0, 1], size: 0.38 + (i % 3) * 0.08, tone: 'lo' }
    }).filter(({ at: [, x, y] }) => Math.hypot(x, y) < 48 && Math.hypot(x - 12, y + 15) > 6 && Math.hypot(x + 22, y + 16) > 6 && [-30, -10, 10, 30].every((c) => Math.abs(x - c) > 1))
    // Five blocks: a long straight side face would appear in one step as the table turns.
    const cuts = [-chord, -30, -10, 10, 30, chord]
    const angleOf = (x) => 360 - Math.acos(x / 52) / D2R
    for (let i = 0; i < 5; i++) {
      const [x0, x1] = [cuts[i], cuts[i + 1]]
      const a0 = i === 0 ? 187 : angleOf(x0)
      const a1 = i === 4 ? 353 : angleOf(x1)
      poly('bank.' + i, [[x0, -6], ...arc(52, a0, a1, Math.max(2, Math.round((a1 - a0) / 8))), [x1, -6]], top, BANK - top, {
        tone: 'mid', bevel: 0, details: { seams: [top + 1.4], dots: pebbles.filter(({ at: [, x] }) => x > x0 && x < x1) },
      })
    }
    poly('bank.back', [[-42, -24], [-30, -27], [-18, -31], [-17, -40], [-24, -44], [-34, -42]], BANK, 3, { tone: 'mid', bevel: 0, details: { seams: [BANK + 1.2] } })
    for (const [i, [x, y]] of [[-4, -40], [30, -28], [-40, -12]].entries()) {
      const hexOf = (r) => Array.from({ length: 6 }, (_, j) => [x + r * Math.cos((j * 60 + i * 17) * D2R), y + r * 0.8 * Math.sin((j * 60 + i * 17) * D2R)])
      poly('bank.tussock.' + i, hexOf(2.6), BANK, 1.6, { tone: 'lo', bevel: 0 })
    }
    const water = poly('water.stream', [[-chord, -6], [chord, -6], [chord, 6], [-chord, 6]], top, 0.6, { tone: 'lo', bevel: 0 })
    lines(water, [0, 0, top + 0.6], [1, 0, 0], [0, 1, 0], [-40, -22, -6, 12, 30].map((x, i) => `<path class="iso-line" data-tone="faint" data-free="" d="M${x} ${(-3 + (i % 3) * 2.4).toFixed(1)}h${8 + (i % 2) * 5}"/>`).join(''))
    for (const [i, [x, y, w]] of [[-34, 8, 4], [-20, 7.2, 3], [30, 7.8, 5], [-8, 10.5, 2.6]].entries()) {
      poly('stone.' + i, [[x, y], [x + w, y - 0.4], [x + w + 1, y + 1.6], [x + w * 0.5, y + 2.6], [x - 0.6, y + 1.8]], top, 1.2 + (i % 2) * 0.6, { tone: 'lo', bevel: 0.2 })
    }

    // Two staff gauges: a foot, a post, a graduated face plate, a cap and the debris caught at flood height.
    const FLOOD = BANK + 3 + 13.6
    const gauge = (name, [x, y]) => {
      box(name + '.foot', { x: x - 4, y: y - 4, w: 8, d: 8, r: 0.8 }, BANK, 3, { tone: 'lo', bevel: 0.3 })
      box(name + '.post', { x: x - 2, y: y - 2, w: 4, d: 4, r: 0.4 }, BANK + 3, 32, { material: 'gunmetal', bevel: 0.3 })
      const face = box(name + '.face', { x: x - 1.6, y: y + 2, w: 3.2, d: 0.6, r: 0.1 }, BANK + 5, 28, { material: 'steel', tone: 'hi', bevel: 0 })
      lines(face, [x - 1.6, y + 2.6, BANK + 5], [1, 0, 0], [0, 0, 1], scale(3.2, 28))
      box(name + '.cap', { x: x - 2.6, y: y - 2.6, w: 5.2, d: 5.2, r: 0.6 }, BANK + 35, 1.4, { material: 'gunmetal' })
      poly(name + '.debris.l', [[x - 2, y - 1.6], [x - 2, y + 1.4], [x - 3.4, y + 0.9], [x - 3.6, y - 0.6]], FLOOD, 1.8, { material: 'rubber', bevel: 0 })
      poly(name + '.debris.r', [[x + 2, y - 1.4], [x + 2, y + 1.6], [x + 3.3, y + 1.1], [x + 3.7, y - 0.2]], FLOOD + 0.3, 1.5, { material: 'rubber', bevel: 0 })
    }
    gauge('gauge1', [-22, -16])
    const g2 = [12, -15]
    gauge('gauge2', g2)
    // The marker clamp rides the back of the second post; examining the branch slides it up to the debris.
    const mark = T.group('gauge', { parent: root, slide: { direction: [0, 0, 1], travel: FLOOD - 2 - (BANK + 5) } })
    box('gauge2.marker', { x: g2[0] + 2, y: g2[1] - 1.6, w: 1.4, d: 3, r: 0.3 }, BANK + 5, 1.6, { group: mark, material: 'brass', tone: 'hi', bevel: 0.2 })

    // The tripod: three feet round a hub, a tube, a clamp collar with a thumb screw, a column and a head.
    const S0 = [10, 22]
    for (const [i, phi] of [90, 210, 330].entries()) {
      const c = Math.cos(phi * D2R)
      const s = Math.sin(phi * D2R)
      const at = (r, t) => [S0[0] + c * r - s * t, S0[1] + s * r + c * t]
      poly('stand.foot.' + i, [at(4, -1.3), at(13, -1.1), at(13.6, 0), at(13, 1.1), at(4, 1.3)], top, 2, { material: 'gunmetal', bevel: 0.25 })
    }
    post('stand.hub', S0[0], S0[1], top, 3.5, 4, { material: 'gunmetal', details: { seams: [top + 2] } })
    post('stand.tube', S0[0], S0[1], top + 3.5, 10, 1.6, { material: 'steel' })
    post('stand.collar', S0[0], S0[1], top + 13.5, 3, 2.6, { material: 'gunmetal', details: { seams: [top + 14.2, top + 15.8] } })
    const d = [Math.cos(45 * D2R), Math.sin(45 * D2R), 0]
    const U = [-d[1], d[0], 0]
    rod('stand.screw', frameOf([S0[0] + d[0] * 2.6, S0[1] + d[1] * 2.6, top + 15], d, [0, 0, 1]), 0, 2.4, 0.85, { material: 'brass' })
    post('stand.column', S0[0], S0[1], top + 16.5, 7.5, 1.25, { material: 'steel' })
    const HEAD_Z = top + 24
    const square = (a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [S0[0] + d[0] * p + U[0] * q, S0[1] + d[1] * p + U[1] * q])
    poly('stand.head', square(3.4, 3.4), HEAD_Z, 2.4, { material: 'gunmetal', details: { seams: [HEAD_Z + 1] } })

    // The board lies flat on the head (a plane table): u runs along the rows, v across them.
    const Z0 = HEAD_Z + 2.4
    const B = { o: [S0[0], S0[1], Z0], a: [0, 0, 1], u: U, v: G.cross3([0, 0, 1], U) }
    const at = (s, u, v) => G.add3(G.add3(B.o, G.mul3(B.a, s)), G.add3(G.mul3(B.u, u), G.mul3(B.v, v)))
    const rect = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
    plate('board', B, rect(-21, 21, -13, 13), 0, 1.6, { tone: 'mid', bevel: 0.3, details: { dots: [[-19.4, -11.4], [19.4, -11.4], [-19.4, 11.4], [19.4, 11.4]].map(([u, v]) => ({ at: [1.6, u, v], normal: [0, 0, 1], size: 0.5 })) } })
    const paper = plate('board.paper', B, rect(-18, 18, -11, 9.4), 1.6, 1.8, { tone: 'hi', bevel: 0 })
    lines(paper, at(1.8, -18, -11), B.u, B.v, [3.4, 11.6, 19.8].map((v) => `<path class="iso-line" data-tone="faint" d="M0 ${v}H36"/>`).join(''))
    const ROWS = [{ name: 'seen', v: 2.6 }, { name: 'meaning', v: -6.4 }]
    for (const row of ROWS) {
      for (const [i, u] of [-11, 0, 11].entries()) {
        const p = plate(`board.${row.name}.plate.${i}`, B, rect(u - 4.6, u + 4.6, row.v - 1.8, row.v + 1.8), 1.8, 2.1, { tone: 'mid', bevel: 0 })
        lines(p, at(2.1, u - 3.8, row.v - 0.8), B.u, B.v, `<path class="iso-line" data-tone="lo" data-free="" d="M0 1.7H6.8M0 0.4H4.6"/>`)
      }
      plate(`board.${row.name}.rail`, B, rect(-16.4, 16.4, row.v + 3, row.v + 3.8), 1.8, 2.3, { material: 'steel', bevel: 0 })
      const group = T.group(row.name, { parent: root, slide: { direction: U, travel: 22 } })
      const r = row.v
      plate(`board.${row.name}.rider`, B, [[-12.8, r + 4.5], [-9.2, r + 4.5], [-9.2, r + 2.9], [-11, r + 2.05], [-12.8, r + 2.9]], 2.3, 3.5, {
        group, material: 'brass', lit: row.name === 'seen', tone: 'hi', bevel: 0.2,
        details: { dots: [{ at: [3.5, -11, r + 3.7], normal: [0, 0, 1], size: 0.5 }] },
      })
    }
    plate('board.clip', B, rect(-7, 7, 9.8, 12.6), 1.6, 2.6, { material: 'gunmetal', bevel: 0.3 })
    plate('board.clip.bar', B, rect(-5, 5, 10.4, 12), 2.6, 3.4, { material: 'brass', bevel: 0.2, details: { dots: [[-3.6, 11.2], [3.6, 11.2]].map(([u, v]) => ({ at: [3.4, u, v], normal: [0, 0, 1], size: 0.45 })) } })
    const hex = Array.from({ length: 6 }, (_, i) => [0.8 * Math.cos(i * 60 * D2R), 0.8 * Math.sin(i * 60 * D2R)])
    const pencilAt = at(1.6 + 0.8 * Math.cos(30 * D2R), 0, -12)
    plate('board.pencil', { o: pencilAt, a: B.u, u: B.v, v: [0, 0, 1] }, hex, -14, 5, { material: 'brass', bevel: 0 })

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
