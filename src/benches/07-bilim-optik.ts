// "Kendin dene" scenes of chapter 7. Contract: README.md, "Kendin dene sahneleri".
import { MeshStandardMaterial, type Mesh, type Object3D } from 'three'
import type { BenchExhibit } from '../exhibits/kit'
import { image } from '../labs'
import { base, brass, canvasPanel, folder, frame, glassLens, iron, opticalRails, paper, ray, red, sampleCup, stand, terminal } from '../exhibits/science'

type Point = [number, number, number]
const text = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })
const fmt = (value: number) => (value < 0 ? '−' : '') + text.format(Math.abs(value))
const signed = (value: number) => (value > 0 ? '+' : value < 0 ? '−' : '') + fmt(Math.abs(value))
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Gives the meshes under `root` drawn in `color` one material of their own, so that part can change colour alone. */
function recolor(root: Object3D, color: string) {
  let material: MeshStandardMaterial | undefined
  root.traverse(node => {
    const mesh = node as Mesh
    const current = mesh.material as MeshStandardMaterial | undefined
    if (current?.color?.getHexString?.() !== color.slice(1)) return
    material ??= current.clone()
    mesh.material = material
  })
  return material!
}
function own(mesh: Mesh) {
  mesh.material = (mesh.material as MeshStandardMaterial).clone()
  return mesh.material as MeshStandardMaterial
}

// Two equal cups; the second one differs by the reader's choices. A stopwatch in front of each cup shows the time measured.
const experiment: BenchExhibit = k => {
  k.part('masa')
  base(k, 3.48)
  k.part('kap')
  const left = sampleCup(k, -2.45, -.1), right = sampleCup(k, .9, -.1)
  left.wrap.visible = false
  // The sleeve and the two thermometers are parts of their own; the rest of each cup stays with it.
  k.assign('yalitim', right.wrap)
  k.assign('termometre', left.bar.parent!, right.bar.parent!)
  const water = recolor(right.wrap.parent!, '#508f91')
  k.part('termometre')
  const marks = [left, right].map(cup => {
    const mark = k.box(.11, .85, .14, .13, .035, .05, brass, cup.bar.parent!)
    return mark
  })
  k.part('saat')
  const watches = [-2.45, .9].map(x => {
    const watch = k.group(x - .62, .92, 1.25)
    watch.rotation.x = Math.PI / 2
    // Turned to face the reader: local +y points at the reader, local −z points up.
    k.cylinder(0, 0, 0, .34, .34, .1, iron, watch, 28)
    k.cylinder(0, .06, 0, .29, .29, .03, paper, watch, 28)
    k.cylinder(0, 0, -.4, .06, .06, .1, brass, watch, 10)
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6
      k.box(Math.sin(a) * .23, .08, -Math.cos(a) * .23, .03, .01, .05, iron, watch).rotation.y = -a
    }
    const hand = k.group(0, .09, 0, watch)
    k.box(0, 0, -.11, .04, .02, .22, red, hand)
    return hand
  })
  for (const x of [-2.45, .9]) k.box(x - .62, .5, 1.25, .3, .1, .3, iron)
  k.part('ekran')
  // The screen stands on a short foot on the table.
  k.box(3.14, .47, .86, .4, .16, .3, iron)
  const data = terminal(k, 3.14, 1.08, .86, 1.88, .95)
  k.part('masa')
  const verdict = k.sign(-.75, 3.05, -.45, .4)
  // The screen's figures are small on a phone; the sign repeats the measured difference.
  k.part('ekran')
  const difference = k.sign(3.14, 1.95, .86, .38)
  return view => {
    const [cover, hotter, shorter] = view.shown
    right.wrap.visible = cover > .01
    right.wrap.scale.set(1, .18 + .82 * cover, 1)
    right.wrap.position.y = .94 * (1 - cover)
    water.color.set('#508f91').lerp(water.color.clone().set('#d0855a'), hotter * .6)
    const level = (temp: number) => (temp - 20) / 30 * 1.4
    const ends = [30, 30 + cover * 5 + hotter * 6 + shorter * 4], starts = [40, 40 + hotter * 10]
    ;[left, right].forEach((cup, i) => {
      const h = level(ends[i])
      cup.bar.scale.y = Math.max(.01, h)
      cup.bar.position.y = .31 + h / 2
      marks[i].position.y = .31 + level(starts[i])
    })
    // A full sweep for the full time; the shorter measurement stops the second watch early.
    watches[0].rotation.y = -Math.PI * 1.5
    watches[1].rotation.y = -Math.PI * mix(1.5, .75, shorter)
    const [c, h, s] = view.values
    const end = 30 + c * 5 + h * 6 + s * 4
    left.meter('İLK KAP', '40 → 30 °C', '#daf3c2', 'Açık · tam süre')
    right.meter('İKİNCİ KAP', (40 + h * 10) + ' → ' + end + ' °C', '#f3d6a0', (c ? 'Yalıtımlı' : 'Açık') + ' · ' + (s ? 'kısa süre' : 'tam süre'))
    data('SON ÖLÇÜM FARKI', signed(end - 30) + ' °C', '#f3d6a0', 'İkinci kap − ilk kap')
    difference.set('Son fark ' + signed(end - 30) + ' °C', 'note')
    const names = [c && 'yalıtım', h && 'başlangıç', s && 'süre'].filter(Boolean) as string[]
    verdict.set(!names.length ? 'Fark yok · karşılaştırma kaydı' : (names.length === 1 ? 'Tek fark · ' : 'Fark · ') + names.join(' + '),
      view.solved > .5 ? 'good' : names.length > 1 ? 'bad' : 'plain')
  }
}

