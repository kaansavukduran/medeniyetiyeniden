import {
  CanvasTexture, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry,
  Vector2, Vector3,
} from 'three'
import type { Exhibit } from './kit'

type Kit = Parameters<Exhibit>[0]
type Point = [number, number, number]
const iron = '#253e39', frame = '#4d6d63', brass = '#c88734', steel = '#9eb5af'
const paper = '#f5e6bc', teal = '#50c8b3', plum = '#d589ff', red = '#ea7052'
const yAxis = new Vector3(0, 1, 0)
const fraction = (value: number, max = 1) => Math.min(max, Math.max(0, value))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const valueText = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })
const fmt = (value: number) => valueText.format(value)
const interval = (p: number, samples: number[]) => {
  const i = Math.min(samples.length - 2, Math.floor(Math.max(0, p)))
  return mix(samples[i], samples[i + 1], fraction(p - i))
}

function bolts(k: Kit, points: Point[], parent?: Group) {
  for (const [x, y, z] of points) k.cylinder(x, y, z, .055, .055, .035, '#a7baba', parent, 6)
}

function base(k: Kit, depth = 3.25, width = 9.15) {
  k.box(0, .14, 0, width, .24, depth, iron)
  k.box(0, .28, 0, width - .12, .07, depth - .1, '#829386')
  k.box(0, .36, 0, width - .19, .10, depth - .18, frame)
  k.box(0, .281, depth / 2 + .02, width - .19, .065, .05, brass)
  for (const x of [-width / 2 + .38, width / 2 - .38]) for (const z of [-depth / 2 + .32, depth / 2 - .32]) {
    k.cylinder(x, .045, z, .13, .19, .09, '#233531')
    bolts(k, [[x, .429, z]])
  }
}

function ring(parent: Group, radius: number, thickness: number, color: string, position: Point = [0, 0, 0], alongX = false) {
  const mesh = new Mesh(new TorusGeometry(radius, thickness, 12, 48), new MeshStandardMaterial({ color, roughness: .39, metalness: .32 }))
  mesh.position.set(...position)
  if (alongX) mesh.rotation.y = Math.PI / 2
  mesh.castShadow = true
  parent.add(mesh)
  return mesh
}

function glassLens(parent: Group, radius: number) {
  const steps = 18
  const outline = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    return new Vector2(radius * Math.sin(t * Math.PI / 2), -.035 - .145 * Math.cos(t * Math.PI / 2))
  })
  for (const vertex of outline.slice().reverse()) outline.push(new Vector2(vertex.x, -vertex.y))
  const geometry = new LatheGeometry(outline, 64)
  geometry.rotateZ(-Math.PI / 2)
  geometry.computeVertexNormals()
  const lens = new Mesh(geometry, new MeshPhysicalMaterial({
    color: '#8fe1cd', transparent: true, opacity: .49, roughness: .15, metalness: .14,
    clearcoat: .75, clearcoatRoughness: .12, side: DoubleSide, depthWrite: false,
  }))
  parent.add(lens)
  ring(parent, radius + .058, .05, '#3a6358', [0, 0, 0], true)
  ring(parent, radius + .071, .023, brass, [.063, 0, 0], true)
  return lens
}

function ray(k: Kit, color: string, radius = .019) {
  const material = new MeshBasicMaterial({ color, transparent: true, opacity: .9, toneMapped: false, depthWrite: false })
  const mesh = new Mesh(new CylinderGeometry(radius, radius, 1, 8), material)
  const vector = new Vector3(), start = new Vector3(), end = new Vector3()
  k.root.add(mesh)
  return (a: Point, b: Point, opacity = .9) => {
    start.set(...a); end.set(...b); vector.subVectors(end, start)
    const length = vector.length()
    mesh.visible = opacity > .001 && length > .001
    if (!mesh.visible) return
    mesh.position.copy(start).addScaledVector(vector, .5)
    mesh.quaternion.setFromUnitVectors(yAxis, vector.normalize())
    mesh.scale.y = length
    material.opacity = opacity
  }
}

function photon(k: Kit, color: string) {
  const globe = new Mesh(new SphereGeometry(.035, 12, 8), new MeshBasicMaterial({ color, toneMapped: false }))
  k.root.add(globe)
  return (points: Point[], amount: number, visible = true) => {
    globe.visible = visible
    if (!visible) return
    const lengths = points.slice(1).map((to, i) => Math.hypot(...to.map((a, j) => a - points[i][j])))
    let remaining = ((amount % 1 + 1) % 1) * lengths.reduce((sum, len) => sum + len, 0)
    let i = 0
    for (; i < lengths.length - 1 && remaining > lengths[i]; i++) remaining -= lengths[i]
    const [a, b] = [points[i], points[i + 1]]
    const t = lengths[i] ? remaining / lengths[i] : 0
    globe.position.set(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t))
  }
}

