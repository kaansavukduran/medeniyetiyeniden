// "Kendin dene" scenes of chapter 5. Contract: README.md, "Kendin dene sahneleri".
import type { Mesh, MeshStandardMaterial } from 'three'
import type { BenchExhibit } from '../exhibits/kit'
import { phase } from '../exhibits/motion'
import {
  axle, benchtop, blue, brass, brightWater, bulb, cast, dial, endgrain, green, house, iron, paper, pipe, red,
  spokeRing, steel, stopcock, wheel, wood,
} from '../exhibits/infrastructure'

const tau = Math.PI * 2
const mint = '#8fd19a'
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const amount = (value: number) => value.toLocaleString('tr-TR', { maximumFractionDigits: 2 })

/** Gives one mesh its own material, so its colour can change without touching shared parts. */
function own(mesh: Mesh) {
  mesh.material = (mesh.material as MeshStandardMaterial).clone()
  return mesh.material as MeshStandardMaterial
}
/** Places a cylinder between two heights along Y. */
function column(mesh: Mesh, x: number, low: number, high: number, z: number) {
  mesh.visible = high - low > .004
  mesh.scale.y = Math.max(.001, high - low)
  mesh.position.set(x, (low + high) / 2, z)
}

/* Delme kılavuzu: the template rests on one edge of the second sheet; its bushing marks the hole. */
const jig: BenchExhibit = k => {
  k.part('tezgah')
  benchtop(k, 0, 0, 8.4, 4.1)
  const mm = .15, half = 3, top = .725
  const rows = [-.95, .95]
  const sheet = (z: number) => {
    const g = k.group(0, 0, z)
    k.box(0, .66, 0, half * 2, .13, 1.22, paper, g)
    // The A edge carries a green stripe, B an iron one, so a turned sheet is seen at once.
    k.box(-half + .04, top + .01, 0, .08, .02, 1.22, green, g)
    k.box(half - .04, top + .01, 0, .08, .02, 1.22, iron, g)
    for (let i = 0; i < 3; i++) k.box(1.7, top + .005, -.4 + i * .13, .7 - i * .09, .009, .014, wood, g)
    k.label('A', -half - .38, 1.0, 0, .42, g)
    k.label('B', half + .38, 1.0, 0, .42, g)
    return g
  }
  const imprint = (x: number, z: number) => {
    const g = k.group(x, top + .02, z)
    g.rotation.x = -Math.PI / 2
    spokeRing(k, .13, .018, 0, red, g, 12)
    k.rod([-.21, 0, 0], [.21, 0, 0], .009, red, g)
    k.rod([0, -.21, 0], [0, .21, 0], .009, red, g)
    return g
  }
  k.part('parca-1')
  sheet(rows[0])
  imprint(-half + 12 * mm, rows[0])
  k.rod([-half, top + .04, rows[0] + .45], [-half + 12 * mm, top + .04, rows[0] + .45], .025, green)
  k.label('1. parça · A’dan 12 mm', -.9, 1.5, rows[0] - .2, 2.3)
  k.part('parca-2')
  const copy = sheet(rows[1])
  k.part('isaret')
  const mark = imprint(0, rows[1])
  k.part('olcu')
  const measure = k.rod([0, 0, 0], [1, 0, 0], .03, green)
  const measureColor = own(measure)
  // The template: two rails, the brass stop that rests on a sheet edge, the bushing 12 mm from it.
  k.part('sablon')
  const template = k.group(0, 0, rows[1])
  for (const z of [-.3, .3]) k.box(2.15, 0, z, 4.3, .09, .13, steel, template)
  k.assign('dayama', k.box(-.09, -.1, 0, .18, .3, .7, brass, template))
  k.part('burc')
  const bushing = k.group(12 * mm, .03, 0, template)
  bushing.rotation.x = -Math.PI / 2
  spokeRing(k, .23, .067, 0, brass, bushing)
  for (const side of [-1, 1]) k.box(12 * mm, 0, side * .245, .28, .12, .12, cast, template)
  k.part('sablon')
  k.rod([3.1, .09, 0], [2.4, .09, 0], .035, red, template)
  k.rod([2.6, .09, -.12], [2.4, .09, 0], .035, red, template)
  k.rod([2.6, .09, .12], [2.4, .09, 0], .035, red, template)
  k.part('bosluk')
  const gapBar = k.box(0, top + .07, rows[1], 1, .1, .5, red)
  k.part('tezgah')
  const result = k.sign(0, 1.2, rows[1] + .95, .42)
  return view => {
    const [flipped, gap, turned] = view.shown
    const side = view.values[0] ? 1 : -1
    // The sheet turns end for end; its A edge travels with it.
    copy.rotation.y = Math.PI * turned
    const edgeA = -half * Math.cos(Math.PI * turned)
    const lift = .2 * clamp(gap, 0, 1)
    template.rotation.y = Math.PI * flipped
    template.position.set(side * (half - gap * mm), .83 + lift, rows[1])
    gapBar.visible = gap > .05
    gapBar.scale.x = Math.max(.001, gap * mm)
    gapBar.position.x = side * (half - gap * mm / 2)
    const x = side * (half - (12 + gap) * mm)
    mark.position.x = x
    measure.position.set((edgeA + x) / 2, top + .05, rows[1] + .45)
    measure.scale.y = Math.max(.001, Math.abs(x - edgeA))
    measure.rotation.z = Math.PI / 2
    const [f, g, t] = view.values
    const fromLeft = f ? 28 - g : 12 + g
    const distance = t ? 40 - fromLeft : fromLeft
    const right = distance === 12 && g === 0
    measureColor.color.set(right ? mint : red)
    result.set('2. parça · A’dan ' + distance + ' mm' + (g ? ' · ' + g + ' mm boşluk' : ''), right ? (view.solved > .5 ? 'good' : 'plain') : 'bad')
  }
}