// The optical bench: object, f = 15 cm lens and screen on the rail; two rays from the arrow tip meet on the screen only at the image plane.
const focus: BenchExhibit = k => {
  k.part('masa')
  base(k, 3.12)
  k.part('ray')
  opticalRails(k)
  const center = 1.56, arrow = .67, scale = .07
  k.part('mercek')
  const lens = k.group(0, center, 0)
  glassLens(lens, .74)
  stand(k, k.root, .93)
  k.sign(0, .8, .82, .34).set('f = 15 cm')
  k.part('nesne')
  const object = k.group(0, 0, 0)
  stand(k, object, 1.2)
  k.box(-.08, center + .14, 0, .13, 1.47, .83, '#415d4f', object)
  k.box(.004, center + .14, 0, .04, 1.32, .72, paper, object)
  k.rod([.03, center, 0], [.03, center + arrow, 0], .026, '#aa4b25', object)
  k.rod([.03, center + arrow, 0], [.03, center + arrow - .13, .11], .022, '#aa4b25', object)
  k.rod([.03, center + arrow, 0], [.03, center + arrow - .13, -.11], .022, '#aa4b25', object)
  k.part('ekran')
  const screen = k.group(0, 0, 0)
  stand(k, screen, .88)
  const monitorY = 1.66, monitorHeight = 1.84
  k.box(0, monitorY, 0, .11, monitorHeight + .12, 1.18, iron, screen)
  const rim = own(k.box(.073, monitorY, 0, .043, monitorHeight + .043, 1.106, brass, screen))
  const back = canvasPanel(screen, 1.07, monitorHeight, .104, monitorY, 0, true)
  const front = canvasPanel(screen, 1.07, monitorHeight, -.059, monitorY, 0, true)
  k.part('isinlar')
  const rays = [ray(k, '#ff823c'), ray(k, '#ff823c'), ray(k, '#4df5d0'), ray(k, '#4df5d0')]
  const meet = k.sphere(0, 0, 0, .1, '#fff3b0')
  own(meet).emissive.set('#c9a640')
  k.part('nesne')
  const objectSign = k.sign(0, 2.95, 0, .36)
  k.part('ekran')
  const screenSign = k.sign(0, 3.05, 0, .38)
  return view => {
    const [v, u] = view.shown
    object.position.x = -scale * u
    screen.position.x = scale * v
    const sharp = image(u)
    const source: Point = [object.position.x + .028, center + arrow, 0]
    const top: Point = [0, source[1], 0], mid: Point = [0, center, 0]
    const topHit: Point = [screen.position.x - .066, center + arrow * (1 - v / 15), 0]
    const middleHit: Point = [screen.position.x - .066, center - arrow * v / u, 0]
    rays[0](source, top); rays[1](top, topHit); rays[2](source, mid); rays[3](mid, middleHit)
    const error = Math.abs(v - sharp)
    meet.visible = error < .3
    meet.position.set(screen.position.x - .07, (topHit[1] + middleHit[1]) / 2, 0)
    // Drawn twice life size so the small real image still reads on the screen.
    const y = (value: number) => 160 - (value - center) * 2 * 320 / monitorHeight - (center - monitorY) * 320 / monitorHeight
    const a = y(topHit[1]), b = y(middleHit[1]), axis = y(center)
    const crisp = error < .3
    const key = Math.round(a) + ':' + Math.round(b) + ':' + crisp
    const stamp = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#cbe3c6'; ctx.fillRect(0, 0, 320, 320)
      ctx.strokeStyle = '#638674'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, axis); ctx.lineTo(290, axis); ctx.stroke()
      const tip = (a + b) / 2, spread = Math.min(60, Math.abs(a - b) * .5)
      // A sharp inverted arrow when the rays meet, a smeared blot when they do not.
      for (const index of crisp ? [0] : [-1, -.66, -.33, 0, .33, .66, 1]) {
        const x = 160 + index * spread
        ctx.globalAlpha = crisp ? 1 : .16
        ctx.strokeStyle = crisp ? '#145349' : '#5c567f'; ctx.lineWidth = crisp ? 9 : 16; ctx.lineJoin = 'round'
        ctx.beginPath(); ctx.moveTo(x, axis); ctx.lineTo(x, tip + index * spread * .4)
        ctx.lineTo(x - 16, tip + index * spread * .4 - 20); ctx.moveTo(x, tip + index * spread * .4); ctx.lineTo(x + 16, tip + index * spread * .4 - 20); ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = '#bc4f2c'; ctx.beginPath(); ctx.arc(158, a, 6, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#087e63'; ctx.beginPath(); ctx.arc(162, b, 6, 0, Math.PI * 2); ctx.fill()
    }
    back.update(key, stamp); front.update(key, stamp)
    rim.color.set(view.solved > .5 ? '#7fd98a' : crisp ? '#e5c46a' : brass)
    const [screenAt, objectAt] = view.values
    objectSign.sprite.position.set(object.position.x, 2.95, .2)
    objectSign.set('Nesne ' + fmt(objectAt) + ' cm', 'note')
    screenSign.sprite.position.set(screen.position.x, 3.25, .2)
    screenSign.set('Ekran ' + fmt(screenAt) + ' cm', view.solved > .5 ? 'good' : 'plain')
  }
}

