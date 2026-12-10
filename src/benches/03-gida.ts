// "Kendin dene" scenes of chapter 3. Contract: README.md, "Kendin dene sahneleri".
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshStandardMaterial, type Object3D } from 'three'
import type { BenchExhibit } from '../exhibits/kit'
import { aqua, bark, board, brass, crate, cyan, dark, grass, leafCluster, mint, plotFrame, red, soil, steel, tube, weighing, wood } from '../exhibits/field'

/** Gives every mesh under `root` drawn in `color` one new material, so that part can change colour alone. */
function recolor(root: Object3D, color: string) {
  const material = new MeshStandardMaterial({ color, roughness: .57, metalness: .12 })
  root.traverse(node => {
    const mesh = node as Mesh
    if ((mesh.material as MeshStandardMaterial | undefined)?.color?.getHexString?.() === color.slice(1)) mesh.material = material
  })
  return material
}

const plots: BenchExhibit = k => {
  k.part('tahta')
  board(k, 9.27, 4.42, .28, '#83543d')
  k.part('parsel-a')
  const a = plotFrame(k, -2.26)
  k.label('PARSEL A', 0, 1.08, 1.36, 1.33, a.g)
  k.part('parsel-b')
  const b = plotFrame(k, 2.26)
  k.label('PARSEL B', 0, 1.08, 1.36, 1.33, b.g)
  const leaves = recolor(b.g, grass)
  k.part('ortu')
  const roof = k.group(0, .04, 0, b.g)
  for (const x of [-1.53, -.51, .51, 1.53]) {
    tube(k, [[x, .46, -1.35], [x, 1, -1.15], [x, 1.4, -.47], [x, 1.51, 0], [x, 1.4, .47], [x, 1, 1.17], [x, .46, 1.35]], .022, steel, roof)
  }
  const cloth = new BufferGeometry()
  const points: number[] = []
  for (const x of [-1.57, 1.57]) for (let i = 0; i <= 12; i++) {
    const t = Math.PI * i / 12
    points.push(x, .5 + 1.04 * Math.sin(t), -1.35 * Math.cos(t))
  }
  const faces: number[] = []
  for (let i = 0; i < 12; i++) faces.push(i, i + 1, i + 13, i + 1, i + 14, i + 13)
  cloth.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  cloth.setIndex(faces)
  cloth.computeVertexNormals()
  roof.add(new Mesh(cloth, new MeshStandardMaterial({ color: '#e7d8a2', side: DoubleSide, transparent: true, opacity: .34, depthWrite: false, roughness: .9 })))
  // A watering can over B pours a different amount when the water differs. It hangs on a stand behind the
  // parcel: a post on the board and an arm that is the can's pivot, so every pour tips the same can the same way.
  k.part('kova')
  k.box(1.55, 1.4, -1.86, .12, 1.9, .12, bark)
  k.rod([1.55, 2.35, -1.92], [1.55, 2.35, -.4], .04, steel)
  const can = k.group(1.55, 2.35, -.4)
  k.cylinder(0, 0, 0, .28, .32, .5, steel, can, 14)
  k.rod([.25, -.1, 0], [.75, .12, 0], .045, steel, can)
  const drops = Array.from({ length: 7 }, (_, i) => k.sphere(.8 + (i % 3) * .08, -.25 - i * .22, (i % 2) * .1 - .05, .05, cyan, can))
  k.part('parsel-b')
  const seedTag = k.sign(2.26, 1.85, 1.2, .34)
  k.part('tahta')
  const verdict = k.sign(0, 2.95, -.3, .4)
  k.assign('nem', a.moisture, b.moisture)
  return view => {
    const [cover, water, seed] = view.shown
    roof.scale.set(1, Math.max(.02, cover), 1)
    roof.visible = cover > .02
    a.moisture.scale.x = 1.4
    b.moisture.scale.x = 1.4 + .55 * water
    can.visible = water > .05
    can.rotation.z = -.35 * water
    drops.forEach(drop => { drop.visible = water > .5 })
    leaves.color.set(seed > .5 ? '#c3a347' : grass)
    seedTag.set(view.values[2] ? 'BAŞKA PARTİ' : '')
    const names = [view.values[0] && 'örtü', view.values[1] && 'su', view.values[2] && 'tohum'].filter(Boolean) as string[]
    verdict.set(!names.length ? 'FARK YOK' : 'FARK · ' + names.join(' + '), names.length === 1 ? (view.solved > .5 ? 'good' : 'plain') : names.length ? 'bad' : 'plain')
  }
}

const seeds: BenchExhibit = k => {
  k.part('tahta')
  board(k, 9.3, 4.56, .27, '#77513d')
  k.part('tepsi')
  k.box(0, .54, 0, 7.62, .23, 3.97, steel)
  k.box(0, .65, 0, 7.31, .035, 3.69, '#48634f')
  const cells = Array.from({ length: 30 }, (_, i) => {
    const x = -3.05 + (i % 6) * 1.22
    const z = -1.5 + Math.floor(i / 6) * .75
    k.part('gozler')
    const g = k.group(x, .67, z)
    k.cylinder(0, .036, 0, .34, .31, .075, steel, g, 12)
    k.cylinder(0, .08, 0, .28, .28, .034, '#675340', g, 12)
    k.part('tohumlar')
    const seed = k.sphere(.026, .119, .004, .081, brass, g)
    seed.scale.set(.127, .05, .085)
    k.part('fideler')
    const growth = leafCluster(k, 0, .105, 0, .95, grass, g)
    return { g, seed, growth }
  })
  // Seedlings counted beyond the seeds in the tray have nowhere to come from.
  k.part('fazla')
  const extra = Array.from({ length: 6 }, (_, i) => {
    const g = k.group(4.05, .55, -1.6 + i * .62)
    leafCluster(k, 0, 0, 0, .8, red, g)
    return g
  })
  k.part('tahta')
  const count = k.sign(0, 2.25, -1.6, .4)
  return view => {
    const [seeded, emerged] = view.shown
    for (const [i, { g, seed, growth }] of cells.entries()) {
      g.visible = i < Math.ceil(seeded)
      seed.visible = true
      const grown = Math.max(0, Math.min(1, Math.min(emerged, seeded) - i))
      growth.visible = grown > .02
      growth.scale.setScalar(Math.max(.02, grown))
    }
    const over = Math.max(0, view.values[1] - view.values[0])
    extra.forEach((g, i) => { g.visible = i < over })
    const [s, e] = view.values
    count.set(e > s ? e + ' fide > ' + s + ' tohum' : e + ' / ' + s + ' · %' + (Math.round(e / s * 1000) / 10).toLocaleString('tr-TR'),
      e > s ? 'bad' : view.solved > .5 ? 'good' : 'plain')
  }
}