/* İlk takım tezgâhı: clamp the stock, take passes with the tool, measure the stopped part. */
const lathe: BenchExhibit = k => {
  k.part('tezgah')
  benchtop(k, 0, 0, 8.9, 2.85)
  const axis = 1.92
  k.part('kizak')
  for (const z of [-.46, .46]) {
    k.box(0, .84, z, 7.8, .35, .22, cast)
    k.box(0, 1.035, z, 7.88, .06, .2, steel)
  }
  k.part('fener')
  k.box(-3.12, 1.55, 0, 1.22, 1.64, 1.24, cast)
  for (let i = 0; i < 5; i++) k.box(-3.53 + i * .19, 1.39, .638, .065, .46, .04, iron)
  k.part('ayna')
  const chuck = k.group(-2.37, axis, 0)
  axle(k, 0, 0, 0, .63, .6, steel, chuck)
  const jaws = Array.from({ length: 3 }, (_, i) => {
    const holder = k.group(.32, 0, 0, chuck)
    holder.rotation.x = tau * i / 3
    return k.box(0, .6, 0, .34, .29, .25, iron, holder)
  })
  // The stock pivots at the chuck face, so a loose clamp lets it sag.
  k.part('is')
  const stock = k.group(-2.0, axis, 0)
  const length = 3.93
  const body = axle(k, length / 2, 0, 0, 1, length, endgrain, stock)
  const bodyColor = own(body)
  // A red witness line along the stock shows it turning.
  const stripe = k.rod([.05, 0, 0], [length, 0, 0], .024, red, stock)
  k.part('punta')
  k.box(2.58, 1.39, 0, .74, .7, .95, cast)
  axle(k, 2.43, axis, 0, .24, .74, steel)
  const taper = k.cylinder(2.04, axis, 0, .01, .24, .4, steel)
  taper.rotation.z = Math.PI / 2
  k.part('araba')
  // The saddle rides the ways; only the cross slide above it backs away from the stock.
  const saddle = k.group(0, 0, 0)
  k.box(0, 1.14, .7, 1, .22, 1.7, iron, saddle)
  const carriage = k.group(0, 0, 0)
  k.box(0, 1.47, .6, .47, .53, .49, cast, carriage)
  k.rod([0, axis, .95], [0, axis, 0], .07, brass, carriage)
  const chips = Array.from({ length: 7 }, (_, i) => k.sphere(.15 + i * .09, 1.2 + (i % 3) * .1, .35 + (i % 2) * .2, .05, brass, carriage))
  // The caliper lies on the bench top until the measuring stage, then rests with its jaws on the stopped stock.
  k.part('kumpas')
  const caliper = k.group(-3.3, .66, .98)
  k.box(0, .38, 0, .15, .19, 1.5, steel, caliper)
  const jawA = k.box(0, 0, -.6, .15, .75, .13, steel, caliper)
  const jawB = k.box(0, 0, .6, .15, .75, .13, red, caliper)
  k.part('tezgah')
  const clampSign = k.sign(-2.9, 2.95, 0, .4)
  const stageSign = k.sign(-.25, 3.4, 1.0, .42)
  const sizeSign = k.sign(2.6, 2.75, .2, .4)
  const turning = phase()
  return view => {
    const [stage, tight, passes] = view.shown
    const [s, c, p] = view.values
    const radius = (d: number) => .2 + (d - 18) * .07
    const worked = clamp(stage, 0, 1)
    const r = radius(22 - passes * worked)
    body.scale.set(r, length, r)
    stripe.position.set(length / 2, r, 0)
    bodyColor.color.set(s > 0 ? brass : endgrain)
    const loose = 1 - tight
    jaws.forEach(jaw => { jaw.position.y = .6 - .17 * tight + .1 * loose })
    stock.rotation.z = -.07 * loose
    // While working, the chuck and stock turn at a steady speed; they spin up into "İşle" and run down out of it.
    view.live = s === 1
    const spin = turning(view.seconds, 7 * clamp(1 - Math.abs(stage - 1), 0, 1))
    chuck.rotation.x = stock.rotation.x = spin
    const cutting = s === 1
    // The carriage travels further along the stock for more passes and parks at the tailstock otherwise.
    const reach = -1.6 + 3.2 * clamp(passes / 4, 0, 1)
    saddle.position.x = carriage.position.x = 1.9 + (reach - 1.9) * (1 - Math.abs(clamp(stage, 0, 2) - 1))
    carriage.position.z = cutting ? r - .02 : r + .55
    chips.forEach(chip => { chip.visible = cutting && c === 1 && p > 0 })
    const measure = clamp(stage - 1, 0, 1)
    // Lying flat (turned a quarter about two axes) on the bench, it lifts in an arc over the lathe to the stock.
    caliper.position.set(-3.3 + 4.9 * measure, .66 + (axis - .66) * measure + 2.2 * Math.sin(Math.PI * measure), .98 * (1 - measure))
    caliper.rotation.set(0, Math.PI / 2 * (1 - measure), Math.PI / 2 * (1 - measure))
    const span = s === 2 ? r + .07 : .68
    jawA.position.z = -span
    jawB.position.z = span
    const d = 22 - p
    clampSign.set(c ? 'KELEPÇE SIKI' : 'KELEPÇE GEVŞEK', c ? 'plain' : 'bad')
    const good = view.solved > .5 ? 'good' : 'plain'
    stageSign.set(['1 · SABİTLE', '2 · İŞLE · ' + p + ' geçiş', '3 · ÖLÇ'][s], c ? good : 'bad')
    sizeSign.set(s === 2 ? (c ? 'Ø ' + d + ' mm' : 'Ölçüm güvenilmez') : 'Ø 22 → ' + d + ' mm', s === 2 ? (c ? good : 'bad') : 'note')
  }
}

