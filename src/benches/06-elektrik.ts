// "Kendin dene" scenes of chapter 6. Contract: README.md, "Kendin dene sahneleri".
import { Color, type Mesh, type MeshStandardMaterial } from 'three'
import type { BenchExhibit } from '../exhibits/kit'
import { phase } from '../exhibits/motion'
import {
  axle, benchtop, blue, brass, bulb, cast, dial, endgrain, green, iron, paper, pipe, radio, red, spokeRing, steel, wood,
} from '../exhibits/infrastructure'

type Point = [number, number, number]
const tau = Math.PI * 2
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const amount = (value: number) => value.toLocaleString('tr-TR', { maximumFractionDigits: 2 })
const mint = '#8fd19a'

/** Gives one mesh its own material, so its colour can change without touching shared parts. */
function own(mesh: Mesh) {
  mesh.material = (mesh.material as MeshStandardMaterial).clone()
  return mesh.material as MeshStandardMaterial
}
/** A dial hand angle for a reading on the dial's 0..1 arc. */
const needle = (fraction: number) => Math.PI * (1.18 - 1.36 * clamp(fraction, 0, 1))

/* Dinamo: crank speed turns the rotor; the meter keeps the first reading as a green hand. */
const generator: BenchExhibit = k => {
  k.part('tezgah')
  benchtop(k, 0, 0, 8.62, 3.23)
  const y = 1.69
  k.part('kaide')
  k.box(-2.48, .84, 0, 2.17, .45, 1.5, cast)
  k.part('rotor')
  const rotor = k.group(-2.25, y, 0)
  axle(k, 0, 0, 0, .34, 1.72, steel, rotor)
  for (let i = 0; i < 8; i++) {
    const a = tau * i / 8
    k.rod([-.74, .38 * Math.cos(a), .38 * Math.sin(a)], [.74, .38 * Math.cos(a), .38 * Math.sin(a)], .071, brass, rotor)
  }
  k.part('kaide')
  for (const x of [-3.19, -1.32]) {
    k.box(x, 1.32, 0, .23, .8, 1.05, cast)
    axle(k, x, y, 0, .44, .21, cast)
  }
  k.part('krank')
  const crank = k.group(-3.53, y, 0)
  axle(k, 0, 0, 0, .115, .48, steel, crank)
  k.rod([-.13, 0, 0], [-.13, .69, 0], .077, brass, crank)
  axle(k, -.38, .69, 0, .135, .49, wood, crank)
  k.part('olcer')
  const meter = dial(k, .39, 1.7, .58)
  const first = k.group(0, 0, .15, meter.g)
  k.rod([-.05, 0, 0], [.4, 0, 0], .02, '#3e8f52', first)
  first.rotation.z = needle(.4)
  k.box(.39, .78, .41, 1.53, .38, .94, cast)
  k.box(.39, 1.06, .49, .24, .52, .23, brass)
  k.label('V', 1.05, 2.3, .6, .3)
  // The first lamp, and the larger one the "change the load" control puts in its place.
  k.part('lamba')
  const lampA = k.group(3.05, .65, 0)
  k.box(0, .12, 0, 1.35, .24, 1.14, cast, lampA)
  k.cylinder(0, .49, 0, .37, .45, .48, brass, lampA)
  const globeA = k.sphere(0, 1.08, 0, .49, paper, lampA)
  const lampB = k.group(3.05, .65, 0)
  k.box(0, .12, 0, 1.5, .24, 1.3, iron, lampB)
  k.box(0, .45, 0, .9, .42, .7, steel, lampB)
  const globesB = [-.25, .25].map(x => k.sphere(x, 1.0, 0, .36, paper, lampB))
  const glow = [own(globeA), ...globesB.map(own)]
  const lit = new Color('#f2a91f')
  glow.forEach(material => material.emissive.set('#e3a733'))
  // The first cable pair, and a long coiled cable for the "change the cable" control.
  k.part('kablo')
  const cableA = k.group()
  const leads: Point[][] = [
    [[-1.2, .94, -.31], [-.64, .66, -.99], [3.27, .66, -.99], [3.27, .93, -.39]],
    [[-1.2, .94, .36], [-.81, .66, 1.16], [2.8, .66, 1.16], [2.8, .93, .38]],
  ]
  leads.forEach((points, i) => { for (let j = 1; j < points.length; j++) k.rod(points[j - 1], points[j], .042, i ? iron : red, cableA) })
  const cableB = k.group()
  leads.forEach((points, i) => { for (let j = 1; j < points.length; j++) k.rod(points[j - 1], points[j], .022, i ? iron : wood, cableB) })
  for (let i = 0; i < 4; i++) {
    const coil = k.group(1.4 + i * .16, .78, 1.16, cableB)
    coil.rotation.y = Math.PI / 2
    spokeRing(k, .2, .025, 0, wood, coil, 12)
  }
  for (const x of [.17, .64]) k.rod([x, 1.01, .52], [x, .67, x > .4 ? 1.16 : -.99], .031, iron)
  k.part('rotor')
  const speedSign = k.sign(-2.4, 3.0, 0, .42)
  k.part('lamba')
  const loadSign = k.sign(3.05, 2.65, 0, .4)
  k.part('kablo')
  const cableSign = k.sign(1.6, 1.35, 1.5, .4)
  const crankTurns = phase()
  return view => {
    const [speed, load, cable] = view.shown
    const [s, l, c] = view.values
    // The crank and the rotor turn at the set speed, slowed to six tenths so 100 devir/dk can still be followed.
    view.live = s > 0
    const turns = crankTurns(view.seconds, speed / 60 * .6)
    crank.rotation.x = rotor.rotation.x = tau * turns
    // Meter reading: speed, lowered by the heavier load and by the long cable.
    const reading = speed * (1 - .3 * load) * (1 - .15 * cable)
    meter.hand.rotation.z = needle(reading / 100)
    lampA.visible = load < .5
    lampB.visible = load >= .5
    lampA.scale.setScalar(Math.max(.02, 1 - 2 * Math.min(load, .5)))
    lampB.scale.setScalar(Math.max(.02, 2 * Math.max(load - .5, 0)))
    cableA.visible = cable < .5
    cableB.visible = cable >= .5
    const light = clamp((reading - 8) / 60, 0, 1)
    glow.forEach(material => {
      material.color.set(paper).lerp(lit, light)
      material.emissiveIntensity = .55 * light
    })
    const tone = view.solved > .5 ? 'good' : 'plain'
    speedSign.set('İLK 40 → ŞİMDİ ' + s + ' devir/dk', s > 40 && !l && !c ? tone : s === 40 ? 'note' : 'plain')
    loadSign.set(l ? 'YÜK DEĞİŞTİ' : '', 'bad')
    cableSign.set(c ? 'KABLO DEĞİŞTİ' : '', 'bad')
  }
}