const batches: BenchExhibit = k => {
  k.part('tahta')
  board(k, 9.33, 4.36, .27)
  k.part('raf')
  const rack = k.group(2.72, .43, -.53)
  for (const x of [-1.2, 1.2]) for (const z of [-1.05, 1.05]) {
    k.box(x, 1.68, z, .1, 3.35, .113, bark, rack)
    k.box(x, .08, z, .25, .15, .25, dark, rack)
  }
  for (const y of [.31, 1.63]) for (let i = 0; i < 7; i++) k.box(0, y, -.9 + i * .296, 2.39, .1, .274, wood, rack)
  k.label('TOHUMLUK RAFI', 0, 3.6, 0, 1.9, rack)
  k.part('tezgah')
  const stands = k.group(-2.2, .43, -.35)
  k.box(0, .69, 0, 4.2, .12, 1.92, wood, stands)
  for (const x of [-1.95, 1.95]) for (const z of [-.83, .83]) k.box(x, .31, z, .12, .62, .13, bark, stands)
  k.label('TÜKETİM TEZGÂHI', 0, .2, 1.1, 2.0, stands)
  k.part('sol-kap')
  const food = crate(k, 'SOL KAP', wood, 0)
  food.g.position.set(-3.2, 1.18, -.5)
  const foodTag = k.sign(0, 1.55, .3, .42, food.g)
  k.part('sag-kap')
  const seed = crate(k, 'SAĞ KAP', grass, 0)
  const seedTag = k.sign(0, 1.55, .3, .42, seed.g)
  const halo = k.cylinder(0, -.02, 0, 1.05, 1.05, .03, mint, seed.g, 28)
  k.assign('kapaklar', food.lid, seed.lid)
  return view => {
    const [labels, , open] = view.values
    const [x, y, z] = [-1.2 + (2.73 + 1.2) * view.shown[1], 1.18 + (2.12 - 1.18) * view.shown[1], -.5]
    seed.g.position.set(x, y + .45 * Math.sin(Math.PI * view.shown[1]) * (view.progress[1] < 1 ? 1 : 0), z)
    foodTag.set(labels ? '12 AĞUSTOS' : '', 'note')
    seedTag.set(labels ? '15 AĞUSTOS' : '', 'note')
    const lid = (value: number) => value === open ? 1 : 0
    const opening = (value: number) => lid(value) * (open === view.from[2] ? 1 : view.progress[2]) +
      (view.from[2] === value && open !== value ? 1 - view.progress[2] : 0)
    food.lid.rotation.x = -.85 * opening(1)
    seed.lid.rotation.x = -.85 * opening(2)
    halo.visible = view.solved > .5
  }
}

const shares: BenchExhibit = k => {
  k.part('tahta')
  board(k, 9.43, 3.82, .28, '#77513d')
  const total = k.sign(0, 3.05, -1.0, .4)
  const parts = ['tohumluk', 'kayip', 'tuketim']
  const signs = [-2.84, 0, 2.84].map((x, i) => { k.part(parts[i]); return k.sign(x, 2.35, -.1, .34) })
  k.part('tohumluk')
  const seed = weighing(k, -2.84, 'TOHUMLUK', 0, brass)
  k.part('kayip')
  const waste = weighing(k, 0, 'KAYIP', 0, soil)
  k.part('tuketim')
  const food = weighing(k, 2.84, 'TÜKETİM', 0, grass)
  // The 30 kg mark is a bar on two posts that stand on the board beside the consumption scale.
  k.part('esik')
  k.box(2.84, 2.0, .7, 2.3, .04, .04, aqua)
  for (const x of [1.72, 3.96]) k.box(x, 1.225, .7, .06, 1.55, .06, aqua)
  k.label('EN AZ 30 kg', 4.0, 2.0, .7, 1.2)
  return view => {
    const [all, kept, lost] = view.shown
    seed(kept)
    waste(lost)
    food(Math.max(0, all - kept - lost))
    const [t, s, l] = view.values
    const rest = t - s - l
    signs[0].set(s + ' kg')
    signs[1].set(l + ' kg')
    signs[2].set(rest + ' kg', rest < 0 ? 'bad' : rest === 30 && view.solved > .5 ? 'good' : rest < 30 ? 'bad' : 'plain')
    total.set('HASAT ' + t + ' kg')
  }
}

export default {
  'gida-depo/toprak': plots,
  'gida-depo/cikis-orani': seeds,
  'gida-depo/parti': batches,
  'gida-depo/stok-ve-tohum': shares,
} satisfies Record<string, BenchExhibit>