/* Debi: water collected in a graduated bucket, the stopwatch, and the rate they give. */
const discharge: BenchExhibit = k => {
  k.part('tezgah')
  benchtop(k, 0, 0, 8.6, 3.2)
  const deck = .585
  // Supply tank with its valve and spout over the bucket.
  const tankX = -3.25, bucketX = -1.05, z = .1
  k.part('depo')
  k.cylinder(tankX, 1.45, -.4, .62, .62, 1.7, steel, undefined, 22)
  k.cylinder(tankX, 2.37, -.4, .45, .64, .16, cast, undefined, 22)
  for (const y of [.8, 1.45, 2.1]) k.cylinder(tankX, y, -.4, .635, .635, .07, iron, undefined, 22)
  k.part('boru')
  pipe(k, [[tankX, 2.2, -.4], [tankX, 2.95, -.4], [bucketX, 2.95, -.4], [bucketX, 2.95, z], [bucketX, 2.7, z]], .1, cast)
  k.part('vana')
  const handle = stopcock(k, -2.15, 2.95, -.4)
  // The graduated bucket: two hoops, four staves and a mark every 2 L.
  const litre = .1
  k.part('kova')
  const bucket = k.group(bucketX, deck, z)
  k.cylinder(0, .04, 0, .78, .78, .08, cast, bucket, 28)
  for (const y of [.08, 2.08]) {
    const hoop = k.group(0, y, 0, bucket)
    hoop.rotation.x = -Math.PI / 2
    spokeRing(k, .76, .04, 0, steel, hoop, 24)
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (i / 2 + .25)
    k.rod([.76 * Math.cos(a), .08, .76 * Math.sin(a)], [.76 * Math.cos(a), 2.08, .76 * Math.sin(a)], .03, brass, bucket)
  }
  for (let i = 0; i <= 10; i++) k.box(-.66, .08 + i * 2 * litre, .52, i % 5 ? .14 : .28, .025, .05, iron, bucket)
  k.label('20 L', -.98, 2.08, .55, .5, bucket)
  k.label('10 L', -.98, 1.08, .55, .5, bucket)
  const water = k.cylinder(0, 0, 0, .7, .7, 1, blue, bucket, 30)
  const surface = k.cylinder(0, 0, 0, .7, .7, .02, brightWater, bucket, 30)
  k.part('akis')
  const stream = k.cylinder(bucketX, 1.6, z, 1, 1, 1, brightWater)
  // Drops sliding down the stream show it running; the water in the bucket follows the values only.
  const drops = Array.from({ length: 6 }, (_, i) => ({ drop: k.sphere(bucketX, 2, z, 1, brightWater), start: i / 6 }))
  // Stopwatch and a rate gauge with the 0,4 L/s target marked in green.
  k.part('kronometre')
  const watch = dial(k, .95, 1.75, .45)
  k.cylinder(.95, 2.5, .45, .1, .1, .16, brass)
  k.box(.95, .82, .4, .9, .5, .5, cast)
  k.box(.95, 1.2, .4, .18, .4, .16, brass)
  k.part('debimetre')
  const gauge = dial(k, 3.05, 1.75, .45)
  k.box(3.05, .82, .4, .9, .5, .5, cast)
  k.box(3.05, 1.2, .4, .18, .4, .16, brass)
  const target = Math.PI * (1.18 - 1.36 * .4)
  k.rod([.3 * Math.cos(target), .3 * Math.sin(target), .15], [.58 * Math.cos(target), .58 * Math.sin(target), .15], .03, '#3e8f52', gauge.g)
  k.label('L/s', 3.05, 1.37, .7, .4)
  k.part('kova')
  const bucketSign = k.sign(bucketX, 3.45, z, .42)
  k.part('kronometre')
  const watchSign = k.sign(.95, 2.95, .45, .42)
  k.part('debimetre')
  const rateSign = k.sign(3.05, 2.95, .45, .42)
  return view => {
    const [litres, seconds] = view.shown
    const rate = litres / Math.max(5, seconds)
    const h = litres * litre
    water.visible = surface.visible = h > .005
    water.scale.y = Math.max(.001, h)
    water.position.y = .08 + h / 2
    surface.position.y = .08 + h
    // The stream is thicker for a larger rate.
    const thick = .025 + .06 * Math.sqrt(clamp(rate, 0, 4))
    column(stream, bucketX, deck + .08 + h, 2.62, z)
    stream.visible = litres > .05
    stream.scale.x = stream.scale.z = thick
    view.live = view.values[0] > 0
    const low = deck + .08 + h
    for (const { drop, start } of drops) {
      const fall = (start + view.seconds * .9) % 1
      drop.visible = stream.visible && 2.62 - low > .2
      // Already moving as it leaves the spout, then falling faster.
      drop.position.y = 2.62 - (2.62 - low) * fall * (.4 + .6 * fall)
      drop.scale.setScalar(thick * 1.3)
    }
    handle.rotation.y = Math.PI / 2 * (1 - clamp(rate / 1.2, 0, 1))
    watch.hand.rotation.z = Math.PI * (1.18 - 1.36 * seconds / 60)
    gauge.hand.rotation.z = Math.PI * (1.18 - 1.36 * clamp(rate, 0, 1))
    const [l, s] = view.values
    const met = s >= 20 && l * 10 === s * 4
    bucketSign.set(l + ' L')
    watchSign.set(s + ' s', s < 20 ? 'bad' : 'plain')
    rateSign.set(amount(l / s) + ' L/s', met ? (view.solved > .5 ? 'good' : 'plain') : 'plain')
  }
}