// A lens on the rail between a striped target and a screen. A scratch scatters light; the screen slides into or out of focus.
const lensQuality: BenchExhibit = k => {
  k.part('masa')
  base(k, 3.24)
  k.part('ray')
  opticalRails(k)
  k.part('mercek')
  const holder = k.group(-.5, 1.57, 0)
  glassLens(holder, .65)
  stand(k, k.root, .93, -.5)
  const flaw = k.group(0, 0, 0, holder)
  for (const [a, b] of [[[-.12, .32, .17], [-.16, .2, .16]], [[-.16, .2, .16], [-.17, .11, .22]], [[-.17, .11, .22], [-.18, -.03, .24]]] as [Point, Point][]) k.rod(a, b, .02, '#b06d3e', flaw)
  k.part('hedef')
  const target = k.group(-3.15, 0, 0)
  stand(k, target, 1.08)
  k.box(0, 1.53, 0, .14, 1.35, 1.42, '#627966', target)
  k.box(.081, 1.53, 0, .04, 1.18, 1.24, '#e9ddbb', target)
  for (let i = -4; i <= 4; i++) k.box(.11, 1.56, i * .125, .021, .78, .041, '#354c43', target)
  k.part('ekran')
  const screen = k.group(2.1, 0, 0)
  stand(k, screen, .96)
  k.box(0, 1.59, 0, .13, 1.62, 1.66, iron, screen)
  const panel = canvasPanel(screen, 1.57, 1.52, -.072, 1.59, 0, true)
  const rear = canvasPanel(screen, 1.57, 1.52, .072, 1.59, 0, true)
  k.part('isik')
  const beam = [ray(k, '#fff1a6', .016), ray(k, '#ffe494', .016), ray(k, '#ff8457', .013), ray(k, '#ff8457', .013)]
  k.part('defter')
  const book = folder(k, 1.35, .4, 1.1, '#4c9c87')
  book.scale.set(1.1, 1, .8)
  k.part('mercek')
  const surface = k.sign(-.5, 2.62, 0, .36)
  k.part('defter')
  const record = k.sign(1.35, 1.05, 1.25, .38)
  return view => {
    const [scratch, focused] = view.shown
    flaw.visible = scratch > .3
    screen.position.x = mix(3.45, 2.1, focused)
    const start: Point = [-3.03, 1.56, 0], lensAt: Point = [-.5, 1.57, 0], hit: Point = [screen.position.x - .08, 1.6, 0]
    beam[0](start, lensAt, .6)
    beam[1](lensAt, hit, .6)
    beam[2](lensAt, [screen.position.x - .08, 2.0, .6], scratch * .6)
    beam[3](lensAt, [screen.position.x - .08, 1.35, -.5], scratch * .5)
    const blur = 1 - focused
    const key = Math.round(blur * 10) + ':' + Math.round(scratch * 10)
    const draw = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#eee7cc'; ctx.fillRect(0, 0, 320, 320)
      // The stripes of the target, each smeared sideways by the defocus.
      const copies = blur < .05 ? [0] : [-1, -.66, -.33, 0, .33, .66, 1]
      for (const shift of copies) {
        ctx.globalAlpha = blur < .05 ? 1 : .2 - blur * .07
        ctx.fillStyle = '#354b49'
        for (let i = 0; i < 9; i++) ctx.fillRect(42 + i * 28 + shift * blur * 30, 70 - blur * 20, 10 + blur * 10, 180 + blur * 40)
      }
      ctx.globalAlpha = scratch * .45; ctx.fillStyle = '#c18356'
      ctx.beginPath(); ctx.ellipse(236, 150, 48, 104, -.4, 0, Math.PI * 2); ctx.fill()
      ctx.globalAlpha = 1
    }
    panel.update(key, draw); rear.update(key, draw)
    const [s, , r] = view.values
    surface.set(s ? 'Yüzeyde çizik' : 'Yüzey temiz', 'note')
    record.set('Defter · ' + ['Kayıt yok', 'Bulanıklık odaktan', 'Bulanıklık yüzeyden'][r], view.solved > .5 ? 'good' : 'plain')
  }
}

