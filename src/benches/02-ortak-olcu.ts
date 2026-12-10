// "Kendin dene" scenes of chapter 2. Contract: README.md, "Kendin dene sahneleri".
import { MeshStandardMaterial, type Mesh } from 'three'
import type { BenchExhibit } from '../exhibits/kit'
import { bolt, colors as c, dial, mount, rail, ruler as rulerModel, table } from '../exhibits/mechanical'

function own(mesh: Mesh) {
  mesh.material = (mesh.material as MeshStandardMaterial).clone()
  return mesh.material as MeshStandardMaterial
}

const straightedge: BenchExhibit = k => {
  k.part('tezgah')
  table(k)
  mount(k, -.65, -.2, 6.65, 2.71)
  k.part('kagit')
  k.box(-.65, .589, -.2, 6.46, .075, 2.47, c.cream)
  k.part('dayanak')
  rail(k, -.65, -1.62, 6.62, .62)
  k.part('pim')
  for (const x of [-3.52, 2.27]) {
    k.cylinder(x, .754, -.18, .088, .12, .34, c.brass, undefined, 16)
    bolt(k, x, .70, -1.36)
  }
  k.part('cita')
  const board = k.group(-.625, .76, -.18)
  const slices = Array.from({ length: 23 }, (_, i) => k.box(i * .25 - 2.75, 0, -.24, .269, .18, .54, i % 5 ? c.wood : c.edge, board))
  const trace = (color: string) => Array.from({ length: 22 }, () => k.box(0, .636, 0, 1, .017, .045, color))
  k.part('iz-1')
  const first = trace(c.green)
  k.part('iz-2')
  const second = trace(c.red)
  // The gap between the two traces at mid-length, read on the dial; the notebook shows what was written.
  k.part('gosterge')
  const gauge = dial(k, 3.42, 1.71, -.12, 'mm')
  mount(k, 3.42, -.26, 1.28, 1.27)
  k.part('aralik')
  const gapMark = k.group(-.625, .66, -.18)
  const gapBar = k.box(0, 0, 0, .06, .09, 1, c.copper, gapMark)
  k.part('defter')
  const notebook = k.group(1.25, .62, 1.45)
  k.box(0, 0, 0, 2.2, .06, .85, c.oak, notebook)
  k.box(0, .04, 0, 2.05, .03, .72, c.cream, notebook)
  const written = k.sign(1.25, 1.2, 1.55, .4)
  return view => {
    const [bend, turned, record] = view.shown
    const bow = bend * .09
    // After drawing, the stick is set back from its traces so both lines stay in view.
    board.rotation.x = Math.PI * turned
    board.position.y = .76 + Math.sin(Math.PI * turned) * .55
    board.position.z = -.98
    const curve = (x: number) => bow * (1 - (x / 2.75) ** 2)
    for (const [i, slice] of slices.entries()) {
      const x = i * .25 - 2.75
      slice.position.z = -.24 + curve(x)
      slice.rotation.y = -Math.atan2(curve(x + .1) - curve(x - .1), .2)
    }
    for (const [index, pieces] of [first, second].entries()) {
      for (const [i, piece] of pieces.entries()) {
        const x1 = i * .25 - 2.75, x2 = x1 + .25
        const side = index ? -1 : 1
        const z1 = -.18 + curve(x1) * side, z2 = -.18 + curve(x2) * side
        piece.position.set((x1 + x2) / 2 - .625, .636, (z1 + z2) / 2)
        piece.scale.x = Math.hypot(x2 - x1, z2 - z1) + .008
        piece.rotation.y = -Math.atan2(z2 - z1, x2 - x1)
        piece.visible = !index || view.values[1] > 0 && view.progress[1] > .95
      }
    }
    const both = view.values[1] > 0
    gapMark.visible = both && bow > .001
    gapBar.scale.z = Math.max(.01, 2 * bow)
    gauge(both ? Math.min(8, bend * 2) : 0)
    written.set('DEFTER · ' + Math.round(record) + ' mm', view.solved > .5 ? 'good' : 'note')
  }
}