/* Su çarkı: the wheel turns with the flow; the coupling, a direct shaft or a generator carries it to the load. */
const waterWheel: BenchExhibit = k => {
  const axis = 1.65
  k.part('zemin')
  k.box(0, .1, 0, 9.2, .2, 3.4, '#6f8c68')
  k.box(-2.6, .24, 0, 2.5, .1, 2.9, blue)
  k.part('ayaklar')
  for (const x of [-3.62, -1.58, 1.0]) {
    k.box(x, .3, 0, .55, .2, 1.1, cast)
    for (const z of [-.42, .42]) k.rod([x, .38, z], [x, axis, 0], .085, wood)
    axle(k, x, axis, 0, .25, .28, brass)
  }
  k.part('cark')
  const runner = wheel(k, -2.6, axis, 0, 1.0, true)
  k.part('cark-mili')
  axle(k, -2.2, axis, 0, .12, 2.6, iron)
  // A chute from behind pours into the buckets on the far side of the wheel.
  k.part('oluk')
  k.box(-2.6, 2.86, -1.5, .9, .12, 1.3, wood)
  k.box(-2.6, 2.93, -1.5, .62, .03, 1.26, blue)
  for (const x of [-3.0, -2.2]) k.rod([x, 0, -2.05], [x, 2.82, -2.05], .06, wood)
  k.part('su')
  const pour = k.cylinder(-2.6, 2.5, -.92, 1, 1, 1, brightWater)
  const drops = Array.from({ length: 6 }, (_, i) => k.sphere(-2.6 + (i % 3 - 1) * .13, 2.75 - i * .1, -.92 + (i % 2) * .06, .06, brightWater))
  // Coupling: the fixed half on the wheel shaft and a sliding sleeve.
  k.part('kaplin')
  axle(k, -.95, axis, 0, .28, .3, brass)
  const sleeve = k.group(-.6, axis, 0)
  axle(k, 0, 0, 0, .28, .36, steel, sleeve)
  for (const x of [-.13, .13]) axle(k, x, 0, 0, .3, .045, cast, sleeve)
  const lever = k.group(-.6, .2, .75)
  k.rod([0, 0, 0], [0, .7, 0], .045, iron, lever)
  k.sphere(0, .74, 0, .11, red, lever)
  // Route A: one long shaft to the load. Route B: a short shaft into a generator and a cable.
  k.part('aktarma')
  const long = k.group(0, axis, 0)
  axle(k, 1.4, 0, 0, .12, 4.0, iron, long)
  k.box(1.6, .13, 0, .1, .08, .26, red, long)
  axle(k, 3.4, 0, 0, .2, .2, brass, long)
  const short = k.group(0, axis, 0)
  axle(k, .2, 0, 0, .12, 1.6, iron, short)
  k.box(.6, .13, 0, .1, .08, .26, red, short)
  k.part('jenerator')
  const generator = k.group(1.55, 0, 0)
  k.box(0, .33, 0, 1.1, .26, 1.0, cast, generator)
  const housing = axle(k, 0, axis, 0, .52, .9, green, generator)
  housing.castShadow = true
  for (const x of [-.47, .47]) axle(k, x, axis, 0, .55, .06, iron, generator)
  k.box(0, axis - .5, 0, .5, .7, .6, cast, generator)
  const cable = k.group()
  const wire: [number, number, number][] = [[2.0, 1.1, .3], [2.4, .27, .65], [3.4, .27, .65], [3.4, .45, .4]]
  for (let i = 1; i < wire.length; i++) k.rod(wire[i - 1], wire[i], .04, red, cable)
  // The loads: a millstone and a lamp on a stand.
  k.part('tas')
  const stone = k.group(3.4, 0, 0)
  k.cylinder(0, .4, 0, .75, .78, .32, '#8a877d', stone, 28)
  const runnerStone = k.group(0, .72, 0, stone)
  k.cylinder(0, 0, 0, .72, .72, .3, '#9d998d', runnerStone, 28)
  k.box(.45, .17, 0, .35, .05, .12, iron, runnerStone)
  k.cylinder(0, .2, 0, .14, .14, .13, iron, runnerStone, 12)
  const stoneShaft = k.rod([3.4, axis, 0], [3.4, .95, 0], .08, iron)
  k.part('lamba')
  const lamp = bulb(k, 3.4, 0)
  lamp.g.position.y = .2
  lamp.g.scale.setScalar(1.05)
  own(lamp.glow as Mesh).emissive.set('#c98a1c')
  k.part('zemin')
  const flowSign = k.sign(-2.6, 3.35, -1.2, .42)
  const linkSign = k.sign(-.6, 2.45, .3, .4)
  const routeSign = k.sign(1.5, 3.1, -.2, .4)
  const loadSign = k.sign(3.4, 2.25, .3, .42)
  // The wheel's speed follows the flow; the shaft and the load turn only while the coupling is closed.
  const wheelTurn = phase(), shaftPhase = phase(), stonePhase = phase()
  return view => {
    const [flow, connected, route] = view.shown
    const [f, c, r, l] = view.values
    view.live = f > 0
    const rate = flow * .35
    const turns = wheelTurn(view.seconds, rate)
    runner.rotation.z = -turns
    const running = f > 0 && c === 1
    // Coupled, the shaft turns with the wheel, the same way and as fast.
    const shaftTurn = -shaftPhase(view.seconds, running ? rate : 0)
    pour.visible = flow > .05
    pour.scale.set(.03 + .024 * flow, .62, .03 + .024 * flow)
    drops.forEach((drop, i) => {
      drop.visible = flow > .05
      drop.position.y = 2.75 - (i * .1 + view.seconds * .8) % .6
    })
    sleeve.position.x = -.6 + .5 * (1 - connected)
    lever.rotation.z = connected > .5 ? .45 : -.45
    long.visible = r === 0
    short.visible = r === 1
    long.rotation.x = short.rotation.x = shaftTurn
    sleeve.rotation.x = shaftTurn
    generator.visible = cable.visible = route > .02
    generator.scale.setScalar(Math.max(.02, route))
    cable.scale.setScalar(Math.max(.02, route))
    stone.visible = l === 0
    stoneShaft.visible = l === 0 && r === 0
    lamp.g.visible = l === 1
    const turning = running && r === 0 && l === 0
    runnerStone.rotation.y = stonePhase(view.seconds, turning ? rate : 0)
    const lit = running && r === 1 && l === 1
    lamp.glow.visible = lit
    lamp.glass.visible = !lit
    flowSign.set(f ? amount(f) + ' L/s' : 'Akış yok', f ? 'plain' : 'bad')
    linkSign.set(c ? 'MİL BAĞLI' : 'KAPLİN AÇIK', c ? 'plain' : 'bad')
    routeSign.set(r ? 'JENERATÖR + KABLO' : 'DOĞRUDAN MİL')
    const good = view.solved > .5 ? 'good' : 'plain'
    loadSign.set(l ? (lit ? 'LAMBA YANIYOR' : 'LAMBA SÖNÜK') : turning ? 'TAŞ DÖNÜYOR' : 'TAŞ DURUYOR',
      lit ? good : turning ? 'plain' : 'bad')
  }
}