function canvasPanel(parent: Group, width: number, height: number, x: number, y: number, z: number, alongX = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 320
  const context = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  const material = new MeshBasicMaterial({ map: texture, side: DoubleSide, toneMapped: false })
  const mesh = new Mesh(new PlaneGeometry(width, height), material)
  mesh.position.set(x, y, z)
  if (alongX) mesh.rotation.y = Math.PI / 2
  parent.add(mesh)
  let drawn: string | undefined
  const update = (key: string, draw: (ctx: CanvasRenderingContext2D) => void) => {
    if (drawn === key) return
    drawn = key
    context.clearRect(0, 0, 320, 320)
    draw(context)
    texture.needsUpdate = true
  }
  return { mesh, update }
}

function terminal(k: Kit, x: number, y: number, z: number, width: number, height: number, parent = k.root) {
  k.box(x, y, z, width + .12, height + .12, .18, iron, parent)
  k.box(x, y, z + .103, width + .015, height + .01, .042, brass, parent)
  const output = canvasPanel(parent, width - .06, height - .06, x, y, z + .132)
  return (top: string, reading: string, accent = '#d1f2cb', note?: string) => output.update(top + '|' + reading + accent + note, ctx => {
    ctx.fillStyle = '#183831'; ctx.fillRect(0, 0, 320, 320)
    ctx.fillStyle = '#90bcac'; ctx.textAlign = 'center'; ctx.font = '700 34px sans-serif'
    ctx.fillText(top, 160, 78, 294)
    ctx.fillStyle = accent; ctx.font = '700 57px sans-serif'; ctx.fillText(reading, 160, 191, 294)
    if (note) { ctx.fillStyle = '#c2cda9'; ctx.font = '600 29px sans-serif'; ctx.fillText(note, 160, 263, 294) }
  })
}

function stand(k: Kit, parent: Group, height: number, x = 0, z = 0) {
  k.box(x, .48, z, .53, .15, .89, iron, parent)
  k.box(x, .58, z, .35, .11, .63, steel, parent)
  k.cylinder(x, (.61 + height) / 2, z, .065, .096, height - .61, frame, parent, 16)
  k.cylinder(x, height - .16, z, .13, .13, .12, brass, parent)
  bolts(k, [[x - .17, .57, z - .32], [x + .17, .57, z + .32]], parent)
}

function opticalRails(k: Kit) {
  for (const z of [-.35, .35]) k.rod([-4.47, .46, z], [4.39, .46, z], .052, '#b2c4b7')
  for (const x of [-4.45, -2.8, -.7, 1.5, 4.35]) k.box(x, .425, 0, .13, .065, .94, iron)
  for (let i = -15; i <= 14; i++) {
    const major = i % 5 === 0
    k.box(i * .28, .418, .65, .035, .022, major ? .18 : .095, major ? paper : steel)
  }
}

