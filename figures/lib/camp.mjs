/*
 * Camp diorama builder shared by ilk-72-saat/barinak (practice map) and ilk-72-saat/ilk-gece (transfer map).
 *
 * Concept: a terrain model on a turntable. Six pads (A..F) stand at the heights of the map's sites, a
 * stream runs between the two rows, and four pieces wait on a tray at the front: a tent (barınak), two
 * closed water cans (içme suyu), a waste bin with a marker (atık) and an exit sign (çıkış). Choosing a
 * site lifts the piece off the tray, carries it above the diorama and sets it on the pad. Rain raises the
 * float of the rain gauge and floods the low pads (they take the water tint). The lit part is the exit
 * arrow: an exit that keeps working in rain is what the quest is about.
 *
 * Parts (base / structure / mechanism / controls / subject), for one map:
 *   base (8): platter, tray, stream slab, 3 stream stones, 2 bank strips
 *   structure (6 + extras): six pads; trail stones (3 per trail site); rocks beside a poor-shelter site
 *   mechanism (4): rain gauge float (slide `rain`), and the four free pieces' bases
 *   controls (4): rain gauge foot, tube, scale plate, cap
 *   subject (17): tent floor, tent body, door flap, ridge pole, two pegs; two water cans, two caps,
 *                 carry bar; waste bin, lid, marker post, marker flag; exit post, exit arrow, exit base
 * Totals are printed by `npm run figures` (practice 44 parts, transfer 45 parts).
 */
import { figure } from './figure.mjs'
import { LEVELS, OFFSET, PAD, SITES, TRAY, padCenter, padTop, restAnchor } from './camp-drive.ts'

const D2R = Math.PI / 180

/** Stroke glyphs for the pad letters, 3 wide and 4 tall, y up. */
const GLYPH = {
  A: 'M0 0L1.5 4L3 0M0.6 1.6H2.4',
  B: 'M0 0V4H2L3 3.4V2.6L2 2H0M2 2L3 1.4V0.6L2 0H0',
  C: 'M3 0H0V4H3',
  D: 'M0 0V4H2L3 3V1L2 0Z',
  E: 'M3 0H0V4H3M0 2H2',
  F: 'M0 0V4H3M0 2H2',
}