/* Su hattı: the main valve feeds two branches, each with its own valve; maintenance waits on the lower one. */
const network: BenchExhibit = k => {
  k.part('zemin')
  k.box(0, .09, 0, 9.4, .18, 4.4, '#7f9a74')
  k.part('depo')
  const tank = k.group(-3.5, .18, -.18)
  k.cylinder(0, .89, 0, .78, .78, 1.65, steel, tank, 20)
  k.cylinder(0, 1.79, 0, .55, .8, .2, cast, tank, 20)
  for (const y of [.24, .86, 1.48]) k.cylinder(0, y, 0, .795, .795, .08, iron, tank, 20)
  const y = .58, upperZ = -1.15, lowerZ = 1.24, split = -.7
  k.part('boru')
  pipe(k, [[-2.75, y, -.18], [split, y, -.18], [split, y, upperZ], [2.83, y, upperZ]], .12, cast)
  pipe(k, [[split, y, -.18], [split, y, lowerZ], [2.83, y, lowerZ]], .12, cast)
  const windows = [upperZ, lowerZ].map((z, i) => {
    k.part(i ? 'alt-ev' : 'ust-ev')
    house(k, 3.42, z, i ? wood : cast)
    k.label(i ? 'ALT KOL' : 'ÜST KOL', 3.42, 1.95, z, .95)
    return own(k.box(3.42 - .3, .81, z + .572, .22, .23, .04, blue))
  })
  const valves = ([[-1.75, -.18, 'ana-vana'], [.87, upperZ, 'ust-vana'], [.87, lowerZ, 'alt-vana']] as const).map(([x, z, id]) => {
    k.part(id)
    return stopcock(k, x, y, z)
  })
  k.part('bakim')
  const maintenance = k.group(1.95, .19, lowerZ + .3)
  for (const x of [-.27, .27]) {
    k.rod([x, 0, -.1], [x, .58, 0], .04, wood, maintenance)
    k.rod([x, 0, .19], [x, .58, 0], .04, wood, maintenance)
  }
  k.box(0, .55, 0, .86, .23, .1, brass, maintenance)
  for (let i = 0; i < 3; i++) {
    const stripe = k.box(-.27 + i * .25, .55, .061, .11, .19, .02, red, maintenance)
    stripe.rotation.z = -.35
  }
  // Water marks along each stretch of pipe; a stretch is wet only while every valve before it is open,
  // and its water moves only while an open branch lets it out at a house.
  const marks = (from: [number, number], to: [number, number], count: number) => Array.from({ length: count }, (_, i) => ({
    mesh: k.sphere(0, y + .15, 0, .085, brightWater), from, to, start: (i + .5) / count,
    length: Math.hypot(to[0] - from[0], to[1] - from[1]),
  }))
  type Mark = ReturnType<typeof marks>[number]
  const place = (marks: Mark[], wet: boolean, flowing: boolean, seconds: number) => marks.forEach(({ mesh, from, to, start, length }) => {
    mesh.visible = wet
    const t = flowing ? (start + seconds * .55 / length) % 1 : start
    mesh.position.x = from[0] + (to[0] - from[0]) * t
    mesh.position.z = from[1] + (to[1] - from[1]) * t
  })
  k.part('su')
  const mainMarks = [...marks([-2.6, -.18], [-1.95, -.18], 2), ...marks([-1.55, -.18], [split, -.18], 2)]
  const upperFeed = [...marks([split, -.3], [split, upperZ], 2), ...marks([split, upperZ], [.65, upperZ], 3)]
  const lowerFeed = [...marks([split, -.05], [split, lowerZ], 3), ...marks([split, lowerZ], [.65, lowerZ], 3)]
  const upperEnd = marks([1.1, upperZ], [2.75, upperZ], 4)
  const lowerEnd = marks([1.1, lowerZ], [2.75, lowerZ], 4)
  k.part('ana-vana')
  const mainSign = k.sign(-1.75, 1.55, -.18, .38)
  k.part('ust-vana')
  const upperSign = k.sign(.9, 1.55, upperZ, .38)
  k.part('alt-vana')
  const lowerSign = k.sign(.9, 1.55, lowerZ + .1, .38)
  return view => {
    const [main, upper, lower] = view.shown
    const [m, u, l] = view.values
    ;[main, upper, lower].forEach((open, i) => { valves[i].rotation.y = Math.PI / 2 * (1 - open) })
    const toUpper = m === 1 && u === 1, toLower = m === 1 && l === 1
    view.live = toUpper || toLower
    const t = view.seconds
    place(upperFeed, m === 1, toUpper, t)
    place(lowerFeed, m === 1, toLower, t)
    place(upperEnd, toUpper, toUpper, t)
    place(lowerEnd, toLower, toLower, t)
    // Before the main valve the line is always full; after it only when the valve is open.
    place(mainMarks.slice(0, 2), true, view.live, t)
    place(mainMarks.slice(2), m === 1, view.live, t)
    windows[0].color.set(m && u ? '#ffe9a8' : '#3b4a48')
    windows[1].color.set(m && l ? '#ffe9a8' : '#3b4a48')
    const good = view.solved > .5 ? 'good' : 'plain'
    mainSign.set(m ? 'ANA VANA AÇIK' : 'ANA VANA KAPALI', m ? 'plain' : 'bad')
    upperSign.set(m && u ? 'SU VAR' : 'SUSUZ', m && u ? good : 'bad')
    lowerSign.set(!l ? 'AYRILDI' : m ? 'SU AKIYOR · BAKIM VAR' : 'SUSUZ', !l ? good : m ? 'bad' : 'plain')
  }
}

export default {
  'atolye-su-gucu/delme-kilavuzu': jig,
  'atolye-su-gucu/tezgah': lathe,
  'atolye-su-gucu/debi': discharge,
  'atolye-su-gucu/devir': waterWheel,
  'atolye-su-gucu/hat-ve-bakim': network,
} satisfies Record<string, BenchExhibit>