const optics: Exhibit = k => {
  base(k, 3.12)
  opticalRails(k)
  const center = 1.56, arrowHeight = .67
  const lens = k.group(0, center, 0)
  glassLens(lens, .74)
  stand(k, k.root, .93)
  k.label('f = 15 cm', 0, 2.59, -.26, 1.35)
  const object = k.group(-2.1, 0, 0)
  stand(k, object, 1.2)
  k.box(-.08, center + .14, 0, .13, 1.47, .83, '#415d4f', object)
  k.box(.004, center + .14, 0, .04, 1.32, .72, paper, object)
  k.rod([.03, center, 0], [.03, center + arrowHeight, 0], .026, '#aa4b25', object)
  k.rod([.03, center + arrowHeight, 0], [.03, center + arrowHeight - .13, .11], .022, '#aa4b25', object)
  k.rod([.03, center + arrowHeight, 0], [.03, center + arrowHeight - .13, -.11], .022, '#aa4b25', object)
  k.box(-.12, center + .14, 0, .08, 1.32, .72, '#ad9459', object)
  const screen = k.group(1.47, 0, 0)
  screen.userData.screenRail = true
  stand(k, screen, .88)
  const monitorY = 1.66, monitorHeight = 1.84
  k.box(0, monitorY, 0, .11, monitorHeight + .12, 1.18, iron, screen)
  k.box(.073, monitorY, 0, .043, monitorHeight + .043, 1.106, brass, screen)
  const panel = canvasPanel(screen, 1.07, monitorHeight, .104, monitorY, 0, true)
  const front = canvasPanel(screen, 1.07, monitorHeight, -.059, monitorY, 0, true)
  const readout = terminal(k, 3.37, .92, 1.14, 1.87, .83)
  const rays = [ray(k, '#ff823c'), ray(k, '#ff823c'), ray(k, '#4df5d0'), ray(k, '#4df5d0')]
  const glow = [photon(k, '#ffaf71'), photon(k, '#69ffe4')]
  return (position, seconds) => {
    const u = interval(position, [30, 30, 60, 60]), v = interval(position, [21, 30, 30, 20])
    const image = 1 / (1 / 15 - 1 / u)
    object.position.x = -.07 * u
    screen.position.x = .07 * v
    const source: Point = [object.position.x + .028, center + arrowHeight, 0]
    const top: Point = [0, source[1], 0], mid: Point = [0, center, 0]
    const topHit: Point = [screen.position.x - .066, center + arrowHeight * (1 - v / 15), 0]
    const middleHit: Point = [screen.position.x - .066, center - arrowHeight * v / u, 0]
    rays[0](source, top); rays[1](top, topHit); rays[2](source, mid); rays[3](mid, middleHit)
    glow[0]([source, top, topHit], seconds * 1.2)
    glow[1]([source, mid, middleHit], seconds * 1.2 + .38)
    const y = (y: number) => 160 - (y - monitorY) * 320 / monitorHeight
    const a = y(topHit[1]), b = y(middleHit[1]), axis = y(center)
    const sharp = Math.abs(v - image) < .004
    const stamp = (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = '#cbe3c6'; ctx.fillRect(0, 0, 320, 320)
      ctx.strokeStyle = '#a1c2a9'; ctx.lineWidth = 1
      for (let row = 16; row < 320; row += 26) { ctx.beginPath(); ctx.moveTo(0, row); ctx.lineTo(320, row); ctx.stroke() }
      ctx.strokeStyle = '#638674'; ctx.beginPath(); ctx.moveTo(33, axis); ctx.lineTo(287, axis); ctx.stroke()
      const tip = (a + b) / 2, spread = Math.min(25, Math.abs(a - b) * .48)
      for (const index of sharp ? [0] : [-1, -.63, -.28, 0, .28, .63, 1]) {
        const x = 160 + index * Math.max(2, spread)
        ctx.globalAlpha = sharp ? 1 : .17
        ctx.strokeStyle = sharp ? '#145349' : '#5c567f'; ctx.lineWidth = sharp ? 8 : 11
        ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x, axis); ctx.lineTo(x, tip + index * spread * .3)
        ctx.lineTo(x - 14, tip + index * spread * .3 - 17); ctx.moveTo(x, tip + index * spread * .3); ctx.lineTo(x + 14, tip + index * spread * .3 - 17); ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = '#bc4f2c'; ctx.beginPath(); ctx.arc(158, a, 5, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#087e63'; ctx.beginPath(); ctx.arc(162, b, 5, 0, Math.PI * 2); ctx.fill()
    }
    const key = `${Math.round(a)}:${Math.round(b)}:${sharp}`
    panel.update(key, stamp); front.update(key, stamp)
    readout('EKRAN · ODAK', fmt(v) + ' · ' + fmt(image) + ' cm', sharp ? '#c1f9c5' : '#f4ce93', sharp ? 'Işınlar birleşiyor' : 'Ekran odağın dışında')
  }
}

function sampleCup(k: Kit, x: number, z: number) {
  const cup = k.group(x, 0, z)
  k.cylinder(0, .48, 0, .76, .8, .14, iron, cup)
  const wall = new Mesh(new CylinderGeometry(.69, .64, 1.04, 64, 1, true), new MeshPhysicalMaterial({
    color: '#bfefe6', transparent: true, opacity: .45, side: DoubleSide, depthWrite: false,
    roughness: .12, clearcoat: 1,
  }))
  wall.position.set(0, 1.05, 0); cup.add(wall)
  k.cylinder(0, .92, 0, .645, .615, .72, '#508f91', cup, 48)
  const ripple = ring(cup, .52, .009, '#c6eddd', [0, 1.283, 0])
  ripple.rotation.x = Math.PI / 2
  ripple.castShadow = false
  ripple.material.transparent = true
  ripple.material.depthWrite = false
  const mouth = ring(cup, .69, .035, '#b2d6ca', [0, 1.58, 0]); mouth.rotation.x = Math.PI / 2
  const wrap = new Group(); cup.add(wrap)
  for (const sy of [.68, .84, 1, 1.16, 1.32]) {
    const band = ring(wrap, .688 + (sy - .68) * .065, .078, '#b88349', [0, sy, 0]); band.rotation.x = Math.PI / 2
  }
  k.rod([0, 1.21, 0], [0, 2.05, 0], .042, steel, cup)
  const thermo = k.group(.87, .47, .19, cup)
  k.box(0, .95, 0, .29, 1.66, .16, iron, thermo)
  k.box(0, .97, .095, .195, 1.46, .032, '#dfe9c5', thermo)
  for (let i = 0; i < 7; i++) k.box(.042, .34 + i * .212, .117, .10, .012, .015, iron, thermo)
  const bar = k.box(-.025, .85, .129, .047, 1, .018, red, thermo)
  const meter = terminal(k, 0, 2.12, -.45, 1.79, .82, cup)
  return { wrap, bar, meter, ripple }
}

const experiment: Exhibit = k => {
  base(k, 3.48)
  const left = sampleCup(k, -2.45, -.1), right = sampleCup(k, .9, -.1)
  const data = terminal(k, 3.14, 1.08, .86, 1.88, .95)
  const air = k.label('Eş su · Aynı ortam', 0, 3.01, -.49, 2.55)
  return (position, seconds) => {
    const time = fraction(position - 1, 2) * 5, sleeve = fraction(position)
    const tBare = 20 + 20 * Math.exp(-Math.log(2) * time / 10)
    const tWrap = 20 + 20 * Math.exp(-mix(Math.log(2), Math.log(4 / 3), sleeve) * time / 10)
    left.wrap.visible = false
    right.wrap.visible = sleeve > .001
    right.wrap.scale.set(1, .18 + .82 * sleeve, 1)
    right.wrap.position.y = .94 * (1 - sleeve)
    for (const [cup, field, temp] of [[left, 'AÇIK KAP', tBare], [right, sleeve > .5 ? 'YALITIM' : 'İKİNCİ KAP', tWrap]] as const) {
      const level = (temp - 20) / 20 * 1.24
      cup.bar.scale.y = Math.max(.01, level)
      cup.bar.position.y = .31 + level / 2
      cup.meter(field, fmt(temp) + ' °C', '#daf3c2', 'Başlangıç 40 °C')
    }
    for (const [index, cup] of [left, right].entries()) {
      const swell = (seconds * .64 + index * .4) % 1
      const size = mix(.28, 1.08, swell)
      cup.ripple.scale.set(size, size, 1)
      cup.ripple.material.opacity = .32 * (1 - swell)
    }
    data(fmt(time) + ' DAKİKA', '+' + fmt(tWrap - tBare) + ' °C', '#f3d6a0', 'İki kaptaki fark')
    air.position.y = 3.01 + .018 * Math.sin(seconds * 2)
  }
}

const lensQuality: Exhibit = k => {
  base(k, 3.24)
  opticalRails(k)
  const holder = k.group(-.5, 1.57, 0)
  glassLens(holder, .65)
  stand(k, k.root, .93, -.5)
  const flaw = k.group(0, 0, 0, holder)
  for (const [a, b] of [[[-.12, .32, .17], [-.16, .20, .16]], [[-.16, .20, .16], [-.17, .11, .22]], [[-.17, .11, .22], [-.18, -.03, .24]]] as [Point, Point][]) k.rod(a, b, .017, '#b06d3e', flaw)
  const target = k.group(-3.15, 0, 0)
  stand(k, target, 1.08)
  k.box(0, 1.53, 0, .14, 1.35, 1.42, '#627966', target)
  k.box(.081, 1.53, 0, .04, 1.18, 1.24, '#e9ddbb', target)
  for (let i = -4; i <= 4; i++) k.box(.11, 1.56, i * .125, .021, .78, .041, '#354c43', target)
  const standScreen = k.group(2.1, 0, 0)
  stand(k, standScreen, .96)
  k.box(0, 1.59, 0, .13, 1.62, 1.66, iron, standScreen)
  const panel = canvasPanel(standScreen, 1.57, 1.52, .079, 1.59, 0, true)
  const copier = terminal(k, -.32, .71, 1.19, 2.43, .49)
  const beam = [ray(k, '#fff1a6', .014), ray(k, '#ffe494', .014), ray(k, '#ff8457', .012), ray(k, '#ff8457', .012)]
  const pulse = photon(k, '#fff6b8')
  return (position, seconds) => {
    const recorded = fraction(position - 1), scratch = fraction(position - 2)
    flaw.visible = scratch > .33
    const start: Point = [-3.03, 1.56, 0], center: Point = [-.5, 1.57, 0], target: Point = [2.02, 1.61, 0]
    beam[0](start, center, .4 + .25 * recorded); beam[1](center, target, .22 + .43 * recorded)
    beam[2](center, [2.03, 1.97, .61], scratch * .57); beam[3](center, [2.03, 1.40, -.49], scratch * .46)
    pulse([start, center, target], seconds * .72)
    panel.update(`${Math.round(recorded * 14)}:${Math.round(scratch * 13)}`, ctx => {
      ctx.fillStyle = '#eee7cc'; ctx.fillRect(0, 0, 320, 320)
      ctx.globalAlpha = recorded
      for (let i = 0; i < 10; i++) {
        ctx.globalAlpha = recorded * (i > 6 ? 1 - scratch * .65 : 1)
        ctx.fillStyle = '#354b49'; ctx.fillRect(38 + i * 24, 72, 8, 174)
      }
      ctx.globalAlpha = scratch * .37; ctx.fillStyle = '#c18356'; ctx.beginPath(); ctx.ellipse(254, 167, 42, 96, -.4, 0, Math.PI * 2); ctx.fill()
      ctx.globalAlpha = 1
    })
    copier('AYNI YÜZEY BİÇİMİ', recorded < .1 ? 'Profil' : scratch < .5 ? 'Temiz görüntü' : 'Kenarda saçılma')
  }
}

const temperature: Exhibit = k => {
  base(k, 3.44)
  const x = -2.03, z = -.07
  k.box(x, 1.58, z - .73, 2.84, 2.39, .21, '#5c8580')
  for (const dx of [-1.36, 1.36]) k.box(x + dx, 1.58, z, .19, 2.39, 1.47, '#8aa99d')
  k.box(x, .50, z, 2.93, .18, 1.55, frame); k.box(x, 2.76, z, 2.93, .2, 1.55, frame)
  for (const y of [1.03, 1.68]) {
    k.box(x, y, z, 2.57, .076, 1.35, '#b6cdc2')
    for (const dx of [-.82, .08]) {
      k.box(x + dx, y + .18, z, .78, .29, .69, paper)
      k.box(x + dx, y + .20, z + .36, .42, .10, .025, dx < 0 ? '#a28f65' : brass)
    }
  }
  const probe = k.group(x + .87, 1.59, .17)
  k.rod([0, 0, 0], [.62, 0, 0], .03, brass, probe)
  k.box(.39, .04, 0, .16, .103, .10, iron, probe)
  const board = k.group(1.56, .42, -.12)
  k.box(0, .09, 0, 3.33, .18, 1.62, '#5f7f72', board)
  k.box(0, .92, -.28, 3.28, 1.77, .27, '#8da59a', board)
  const one = terminal(k, -.81, 1.19, -.08, 1.35, .96, board)
  const two = terminal(k, .81, 1.19, -.08, 1.35, .96, board)
  const delta = terminal(k, 0, .38, -.09, 2.42, .53, board)
  const ribbon = ray(k, '#b9e78b', .024)
  return (position, seconds) => {
    const step = Math.round(position)
    probe.position.z = mix(.17, .38, fraction(position))
    const leadX = x + .87 + .62
    ribbon([leadX, probe.position.y, probe.position.z], [1.56 - .84, 1.4, .16], .42 + .12 * Math.sin(seconds * 3))
    one('09:00 · İÇ RAF', '4 °C')
    two('09:30 · İÇ RAF', step >= 1 ? '7 °C' : '—', '#e8d297')
    delta('ÖRNEK ÜRÜN', step >= 2 ? '+3 °C · 30 dk' : 'Ölçüm kaydı', step >= 3 ? '#bef2c4' : '#e8d297')
  }
}

const wafer: Exhibit = k => {
  base(k, 4.10)
  k.box(0, .43, .30, 8.48, .12, 1.67, '#678378')
  for (const z of [-.15, .75]) k.rod([-4.20, .53, z], [4.18, .53, z], .045, steel)
  for (const x of [-3.9, -2, 0, 2, 4]) {
    k.box(x, .477, .30, .115, .077, 1.26, iron)
    k.box(x, .426, 1.29, .055, .031, .21, brass)
  }
  for (const x of [-3.8, 3.75]) {
    k.box(x, 1.66, -1.59, .22, 2.6, .43, frame)
    k.box(x, .48, -1.5, .5, .12, .58, iron)
  }
  k.box(0, 2.95, -1.58, 7.8, .22, .46, iron)
  k.box(0, 3.1, -1.58, 7.45, .092, .22, brass)
  const source: Point = [-3.55, 1.13, -.9], collector: Point = [-2.63, 1.38, -1.05]
  const fold: Point = [-1.55, 2.24, -.97], mask: Point = [-.45, 2.8, -.91]
  const projectOne: Point = [.64, 2.24, -.59], projectTwo: Point = [1.38, 1.38, -.17]
  k.box(source[0], .73, source[2], .98, .53, .90, iron)
  k.cylinder(source[0], 1.01, source[2], .16, .35, .26, brass)
  k.sphere(...source, .123, '#f5da93')
  for (const [index, [x, y, z]] of [collector, fold, projectOne, projectTwo].entries()) {
    const support = k.group(x, y, z)
    support.rotation.y = index % 2 ? -.25 : .85
    support.rotation.x = index % 2 ? -.59 : .36
    ring(support, .21, .045, '#665689')
    const mirror = new Mesh(new CylinderGeometry(.197, .215, .07, 32), new MeshPhysicalMaterial({
      color: '#b7afd5', roughness: .22, metalness: .64, clearcoat: .60,
    }))
    mirror.rotation.x = Math.PI / 2
    support.add(mirror)
    k.rod([x, y, z - .08], [x, y, -1.57], .044, steel)
    if (y < 2.7) k.rod([x, y, -1.65], [x, 2.84, -1.65], .036, frame)
  }
  const reticle = k.group(...mask)
  reticle.rotation.x = -.23
  k.box(0, 0, 0, 1.02, .093, .47, frame, reticle)
  for (const x of [-.24, 0, .24]) k.box(x, -.048, 0, .092, .019, .335, '#d5b6e3', reticle)
  const sample = k.group(-3.18, 0, .32)
  k.box(0, .598, 0, 1.31, .13, 1.10, iron, sample)
  k.cylinder(0, .713, 0, .55, .57, .09, '#778d9d', sample, 48)
  const crystal = k.box(0, .852, 0, .59, .25, .52, '#a6abca', sample)
  crystal.rotation.y = .33
  const coat = k.cylinder(0, .771, 0, .525, .525, .025, '#bdded0', sample, 48)
  const print = k.group(0, .793, 0, sample)
  for (const x of [-.125, 0, .125]) k.box(x, .001, 0, .049, .012, .41, '#626a94', print)
  k.box(.29, .002, .20, .14, .014, .026, '#e3a448', print)
  k.box(.345, .002, .25, .027, .014, .13, '#e3a448', print)
  const inspection = k.group(3.32, 0, .32)
  k.box(.21, .49, -.60, .57, .14, .45, frame, inspection)
  k.box(.28, 1.29, -.65, .21, 1.54, .24, steel, inspection)
  const reader = k.group(0, 1.96, 0, inspection)
  k.box(.13, 0, -.39, .59, .17, .72, iron, reader)
  k.cylinder(0, -.132, 0, .19, .15, .19, teal, reader)
  k.cylinder(0, -.251, 0, .11, .09, .079, brass, reader)
  k.box(.277, -.02, -.721, .28, .18, .11, frame, reader)
  const code = terminal(k, -2.8, .735, 1.43, 1.64, .62)
  k.label('Maske', -.45, 3.37, -.50, 1.10)
  const beams = Array.from({ length: 6 }, () => ray(k, '#da9bff', .020))
  const dots = Array.from({ length: 5 }, () => photon(k, '#e7a8ff'))
  const testRay = ray(k, '#acebdc', .017)
  return (position, seconds) => {
    sample.position.x = interval(position, [-3.18, -1.80, 1.82, 3.32])
    crystal.visible = position < .53; coat.visible = position >= .53
    print.visible = position > 1.53
    print.scale.set(1, 1, Math.max(.04, fraction((position - 1.45) * 1.82)))
    const target: Point = [sample.position.x + .02, .801, sample.position.z]
    const trajectory = [source, collector, fold, mask, projectOne, projectTwo, target]
    const exposure = fraction((position - 1.2) * 2.4) * fraction((2.78 - position) * 3)
    for (const [i, beam] of beams.entries()) beam(trajectory[i], trajectory[i + 1], exposure * .86)
    dots.forEach((glow, i) => glow(trajectory, seconds * .85 + i / dots.length, exposure > .24))
    const measure = fraction((position - 2.57) / .43)
    reader.position.y = 1.96 - measure * .78
    testRay([3.32, reader.position.y - .29, .32], [3.32, .802, .32], measure > .74 ? .8 : 0)
    code('P-07', ['Malzeme', 'Plaka', 'Üç çizgi', 'Ölçüm'][Math.round(position)], exposure > .1 ? '#ead0fd' : '#cff2ca')
  }
}

function witnessCross(k: Kit, parent: Group, x: number, y: number, z: number, color: string) {
  k.box(x, y, z, .30, .018, .04, color, parent)
  k.box(x, y, z, .041, .018, .31, color, parent)
}

const layers: Exhibit = k => {
  base(k, 4.33)
  const metal = '#8b6133', low = '#3d8f80', high = '#ae5739'
  k.box(0, .56, 0, 7.30, .29, 3.28, iron)
  k.box(0, .72, 0, 6.63, .10, 2.73, steel)
  k.box(0, .796, 0, 6.24, .052, 2.54, '#71a89d')
  const ruler = [-3.15, -2.7, -2.25, -1.8, -1.35, -.9, -.45, 0, .45, .9, 1.35, 1.8, 2.25, 2.7, 3.15]
  for (const x of ruler) k.box(x, .783, 1.40, .028, .014, .16, '#55766b')
  const anchor: Point = [-2.51, .826, -.66]
  const remote: Point = [2.60, .826, .12], contact: Point = [2.29, .826, .83]
  const lines: Point[][] = [
    [[-1.8, .829, -.78], [0, .829, -.78], [.52, .829, -.38], [2.13, .829, -.38]],
    [[-1.85, .829, -.20], [-.49, .829, -.20], [0, .829, .27], [1.4, .829, .27]],
    [[-1.79, .829, .52], [.41, .829, .52], [.9, .829, .83], contact],
  ]
  for (const points of lines) {
    for (let i = 1; i < points.length; i++) k.rod(points[i - 1], points[i], .045, low)
    for (const p of [points[0], points[points.length - 1]]) k.cylinder(...p, .10, .11, .035, metal)
  }
  witnessCross(k, k.root, ...anchor, low); witnessCross(k, k.root, ...remote, low)
  for (const x of [-3.18, 3.18]) for (const z of [-1.36, 1.36]) {
    k.cylinder(x, .79, z, .14, .16, .18, brass, k.root, 12)
    k.cylinder(x, .96, z, .040, .053, .16, steel)
  }
  const overlay = k.group(...anchor)
  const plastic = k.box(-anchor[0], .118, -anchor[2], 6.25, .053, 2.54, '#daae75', overlay)
  plastic.material = new MeshPhysicalMaterial({ color: '#ddae74', transparent: true, opacity: .21, depthWrite: false, roughness: .61 })
  plastic.castShadow = false
  for (const path of lines) {
    const points = path.map(([x, , z]) => [x - anchor[0], .149, z - anchor[2]] as Point)
    for (let i = 1; i < points.length; i++) k.rod(points[i - 1], points[i], .034, high, overlay)
    for (const p of [points[0], points[points.length - 1]]) k.cylinder(...p, .072, .072, .032, high, overlay)
  }
  witnessCross(k, overlay, 0, .149, 0, high)
  witnessCross(k, overlay, remote[0] - anchor[0], .149, remote[2] - anchor[2], high)
  const pin = k.group(0, .49, 0, overlay)
  k.rod([0, -.34, 0], [0, .12, 0], .042, brass, pin)
  k.cylinder(0, .14, 0, .14, .13, .10, frame, pin)
  const readout = terminal(k, 3.25, 1.28, -1.48, 2.12, .72)
  const gap = ray(k, '#fdba8e', .025)
  return (position) => {
    const dx = interval(position, [29, 0, 0]) * .022, dz = interval(position, [-14, 0, 0]) * .022
    const angle = interval(position, [8, 8, 0]) * Math.PI / 180
    overlay.position.set(anchor[0] + dx, anchor[1], anchor[2] + dz)
    overlay.rotation.y = -angle
    overlay.updateMatrixWorld(true)
    const end = overlay.localToWorld(new Vector3(contact[0] - anchor[0], .153, contact[2] - anchor[2]))
    const error = Math.hypot(end.x - contact[0], end.z - contact[2])
    gap([contact[0], 1.005, contact[2]], [end.x, 1.005, end.z], error > .018 ? .94 : 0)
    readout('MASKE · UZAK UÇ', error < .014 ? 'Hizalı' : fmt(error / .088) + ' b. fark', error < .014 ? '#c7f6c5' : '#f1ca93',
      Math.abs(dx) + Math.abs(dz) < .012 ? 'Sol işaret örtüşüyor' : 'Öteleme ve dönme')
  }
}

function folder(k: Kit, x: number, y: number, z: number, color: string) {
  const group = k.group(x, y, z)
  k.box(0, .13, -.05, 1.30, .115, .83, '#a1835d', group)
  k.box(0, .219, .01, 1.17, .10, .76, paper, group)
  k.box(0, .16, .36, 1.13, .075, .025, color, group)
  k.box(-.32, .277, -.26, .23, .023, .17, color, group)
  return group
}

const modelSource: Exhibit = k => {
  base(k, 3.87)
  k.box(-2.32, 1.09, -.51, 3.05, 1.37, 2.03, '#6e8c78')
  k.box(-2.32, 1.80, -.51, 3.18, .16, 2.07, iron)
  for (const y of [.67, 1.20]) k.box(-2.32, y, .52, 2.64, .23, .07, '#586a5f')
  const old = folder(k, -2.32, .54, .58, '#a86442'), now = folder(k, -2.32, 1.07, .58, '#4c9c87')
  const oldReading = terminal(k, 0, .13, .41, 1.14, .32, old)
  const newReading = terminal(k, 0, .13, .41, 1.14, .32, now)
  const viewer = k.group(2.02, 0, -.30)
  k.box(0, .50, 0, 3.14, .19, 1.48, iron, viewer)
  k.box(0, .74, -.44, .27, .49, .29, frame, viewer)
  const screen = terminal(k, 0, 1.57, -.21, 2.85, 1.26, viewer)
  k.label('Örnek stok kayıtları', -2.32, 2.16, .03, 2.39)
  const linkOne = ray(k, '#ffba62', .021), linkTwo = ray(k, '#67e8c2', .021)
  const tailOne = ray(k, '#ffba62', .021), tailTwo = ray(k, '#67e8c2', .021)
  const packet = photon(k, '#8febcc')
  return (position, seconds) => {
    const stage = Math.round(position), fresh = stage === 2
    old.position.z = .57 + .57 * (1 - fraction(position))
    now.position.z = .57 + .60 * fraction(position)
    oldReading('05 MAYIS', '40 adet', '#f0d19c')
    newReading('06 MAYIS', '26 adet', '#caefd0')
    screen('MODEL ÖZETİ', fresh ? '26 adet' : '40 adet', fresh ? '#cdf3cc' : '#f5cb91', fresh ? '06 Mayıs kaydı' : '05 Mayıs kaydı')
    const from: Point = [-1.68, fresh ? 1.338 : .81, (fresh ? now : old).position.z + .20]
    const mid: Point = [.08, fresh ? 1.34 : .92, .83], to: Point = [1.8, 1.324, -.35]
    linkOne(from, mid, fresh ? .0 : .87); linkTwo(from, mid, fresh ? .89 : 0)
    tailOne(mid, to, fresh ? 0 : .87); tailTwo(mid, to, fresh ? .89 : 0)
    packet([from, mid, to], seconds * .67)
  }
}

const handover: Exhibit = k => {
  base(k, 3.72)
  k.box(-2.55, .58, -.10, 2.72, .27, 1.81, '#897f63')
  k.box(-2.55, .76, -.10, 2.56, .10, 1.68, '#afa17d')
  const files = folder(k, -2.52, .79, -.22, '#538b72')
  files.scale.set(1.72, 1.20, 1.53)
  const backup = k.group(-2.53, .85, .2)
  k.box(0, .084, 0, .92, .163, .45, '#536f6c', backup)
  k.box(-.10, .17, 0, .49, .034, .38, brass, backup)
  for (let i = 0; i < 4; i++) k.box(.26 + i * .039, .173, 0, .012, .039, .28, steel, backup)
  const source = terminal(k, -2.51, 1.47, -.50, 2.21, .66)
  const box = k.group(1.63, 0, -.16)
  k.box(0, 1.33, 0, 3.66, 1.80, 1.68, '#677f73', box)
  k.box(0, 2.25, 0, 3.74, .12, 1.77, iron, box)
  k.box(0, .474, 0, 3.74, .14, 1.77, frame, box)
  bolts(k, [[-1.7, 2.32, -.65], [1.7, 2.32, -.65]], box)
  for (let i = 0; i < 7; i++) k.box(-1.35 + i * .40, .618, .851, .13, .027, .035, '#2f5148', box)
  const ringFace = ring(box, .47, .046, brass, [-1.01, 1.39, .88])
  ringFace.scale.z = .72
  const gauge = canvasPanel(box, .917, .917, -1.01, 1.39, .882)
  const gaugeNeedle = k.group(-1.01, 1.39, .895, box)
  k.rod([0, -.047, 0], [0, .32, 0], .024, '#b5652b', gaugeNeedle)
  k.sphere(0, 0, 0, .043, iron, gaugeNeedle)
  gauge.update('scale', ctx => {
    ctx.fillStyle = '#f3ddaf'; ctx.fillRect(0, 0, 320, 320)
    ctx.strokeStyle = '#8a7f63'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(160, 160, 144, 0, Math.PI * 2); ctx.stroke()
    for (let i = 0; i <= 8; i++) {
      const a = -2.42 + i * 4.84 / 8
      ctx.strokeStyle = '#384f44'; ctx.lineWidth = 5; ctx.beginPath()
      ctx.moveTo(160 + 119 * Math.sin(a), 160 - 119 * Math.cos(a))
      ctx.lineTo(160 + 100 * Math.sin(a), 160 - 100 * Math.cos(a)); ctx.stroke()
    }
  })
  const machine = terminal(k, .64, 1.45, .87, 1.61, .74, box)
  const dock = k.box(-1.29, .77, .87, .49, .12, .24, brass, box)
  dock.userData.step = 2
  const lamp = k.sphere(1.31, .78, .935, .073, '#d4aa64', box)
  const lampState = lamp.material
  const line = ray(k, '#65eabb', .025)
  return (position, seconds) => {
    const stage = Math.round(position), started = fraction(position - 2), measure = started * 18
    backup.position.x = interval(position, [-2.53, -2.53, -.16, -.16, -.16])
    backup.position.y = interval(position, [.85, .85, .67, .67, .67])
    backup.position.z = interval(position, [.20, .20, .54, .54, .54])
    source('DEVİR KAYDI', stage === 1 ? 'Erişim eksik' : 'Sürüm 3', stage === 1 ? '#f5cc97' : '#c5f3cd', stage >= 2 ? 'Yedek doğrulandı' : 'Hedef 18 mm')
    gaugeNeedle.rotation.z = (73 - measure * 8) * Math.PI / 180
    machine('İLK ÇIKTI', stage < 3 ? '—' : fmt(measure) + ' mm', started === 1 ? '#c6f5b9' : '#f7c991', stage === 4 ? 'Doğrulandı' : 'Tezgâh durumu')
    lampState.color.set(started === 1 ? '#b5f6a5' : '#e7b66c')
    lampState.emissive.set(started === 1 ? '#3f9140' : '#35210c')
    line([-1.15, .69, .52], [.34, .69, .71], stage >= 2 ? .57 + .16 * Math.sin(seconds * 3) : 0)
  }
}

export const scienceExhibits: Record<string, Exhibit> = {
  'bilim-optik/deney': experiment,
  'bilim-optik/odak': optics,
  'bilim-optik/mercek-uretimi': lensQuality,
  'bilim-optik/soguk-zincir': temperature,
  'ileri-uretim/malzeme-den-desene': wafer,
  'ileri-uretim/katmanlar': layers,
  'ileri-uretim/model-dogrulama': modelSource,
  'ileri-uretim/devir': handover,
}

// Parts shared with the "Kendin dene" bench scenes in src/benches/.
export { iron, frame, brass, steel, paper, teal, plum, red, base, bolts, ring, glassLens, ray, canvasPanel, terminal, stand, opticalRails, sampleCup, witnessCross, folder }