const ruler: BenchExhibit = k => {
  k.part('tezgah')
  table(k, c.walnut)
  mount(k, 0, -.15, 7.6, 3.06)
  for (const z of [-1.86, 1.39]) rail(k, 0, z, 7.66)
  k.part('ana')
  rulerModel(k, -3.17, -.85, c.greenLight)
  k.part('kopya')
  const copy = rulerModel(k, -3.17, .1, c.bright)
  // Two guide lines through the reference's 0 and 50 mm marks.
  k.part('hiza')
  const zeroLine = k.box(-3.17, .78, -.35, .03, .03, 1.2, c.green)
  const fiftyLine = k.box(1.83, .78, -.35, .03, .03, 1.2, c.green)
  own(zeroLine); own(fiftyLine)
  k.part('isaret')
  const zeroDot = k.sphere(-3.17, .8, .38, .07, c.red)
  const fiveDot = k.sphere(1.83, .8, .38, .07, c.red)
  k.part('tutamak')
  const handle = k.group(-2.41, .88, .72)
  k.box(0, -.11, 0, .56, .18, .36, c.steel, handle)
  k.cylinder(0, .03, 0, .21, .19, .24, c.brass, handle, 13)
  k.assign('ana', k.label('ANA CETVEL', -.66, 1.22, -1.45, 1.92))
  k.assign('kopya', k.label('KOPYA', -.78, .79, 1.65, 1.2))
  k.part('tezgah')
  const notebook = k.sign(2.45, 1.35, 1.75, .4)
  const records = ['Hata yok', 'Sıfır kayması', 'Aralık hatası', 'İkisi de']
  return view => {
    const [offset, spacing] = view.shown
    const pitch = spacing / 10
    const shift = offset / 10
    copy.group.position.x = -3.17 + shift
    for (const [i, mark] of copy.ticks.entries()) {
      mark.position.x = i / 4 * pitch
      mark.visible = mark.position.x < 5.2
    }
    for (const [i, label] of copy.labels.entries()) label.position.x = i * pitch
    handle.position.x = -2.41 + shift
    zeroDot.position.x = -3.17 + shift
    fiveDot.position.x = -3.17 + shift + 5 * pitch
    const zeroOk = Math.abs(view.values[0]) < .01, fiftyOk = view.values[0] + 5 * view.values[1] === 50
    ;(zeroLine.material as MeshStandardMaterial).color.set(zeroOk ? c.greenLight : c.red)
    ;(fiftyLine.material as MeshStandardMaterial).color.set(fiftyOk ? c.greenLight : c.red)
    notebook.set('DEFTER · ' + records[view.values[2]], view.solved > .5 ? 'good' : 'note')
  }
}

const area: BenchExhibit = k => {
  k.part('tezgah')
  table(k, c.wood)
  const pitch = .48
  const x0 = -3.2, z0 = -1.95
  mount(k, x0 + 4 * pitch - .1, z0 + 4 * pitch - .1, 8 * pitch + .55, 8 * pitch + .55)
  // Faint outline of every square metre the dials can reach.
  k.part('izgara')
  for (let i = 0; i <= 8; i++) {
    k.box(x0 + i * pitch, .69, z0 + 4 * pitch, .012, .01, 8 * pitch, c.greenDark)
    k.box(x0 + 4 * pitch, .69, z0 + i * pitch, 8 * pitch, .01, .012, c.greenDark)
  }
  k.part('uzunluk')
  const base = k.group(x0, .72, z0)
  // The carpenter's square along the two measured edges.
  const armX = k.box(0, 0, -.2, 1, .14, .26, c.brass, base)
  k.part('genislik')
  const armZ = k.box(-.2, 0, 0, .26, .14, 1, c.brass, base)
  k.part('karolar')
  const tiles = Array.from({ length: 64 }, (_, i) => {
    const tile = k.box((i % 8 + .5) * pitch, -.02, (Math.floor(i / 8) + .5) * pitch, pitch - .05, .06, pitch - .05, c.greenLight, base)
    return { tile, x: i % 8, z: Math.floor(i / 8), color: own(tile) }
  })
  k.part('uzunluk')
  const lengthSign = k.sign(0, 0, 0, .34)
  k.part('genislik')
  const widthSign = k.sign(0, 0, 0, .34)
  k.part('karolar')
  const total = k.sign(2.45, 1.6, .3, .46)
  return view => {
    const [length, width] = view.shown
    armX.scale.x = length * pitch + .2
    armX.position.x = length * pitch / 2 - .1
    armZ.scale.z = width * pitch + .2
    armZ.position.z = width * pitch / 2 - .1
    for (const { tile, x, z, color } of tiles) {
      const inside = Math.max(0, Math.min(1, length - x)) * Math.max(0, Math.min(1, width - z))
      tile.visible = inside > .02
      tile.scale.set((pitch - .05) * inside, .06, (pitch - .05) * inside)
      color.color.set(view.solved > .5 ? c.green : (x + z) % 2 ? c.greenLight : c.cream)
    }
    const [a, b] = view.values
    lengthSign.sprite.position.set(x0 + length * pitch / 2, 1.15, z0 - .5)
    widthSign.sprite.position.set(x0 - .65, 1.15, z0 + width * pitch / 2)
    lengthSign.set(a + ' m')
    widthSign.set(b + ' m')
    total.set(a + ' m × ' + b + ' m = ' + a * b + ' m²', view.solved > .5 ? 'good' : 'plain')
  }
}