/* Watt-saat: power by hours on a chart; the filled area is the energy, the dots mark every 30 Wh plan. */
const wattHours: BenchExhibit = k => {
  k.part('kaide')
  k.box(-.78, .24, -.43, 6.5, .31, 1.03, cast)
  k.part('pano')
  k.box(-.78, 1.9, -.7, 6.31, 3.0, .16, paper)
  const x0 = -3.55, y0 = .82, perHour = .5, perWatt = .046, face = -.6
  k.part('izgara')
  for (let h = 0; h <= 10; h += 2) {
    const x = x0 + h * perHour
    k.rod([x, y0, face], [x, y0 + 50 * perWatt, face], .012, steel)
  }
  for (let w = 0; w <= 50; w += 10) {
    const level = y0 + w * perWatt
    k.rod([x0, level, face], [x0 + 10 * perHour, level, face], .014, steel)
  }
  k.label('0', x0 - .2, y0 - .17, -.5, .2)
  k.label('5 sa', x0 + 5 * perHour, y0 - .2, -.5, .5)
  k.label('10 sa', x0 + 10 * perHour, y0 - .2, -.5, .6)
  k.label('50 W', x0 - .45, y0 + 50 * perWatt, -.5, .55)
  // The 10 W limit of the task.
  k.part('sinir')
  k.rod([x0, y0 + 10 * perWatt, -.56], [x0 + 10 * perHour, y0 + 10 * perWatt, -.56], .02, red)
  k.label('10 W', x0 - .45, y0 + 10 * perWatt, -.5, .55)
  // Every plan of exactly 30 Wh lies on this curve.
  k.part('egri')
  for (let h = .6; h <= 10.01; h += .2) k.sphere(x0 + h * perHour, y0 + 30 / h * perWatt, -.57, .035, '#3e8f52')
  k.label('30 Wh', x0 + 1.25 * perHour + .45, y0 + 24 * perWatt + .1, -.5, .6)
  k.part('alan')
  const fill = k.box(0, 0, -.6, 1, 1, .08, '#a1bea0')
  const fillColor = own(fill)
  const pen = k.sphere(0, 0, -.5, .1, brass)
  k.part('sayac')
  const meter = dial(k, 2.95, 1.64, .1)
  k.label('Wh', 2.97, 2.55, .1, .45)
  k.box(2.95, .57, .07, 1.5, .68, 1.06, cast)
  k.part('alan')
  const sum = k.sign(-.8, .05, .9, .42)
  return view => {
    const [power, hours] = view.shown
    const width = hours * perHour, height = power * perWatt
    fill.visible = width > .005 && height > .005
    fill.scale.set(Math.max(.001, width), Math.max(.001, height), .08)
    fill.position.set(x0 + width / 2, y0 + height / 2, -.6)
    pen.position.set(x0 + width, y0 + height, -.5)
    meter.hand.rotation.z = needle(power * hours / 60)
    const [p, h] = view.values
    const energy = p * h
    const met = p > 0 && p < 10 && Math.abs(energy - 30) < 1e-9
    fillColor.color.set(met ? mint : energy > 30 || p >= 10 ? '#d9a08f' : '#a1bea0')
    sum.set(amount(p) + ' W × ' + amount(h) + ' sa = ' + amount(energy) + ' Wh', met && view.solved > .5 ? 'good' : 'plain')
  }
}