// A cold cabinet with a probe, and the first and last reading on two thermometers that share a 0 °C line.
const temperature: BenchExhibit = k => {
  k.part('masa')
  base(k, 3.44)
  const x = -2.35, z = -.07
  k.part('dolap')
  k.box(x, 1.58, z - .73, 2.6, 2.39, .21, '#5c8580')
  for (const dx of [-1.24, 1.24]) k.box(x + dx, 1.58, z, .19, 2.39, 1.47, '#8aa99d')
  k.box(x, .5, z, 2.69, .18, 1.55, frame); k.box(x, 2.76, z, 2.69, .2, 1.55, frame)
  const inside = own(k.box(x, 1.58, z - .6, 2.3, 2.1, .05, '#9fc6c0'))
  k.part('raf')
  const frost: ReturnType<typeof k.sphere>[] = []
  for (const y of [1.03, 1.68]) {
    k.box(x, y, z, 2.33, .076, 1.35, '#b6cdc2')
    for (const dx of [-.66, .2]) {
      k.box(x + dx, y + .18, z, .7, .29, .69, paper)
      k.box(x + dx, y + .2, z + .36, .4, .1, .025, dx < 0 ? '#a28f65' : brass)
    }
    for (let i = 0; i < 7; i++) frost.push(k.sphere(x - 1 + i * .33, y + .06, z + .58, .045, '#f4fbff'))
  }
  k.part('sensor')
  const probe = k.group(x + .75, 1.45, .17)
  k.rod([0, 0, 0], [.62, 0, 0], .03, brass, probe)
  k.box(.39, .04, 0, .16, .103, .1, iron, probe)
  const lead = ray(k, '#b9e78b', .024)
  // Two thermometers from −5 to 20 °C.
  k.part('termometre')
  const bottom = .9, perDegree = .075, zero = bottom + 5 * perDegree
  const columns = [.7, 2.7].map(cx => {
    const g = k.group(cx, 0, -.2)
    k.box(0, .52, 0, .7, .16, .6, iron, g)
    k.box(0, 1.85, -.2, .62, 2.6, .1, '#e7ddbd', g)
    k.cylinder(0, 1.9, -.05, .05, .05, 2.1, '#2c4a44', g, 10)
    const bulb = k.sphere(0, .82, 0, .17, red, g)
    const liquid = k.cylinder(0, 0, 0, .075, .075, 1, red, g, 12)
    const tint = own(bulb)
    liquid.material = tint
    for (let t = -5; t <= 20; t += 5) k.box(-.16, bottom + (t + 5) * perDegree, -.13, t ? .14 : .26, .02, .03, iron, g)
    return { liquid, tint }
  })
  k.part('sifir')
  const zeroLine = own(k.box(1.7, zero, -.12, 2.75, .03, .06, '#4f8fd8'))
  zeroLine.emissive.set('#173a66')
  k.sign(1.7, zero + .2, -.1, .3).set('0 °C')
  k.part('termometre')
  const first = k.sign(.7, 3.45, -.2, .4)
  const last = k.sign(2.7, 3.45, -.2, .4)
  k.part('degisim')
  const change = ray(k, '#f2b45a', .03)
  const tip = k.sphere(0, 0, 0, .07, '#ffffff')
  const delta = k.sign(1.7, .75, 1.5, .4)
  return view => {
    const [start, end] = view.shown
    const top = (t: number) => bottom + (t + 5) * perDegree
    ;[start, end].forEach((t, i) => {
      const h = Math.max(.02, top(t) - .82)
      columns[i].liquid.scale.y = h
      columns[i].liquid.position.y = .82 + h / 2
      columns[i].tint.color.set(t < 0 ? '#4f8fd8' : red)
    })
    const a: Point = [.82, top(start), .02], b: Point = [2.58, top(end), .02]
    change(a, b, .85)
    tip.position.set(...b)
    const cold = clamp(-end / 5)
    inside.color.set('#9fc6c0').lerp(inside.color.clone().set('#e8f6ff'), cold)
    frost.forEach(drop => { drop.visible = end < 0 })
    probe.position.z = .17 + .1 * Math.sin(view.seconds * 2)
    lead([x + 1.37, probe.position.y, probe.position.z], [.45, 1.3, .1], .5)
    const [s, e] = view.values
    first.set('İlk · ' + fmt(s) + ' °C')
    last.set('Son · ' + fmt(e) + ' °C')
    delta.set('Son − ilk = ' + signed(e - s) + ' °C', view.solved > .5 ? 'good' : 'plain')
  }
}

export default {
  'bilim-optik/deney': experiment,
  'bilim-optik/odak': focus,
  'bilim-optik/mercek-uretimi': lensQuality,
  'bilim-optik/soguk-zincir': temperature,
} satisfies Record<string, BenchExhibit>