const fit: BenchExhibit = k => {
  k.part('tezgah')
  table(k, c.wood)
  mount(k, .1, 0, 7.91, 3.32)
  k.part('tezgah')
  rail(k, .08, -1.26, 7.4)
  rail(k, .08, 1.22, 7.4)
  k.part('mastar')
  const unit = .071
  const gap = 22 * unit
  for (const side of [-1, 1]) {
    const z = side * (gap / 2 + .237)
    // Low gauge walls, so the pieces stay in view inside the slot.
    k.box(1.16, .72, z, 2.65, .3, .46, c.green)
    k.box(1.18, .9, z, 2.61, .06, .46, c.steel)
    for (const x of [.09, .70, 1.54, 2.18]) bolt(k, x, .94, z)
  }
  k.part('dayama')
  k.box(2.64, .76, 0, .26, .36, 2.46, c.greenDark)
  k.part('mastar')
  k.label('MASTAR · 22 mm', 2.75, 1.45, 1.05, 1.9)
  // Each piece waits in front of the gauge, enters it when narrow enough and is marked by the result.
  const piece = (tint: string, name: string) => {
    const group = k.group(-2.4, .592, 0)
    const body = k.box(0, .12, 0, 1.05, .25, gap, tint, group)
    k.label(name, 0, .55, 0, .44, group)
    const flag = k.box(0, .38, gap / 2 + .12, .18, .18, .06, c.red, group)
    const state = own(flag)
    return { group, body, flag: state, marker: flag }
  }
  k.part('parca-1')
  const first = piece(c.edge, '1')
  const firstSign = k.sign(0, 1.2, 1.6, .4)
  k.part('parca-2')
  const pieces = [first, piece(c.greenLight, '2')]
  // The first sign stands in front of the gauge and the second behind it, so they never cover each other.
  const signs = [firstSign, k.sign(0, 1.2, -1.75, .4)]
  return view => {
    pieces.forEach(({ group, body, flag, marker }, index) => {
      const width = view.shown[index]
      const exact = view.values[index]
      const seat = index ? 1.9 : .55
      const wait = index ? -1.35 : -2.75
      const to = exact <= 22 ? seat : wait
      const from = view.from[index] <= 22 ? seat : wait
      group.position.x = from + (to - from) * view.progress[index]
      // A narrow piece rests against one wall; the open gap on the other side is the play.
      group.position.z = exact < 21 ? (gap - width * unit) / 2 : 0
      body.scale.z = width * unit
      const ok = exact >= 21 && exact <= 22
      marker.visible = exact !== view.from[index] ? view.progress[index] > .95 : true
      flag.color.set(ok ? c.greenLight : c.red)
      signs[index].sprite.position.x = group.position.x
      signs[index].set((index ? '2' : '1') + ' · ' + exact + ' mm · ' + (exact > 22 ? 'girmiyor' : exact < 21 ? 'oynuyor' : 'oturuyor'), ok ? 'good' : 'bad')
    })
  }
}

export default {
  'ortak-olcu/malzeme': straightedge,
  'ortak-olcu/cetvel': ruler,
  'ortak-olcu/gonye': area,
  'ortak-olcu/mastarla-kopyala': fit,
} satisfies Record<string, BenchExhibit>