/* Mesaj: three numbered parts, a read-back that shows the gap, and the part sent again. */
const message: BenchExhibit = k => {
  k.part('gonderen')
  radio(k, -2.55, -1.28)
  k.part('alici')
  radio(k, 2.55, -1.28)
  k.part('hat')
  k.rod([-2.24, 1.24, -1.28], [-2.42, .65, -1.51], .035, iron)
  k.rod([-2.42, .65, -1.51], [2.45, .65, -1.51], .035, iron)
  k.rod([2.45, .65, -1.51], [2.24, 1.24, -1.28], .035, iron)
  k.part('gonderen')
  k.label('GÖNDEREN', -2.55, 1.62, -.65, 1.1)
  k.part('alici')
  k.label('ALICI', 2.55, 1.62, -.65, .62)
  const names = ['1 · kuzey patikası', '2 · su kabı', '3 · sabah']
  const trays = [-3.0, 3.0]
  const rows = names.map((name, i) => {
    const z = .25 + i * .62
    const y = 1.0 - i * .3
    k.part('tepsi')
    for (const x of trays) {
      k.box(x, y, z, 2.2, .12, .54, endgrain)
      for (const side of [-1, 1]) k.box(x + side * .95, y / 2, z, .1, y, .38, cast)
    }
    const slip = (x: number) => {
      const g = k.group(x, y + .11, z)
      k.box(0, 0, 0, 1.95, .08, .46, paper, g)
      k.box(-.86, .06, 0, .09, .05, .36, [green, red, blue][i], g)
      k.label(name, .08, .2, .12, .088 * name.length, g)
      return g
    }
    k.part('kartlar')
    slip(trays[0])
    const stored = slip(trays[1])
    // The sender's key for this part lights while it is sent.
    k.part('tus')
    const key = k.box(-1.0 + i * .5, .14, 2.05, .36, .12, .36, iron)
    const keyColor = own(key)
    k.part('hat')
    const packet = k.group(0, 0, 0)
    k.box(0, 0, 0, .7, .18, .45, brass, packet)
    k.label(String(i + 1), 0, .26, 0, .3, packet)
    return { stored, keyColor, packet, y, z }
  })
  k.part('tus')
  k.box(-.5, .06, 2.05, 1.7, .12, .6, cast)
  // The receiver's cover: closed until the content is read back.
  k.part('kapak')
  const cover = k.group(3.0, 1.15, .85)
  k.box(0, 0, 0, 2.35, .08, 1.95, wood, cover)
  k.label('ALDIM', 0, .18, 0, .9, cover)
  k.part('tepsi')
  const empty = k.box(3.0, 0, 0, 2.0, .03, .5, red)
  k.part('alici')
  const reply = k.group(0, 2.2, -.7)
  k.box(0, 0, 0, .9, .18, .55, red, reply)
  const replySign = k.sign(0, .3, 0, .36, reply)
  // While parts are sent again, a pulse in each part's colour runs along the radio link to the receiver.
  const link: [number, number, number][] = [[-2.24, 1.24, -1.28], [-2.42, .65, -1.51], [2.45, .65, -1.51], [2.24, 1.24, -1.28]]
  const legs = link.slice(1).map((to, i) => ({ from: link[i], to, length: Math.hypot(to[0] - link[i][0], to[1] - link[i][1], to[2] - link[i][2]) }))
  const span = legs.reduce((sum, leg) => sum + leg.length, 0)
  k.part('hat')
  const pulses = [green, red, blue].map(color => k.sphere(0, 0, 0, .09, color))
  const along = (part: number): [number, number, number] => {
    let rest = part * span
    for (const { from, to, length } of legs) {
      if (rest <= length) return [0, 1, 2].map(axis => from[axis] + (to[axis] - from[axis]) * rest / length) as [number, number, number]
      rest -= length
    }
    return link[link.length - 1]
  }
  const channel = k.sign(-.3, 1.3, -1.45, .38)
  k.part('alici')
  const result = k.sign(3.0, 2.15, .9, .4)
  return view => {
    const [missing, readback, resend] = view.values
    const open = view.shown[1]
    cover.rotation.x = -1.35 * open
    cover.position.set(3.0, 1.15 + .55 * open, .85 - .95 * open)
    // A part reaches the receiver when it is sent again; the missing one leaves a red gap until then.
    const sent = (i: number) => resend === 4 || resend === i + 1
    const arrived = (i: number) => i !== missing || sent(i)
    rows.forEach((row, i) => {
      row.stored.visible = arrived(i)
      row.keyColor.color.set(sent(i) ? '#ffd86a' : iron)
      // A part sent again travels over the link and settles in the receiver's tray.
      const t = sent(i) ? (view.from[2] === view.values[2] ? 1 : view.progress[2]) : 0
      row.packet.visible = sent(i) && t < 1
      row.packet.position.set(trays[0] + (trays[1] - trays[0]) * t, row.y + .3 + 1.3 * Math.sin(Math.PI * t), row.z)
    })
    view.live = resend > 0
    pulses.forEach((pulse, i) => {
      pulse.visible = resend > 0 && sent(i)
      // The parts sent together leave one after another, a third of the way apart.
      if (pulse.visible) pulse.position.set(...along((view.seconds * .3 + (resend === 4 ? i / 3 : 0)) % 1))
    })
    const row = rows[missing]
    empty.visible = !arrived(missing) && open > .5
    empty.position.set(3.0, row.y + .08, row.z)
    reply.visible = readback === 1 && !arrived(missing)
    replySign.set((missing + 1) + ' ?', 'bad')
    channel.set(resend === 0 ? '' : resend === 4 ? 'TÜMÜ YENİDEN · KANAL MEŞGUL' : 'YENİDEN · ' + resend + '. PARÇA',
      resend === 4 ? 'bad' : resend === missing + 1 ? 'plain' : 'note')
    const complete = rows.every((_, i) => arrived(i))
    result.set(!readback ? '' : complete ? (resend === 4 ? 'TAMAM · 3 PARÇA YENİDEN' : 'MESAJ TAMAM') : (missing + 1) + '. PARÇA YOK',
      !readback ? 'plain' : complete && resend !== 4 ? (view.solved > .5 ? 'good' : 'plain') : 'bad')
  }
}