export function campFigure({ id, bench, map, title, label, drive, drivePath, trails, poor }) {
  return figure({
    id,
    bench,
    title,
    label,
    radius: 54,
    tall: 40,
    azimuth: 38,
    elevation: 32,
    drive,
    drivePath,
    parts(ctx) {
      const { T, root, top, box, poly, lines } = ctx
      const levels = LEVELS[map]

      // The tray at the front holds the pieces before they are placed.
      box('tray', { x: -24, y: TRAY.y - 5, w: 48, d: 10, r: 1 }, top, TRAY.top - top, { tone: 'lo', bevel: 0, details: { seams: [top + 0.8] } })

      // The stream between the rows, with its banks and a few stones in the water.
      const stream = poly('water.stream', [[-46, -3], [46, -3], [46, 3], [-46, 3]], top, 0.6, { tone: 'lo', bevel: 0 })
      lines(stream, [0, 0, top + 0.6], [1, 0, 0], [0, 1, 0], [-34, -12, 10, 30].map((x, i) => `<path class="iso-line" data-tone="faint" data-free="" d="M${x} ${(i % 2 ? 1 : -1.2)}h${6 + (i % 3) * 2}"/>`).join(''))
      for (const [i, x] of [-20, 6, 22].entries()) {
        poly('stone.' + i, [[x, -1.6], [x + 2.4, -1.8], [x + 3, 0.2], [x + 1.2, 1.4], [x - 0.4, 0.6]], top + 0.6, 0.8, { tone: 'mid', bevel: 0 })
      }

      // Six pads at the site heights. Low pads (level 0) carry `.low` in their name: the stage tints them in rain.
      SITES.forEach((site, i) => {
        const [cx, cy] = padCenter(i)
        const z1 = padTop(levels[i])
        const name = 'pad.' + site + (levels[i] === 0 ? '.low' : '')
        const gravel = Array.from({ length: 7 }, (_, j) => ({ at: [z1, cx - 9 + ((j * 7) % 19), cy - 8 + ((j * 11) % 17)], normal: [0, 0, 1], size: 0.32, tone: 'lo' }))
          .filter(({ at: [, x, y] }) => Math.abs(x - cx - 9.5) > 2.2 || Math.abs(y - cy - 5) > 2.6)
        // An octagon, so no side face is long enough to pop into view as the table turns.
        const w = PAD.w / 2
        const h = PAD.d / 2
        const plan = [[-w + 5, -h], [w - 5, -h], [w, -h + 5], [w, h - 5], [w - 5, h], [-w + 5, h], [-w, h - 5], [-w, -h + 5]].map(([x, y]) => [cx + x, cy + y])
        const pad = poly(name, plan, top, z1 - top, {
          tone: levels[i] >= 2 ? 'hi' : 'mid', bevel: 0, details: { seams: levels[i] >= 1 ? [z1 - 1.4] : [], dots: gravel },
        })
        lines(pad, [cx + 8.3, cy + 6.6, z1], [0.8, 0, 0], [0, -0.8, 0], `<path class="iso-line" data-tone="lo" d="${GLYPH[site]}"/>`)
      })

      // A trail site gets three stepping stones toward the rim; a poor-shelter site gets two rocks.
      for (const site of trails) {
        const i = SITES.indexOf(site)
        const [cx, cy] = padCenter(i)
        const out = cx === 0 ? [0, Math.sign(cy)] : [Math.sign(cx), 0]
        for (let j = 0; j < 3; j++) {
          const d = (out[0] ? PAD.w : PAD.d) / 2 + 2.4 + j * 3.4
          const x = cx + out[0] * d + (out[1] ? (j % 2 ? 1.4 : -1.4) : 0)
          const y = cy + out[1] * d + (out[0] ? (j % 2 ? 1.6 : -1.6) : 0)
          poly('trail.' + site + '.' + j, [[x - 1.3, y - 1], [x + 1.2, y - 1.2], [x + 1.4, y + 0.9], [x - 1, y + 1.2]], top, 0.6, { tone: 'mid', bevel: 0 })
        }
      }
      for (const site of poor) {
        const i = SITES.indexOf(site)
        const [cx, cy] = padCenter(i)
        const y = cy - PAD.d / 2 - 0.2
        poly('rock.' + site + '.0', [[cx - 8, y], [cx - 1, y], [cx - 2, y - 3.4], [cx - 6.4, y - 3.8]], top, padTop(levels[i]) - top + 5, { tone: 'mid', bevel: 0 })
        poly('rock.' + site + '.1', [[cx + 1, y], [cx + 9, y], [cx + 7.6, y - 3.2], [cx + 2.4, y - 3]], top, padTop(levels[i]) - top + 3.4, { tone: 'lo', bevel: 0 })
      }

      // The rain gauge at the right: a foot, a tube, a scale plate and a brass float that rises in rain.
      const G0 = [47, -6]
      box('gauge.foot', { x: G0[0] - 2.5, y: G0[1] - 2.5, w: 5, d: 5, r: 0.6 }, top, 1.6, { tone: 'lo' })
      box('gauge.tube', { x: G0[0] - 1, y: G0[1] - 1, w: 2, d: 2, r: 0.3 }, top + 1.6, 18, { material: 'steel', bevel: 0.2 })
      const plate = box('gauge.scale', { x: G0[0] - 1.6, y: G0[1] + 1, w: 3.2, d: 0.5, r: 0.1 }, top + 3, 15, { material: 'gunmetal', bevel: 0 })
      const ticks = Array.from({ length: 8 }, (_, j) => `M0 ${(j * 2).toFixed(1)}H${j % 2 ? 1 : 2}`).join('')
      lines(plate, [G0[0] - 1.6, G0[1] + 1.5, top + 3.6], [1, 0, 0], [0, 0, 1], `<path class="iso-line" data-tone="hi" d="${ticks}"/>`)
      box('gauge.cap', { x: G0[0] - 1.6, y: G0[1] - 1.6, w: 3.2, d: 3.2, r: 0.5 }, top + 19.6, 1, { material: 'gunmetal' })
      const rain = T.group('rain', { parent: root, slide: { direction: [0, 0, 1], travel: 13 } })
      box('gauge.float', { x: G0[0] - 1.8, y: G0[1] + 1.5, w: 3.6, d: 1.2, r: 0.2 }, top + 3, 1.2, { group: rain, material: 'brass', tone: 'hi' })
      void D2R

      // The pieces, each a free group built on its tray slot.
      const piece = (role) => {
        const group = T.group(role, { parent: root, free: { origin: restAnchor(role) } })
        const [ax, ay, az] = restAnchor(role)
        return { group, c: [ax + OFFSET[role][0], ay + OFFSET[role][1]], z: az }
      }
      {
        const { group, c, z } = piece('shelter')
        box('shelter.floor', { x: c[0] - 5, y: c[1] - 4.5, w: 10, d: 9, r: 0.4 }, z, 0.6, { group, material: 'rubber', bevel: 0 })
        const F = { o: [c[0] - 4.6, c[1], z + 0.6], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }
        ctx.plate('shelter.body', F, [[-3.6, 0], [3.6, 0], [0.5, 6.4], [-0.5, 6.4]], 0, 9.2, { group, tone: 'hi', bevel: 0 })
        ctx.plate('shelter.door', F, [[-2, 0], [2, 0], [0.3, 4], [-0.3, 4]], 9.2, 9.5, { group, material: 'rubber', bevel: 0 })
        ctx.plate('shelter.ridge', F, [[-0.5, 6.4], [0.5, 6.4], [0.5, 7], [-0.5, 7]], -0.4, 9.6, { group, material: 'brass', bevel: 0 })
        for (const [j, dx] of [-3.6, 3.6].entries()) box('shelter.peg.' + j, { x: c[0] + dx - 0.4, y: c[1] + 4, w: 0.8, d: 0.45, r: 0.1 }, z + 0.6, 1.4, { group, material: 'steel', bevel: 0 })
      }
      {
        const { group, c, z } = piece('water')
        for (const [j, dx] of [-1.8, 1.8].entries()) {
          box('water.can.' + j, { x: c[0] + dx - 1.6, y: c[1] - 2, w: 3.2, d: 4, r: 0.5 }, z, 5.4, { group, material: 'steel', tone: 'hi', bevel: 0.2, details: { seams: [z + 2.7] } })
          box('water.cap.' + j, { x: c[0] + dx - 0.7, y: c[1] - 1.4, w: 1.4, d: 1.4, r: 0.3 }, z + 5.4, 0.8, { group, material: 'gunmetal', bevel: 0 })
        }
        box('water.bar', { x: c[0] - 3.2, y: c[1] + 0.6, w: 6.4, d: 0.8, r: 0.2 }, z + 5.4, 0.8, { group, material: 'brass', bevel: 0 })
      }
      {
        const { group, c, z } = piece('waste')
        box('waste.bin', { x: c[0] - 1.5, y: c[1] - 1.5, w: 3, d: 3, r: 0.4 }, z, 3.4, { group, material: 'gunmetal', bevel: 0.2 })
        box('waste.lid', { x: c[0] - 1.5, y: c[1] - 1.5, w: 3, d: 3, r: 0.4 }, z + 3.4, 0.5, { group, material: 'rubber', bevel: 0 })
        box('waste.post', { x: c[0] + 1.5, y: c[1] - 0.3, w: 0.6, d: 0.6, r: 0.1 }, z, 8.6, { group, material: 'steel', bevel: 0 })
        ctx.plate('waste.flag', { o: [c[0] + 1.8, c[1] + 0.08, z], a: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] }, [[0.3, 6], [3.4, 6.6], [0.3, 8.4]], 0, 0.16, { group, material: 'rubber', bevel: 0 })
      }
      {
        const { group, c, z } = piece('exit')
        box('exit.base', { x: c[0] - 1.5, y: c[1] - 1.5, w: 3, d: 3, r: 0.4 }, z, 1, { group, material: 'gunmetal', bevel: 0 })
        box('exit.post', { x: c[0] - 0.4, y: c[1] - 0.4, w: 0.8, d: 0.8, r: 0.1 }, z + 1, 8, { group, material: 'steel', bevel: 0 })
        ctx.plate('exit.arrow', { o: [c[0], c[1] - 0.4, z], a: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] }, [[-2.6, 6.2], [1.4, 6.2], [3, 7.3], [1.4, 8.4], [-2.6, 8.4]], 0, 0.5, { group, material: 'brass', lit: true, tone: 'hi', bevel: 0 })
      }
      return {}
    },
  })
}