/* Kesinti: 25 one-watt-hour cells shared out to the loads; what does not fit stacks above in red. */
const budget: BenchExhibit = k => {
  k.part('aku')
  // A low board under the whole set, so every load stands on something.
  k.box(.45, .05, .45, 9.2, .1, 4.3, endgrain)
  const source = k.group(-2.6, 0, .1)
  k.box(0, .25, 0, 2.57, .34, 2.51, iron, source)
  const cellAt = (i: number): Point => [((i % 5) - 2) * .44, .7 + Math.floor(i / 25) * .74, (Math.floor((i % 25) / 5) - 2) * .44]
  const cells = Array.from({ length: 56 }, (_, i) => {
    const [x, y, z] = cellAt(i)
    const body = k.cylinder(x, y, z, .187, .187, .61, steel, source, 14)
    const cap = k.cylinder(x, y + .32, z, .19, .19, .1, steel, source, 14)
    return { body, cap }
  })
  const finishes = [green, '#e0b34a', blue, steel].map(color => {
    const material = (cells[0].cap.material as MeshStandardMaterial).clone()
    material.color.set(color)
    return material
  })
  const over = (cells[0].body.material as MeshStandardMaterial).clone()
  over.color.set('#c8604c')
  const plain = cells[0].body.material
  k.part('telsiz')
  const receiver = radio(k, .3, -.9)
  receiver.scale.setScalar(.85)
  const status = k.sphere(.66, 1.05, -.45, .085, '#c0dd7d')
  const statusColor = own(status)
  k.part('lamba')
  const light = bulb(k, 2.1, -.9)
  k.part('ek-lamba')
  const extra = bulb(k, 3.65, .95)
  for (const glow of [light.glow, extra.glow]) own(glow as Mesh).emissive.set('#e3a733')
  k.part('anahtar')
  const switches = [.3, 2.1, 3.65].map((x, i) => {
    const z = i === 2 ? 1.95 : .7
    k.box(x, .21, z, .65, .25, .67, steel)
    const arm = k.group(x, .37, z)
    k.rod([0, 0, 0], [0, .4, 0], .064, iron, arm)
    k.sphere(0, .43, 0, .114, i === 2 ? red : brass, arm)
    return arm
  })
  k.part('kablo')
  pipe(k, [[-1.3, .31, 1.1], [-.8, .31, 1.1], [-.8, .31, .7], [3.65, .31, .7], [3.65, .31, 1.6]], .037, iron)
  const signs = [k.sign(.3, 2.3, -.9, .36), k.sign(2.1, 2.3, -.9, .36), k.sign(3.75, 2.75, .95, .36)]
  k.assign('telsiz', signs[0].sprite)
  k.assign('lamba', signs[1].sprite)
  k.assign('ek-lamba', signs[2].sprite)
  k.part('aku')
  const total = k.sign(-2.6, 2.9, .1, .44)
  return view => {
    const [radioHours, lampHours, extraHours] = view.shown
    const [r, l, e] = view.values
    // Cells are handed out in order: communication, work light, extra lamp. Past 25, they stack in red.
    const shares = [5 * radioHours, 5 * lampHours, 4 * extraHours]
    const used = Math.round(shares[0] + shares[1] + shares[2])
    cells.forEach(({ body, cap }, i) => {
      const visible = i < Math.max(25, used)
      body.visible = cap.visible = visible
      const owner = i < Math.round(shares[0]) ? 0 : i < Math.round(shares[0] + shares[1]) ? 1 : i < used ? 2 : 3
      cap.material = finishes[owner]
      body.material = i >= 25 ? over : plain
    })
    switches.forEach((arm, i) => { arm.rotation.x = view.shown[i] > .5 ? .7 : -.7 })
    statusColor.color.set(radioHours > .5 ? '#c0dd7d' : iron)
    for (const [lamp, hours] of [[light, lampHours], [extra, extraHours]] as const) {
      lamp.glow.visible = hours > .5
      lamp.glass.visible = !lamp.glow.visible
    }
    const spent = r * 5 + l * 5 + e * 4
    const tone = view.solved > .5 ? 'good' : 'plain'
    signs[0].set('5 W × ' + r + ' sa', r < 2 ? 'bad' : 'plain')
    signs[1].set('5 W × ' + l + ' sa')
    signs[2].set('4 W × ' + e + ' sa')
    total.set(spent + ' / 25 Wh', spent > 25 ? 'bad' : r >= 2 && l === 3 ? tone : 'plain')
  }
}

export default {
  'elektrik-haberlesme/donusum': generator,
  'elektrik-haberlesme/watt-saat': wattHours,
  'elektrik-haberlesme/mesaj': message,
  'elektrik-haberlesme/kesinti': budget,
} satisfies Record<string, BenchExhibit>
