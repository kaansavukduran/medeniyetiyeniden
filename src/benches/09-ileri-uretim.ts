// "Kendin dene" scenes of chapter 9. Contract: README.md, "Kendin dene sahneleri".
import { MeshPhysicalMaterial, MeshStandardMaterial, type Mesh } from 'three'
import type { BenchExhibit } from '../exhibits/kit'
import { blend } from '../exhibits/kit'
import { base, brass, folder, frame, iron, paper, plum, ray, red, steel, teal, terminal, witnessCross } from '../exhibits/science'

type Point = [number, number, number]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const along = (p: number, xs: number[]) => {
  const i = Math.min(xs.length - 2, Math.max(0, Math.floor(p)))
  return mix(xs[i], xs[i + 1], Math.min(1, Math.max(0, p - i)))
}
function own(mesh: Mesh) {
  mesh.material = (mesh.material as MeshStandardMaterial).clone()
  return mesh.material as MeshStandardMaterial
}
/** A fixed caption; a sign keeps its letters the same size whatever the text length. */
function caption(k: Parameters<BenchExhibit>[0], text: string, x: number, y: number, z: number, height = .34) {
  k.sign(x, y, z, height).set(text)
}
function glow(material: MeshStandardMaterial, on: boolean, color: string, off = '#5d6a64') {
  material.color.set(on ? color : off)
  material.emissive.set(on ? color : '#000000')
  material.emissiveIntensity = on ? .45 : 0
}

// Four stations on one carriage rail. The wafer travels along them; the measuring head reads two thicknesses, and a red flag marks where it is sent back.
const wafer: BenchExhibit = k => {
  k.part('masa')
  base(k, 3.7)
  const stations = [-3.15, -1.05, 1.05, 3.15]
  k.part('ray')
  for (const z of [.08, .62]) k.rod([-4.2, .5, z], [4.2, .5, z], .045, steel)
  for (const x of stations) k.box(x, .47, .35, .12, .07, 1.0, iron)
  // Material: a raw ingot and chunks on a pedestal.
  k.part('malzeme')
  k.box(stations[0], .59, -.95, 1.3, .36, .9, frame)
  k.rod([stations[0] - .45, 1.0, -.95], [stations[0] + .45, 1.0, -.95], .24, '#a6abca')
  for (const [dx, dz] of [[-.4, -.55], [.35, -.6], [0, -.5]]) k.sphere(stations[0] + dx, .86, -.95 - dz * .4 + .35, .1, '#8c90ad')
  // Wafer: the saw blade and a stack of cut discs.
  k.part('testere')
  k.box(stations[1], .59, -.95, 1.3, .36, .9, frame)
  k.box(stations[1] + .45, 1.25, -1.2, .15, 1.0, .15, steel)
  const blade = k.cylinder(stations[1] + .45, 1.55, -.95, .38, .38, .03, '#c9d2d4', k.root, 32)
  blade.rotation.x = Math.PI / 2
  for (let i = 0; i < 5; i++) k.cylinder(stations[1] - .3, .8 + i * .035, -.95, .3, .3, .025, '#bdded0', k.root, 28)
  // Pattern: a lamp head over the rail with the mask below it.
  k.part('pozlama')
  for (const dx of [-.6, .6]) k.box(stations[2] + dx, 1.44, -.3, .12, 2.06, .12, frame)
  k.box(stations[2], 2.45, -.05, 1.4, .3, .85, iron)
  k.cylinder(stations[2], 2.25, .35, .2, .26, .14, brass)
  const mask = k.group(stations[2], 1.75, .35)
  k.box(0, 0, 0, .95, .05, .7, '#665689', mask)
  for (const x of [-.24, 0, .24]) k.box(x, .03, 0, .07, .02, .5, '#d5b6e3', mask)
  const beams = [-.24, 0, .24].map(() => ray(k, '#da9bff', .03))
  // Measurement: the head lowers over the wafer.
  k.part('olcum')
  k.box(stations[3] + .2, .52, -.6, .6, .14, .45, frame)
  k.box(stations[3] + .2, 1.35, -.62, .2, 1.6, .22, steel)
  const reader = k.group(stations[3], 2.0, .35)
  k.box(.1, 0, -.45, .5, .16, .7, iron, reader)
  k.cylinder(0, -.13, 0, .19, .15, .19, teal, reader)
  k.cylinder(0, -.25, 0, .11, .09, .08, brass, reader)
  const probes = [ray(k, '#acebdc', .02), ray(k, '#acebdc', .02)]
  const report = terminal(k, stations[3], 2.92, -.62, 1.7, .7)
  // The carriage with the wafer.
  k.part('tasiyici')
  const sample = k.group(stations[0], 0, .35)
  k.box(0, .6, 0, 1.05, .12, .9, iron, sample)
  const crystal = k.box(0, .8, 0, .52, .28, .5, '#a6abca', sample)
  crystal.rotation.y = .33
  const disc = k.group(0, .7, 0, sample)
  k.cylinder(0, .03, 0, .4, .4, .05, '#bdded0', disc, 40)
  const print = k.group(0, .06, 0, disc)
  for (const x of [-.12, 0, .12]) k.box(x, 0, 0, .05, .012, .4, '#626a94', print)
  k.part('lambalar')
  const lamps = stations.map(x => own(k.sphere(x + .62, .51, 1.45, .1, '#5d6a64')))
  stations.forEach((x, i) => caption(k, ['Malzeme', 'Plaka', 'Desen', 'Ölçüm'][i], x - .1, .72, 1.5))
  const flag = k.group(0, 0, 0)
  k.rod([0, 0, 0], [0, .9, 0], .03, steel, flag)
  k.box(.22, .78, 0, .42, .26, .03, red, flag)
  const sent = k.sign(0, 0, 0, .38)
  // The report screen is small on a phone; the sign repeats where the plate is and what was measured.
  k.part('olcum')
  const reading = k.sign(stations[3], 3.55, -.62, .38)
  return view => {
    const [at, back, faulty] = view.shown
    const [stage, returned, result] = view.values
    sample.position.x = along(at, stations)
    crystal.visible = at < .5
    disc.visible = at >= .5
    print.visible = at > 1.5
    print.scale.z = Math.max(.05, Math.min(1, (at - 1.5) * 2))
    // A wafer cut unevenly: once measured, the disc shows its slope.
    const measured = Math.max(0, at - 2)
    disc.rotation.z = .07 * faulty * measured
    const exposing = Math.max(0, 1 - Math.abs(at - 2) * 2)
    beams.forEach((beam, i) => beam([stations[2] + (i - 1) * .24, 2.2, .35], [sample.position.x + (i - 1) * .12, .78, .35], exposing * .85))
    reader.position.y = 2 - measured * .9
    const head = reader.position.y - .3
    probes[0]([stations[3] - .3, head, .35], [stations[3] - .3, .76 - (result ? .025 : 0), .35], measured > .9 ? .8 : 0)
    probes[1]([stations[3] + .3, head, .35], [stations[3] + .3, .76 + (result ? .025 : 0), .35], measured > .9 ? .8 : 0)
    report(stage === 3 ? 'ÖLÇÜM RAPORU' : 'P-07', stage === 3 ? (result ? 'Kalınlık farklı' : 'Uygun') : ['Malzeme', 'Plaka', 'Desen', 'Ölçüm'][stage],
      stage === 3 && result ? '#f4ce93' : '#cff2ca', stage === 3 ? 'Desen işaretleri referansta' : 'Plaka bu istasyonda')
    reading.set(stage === 3 ? 'Ölçüm · ' + (result ? 'kalınlık farklı' : 'uygun') : 'P-07 · ' + ['Malzeme', 'Plaka', 'Desen', 'Ölçüm'][stage], stage === 3 && result ? 'bad' : 'note')
    lamps.forEach((lamp, i) => glow(lamp, i === returned - 1, view.solved > .5 ? '#9cf29a' : '#f08a5d'))
    flag.visible = back > .02
    flag.position.set(along(Math.max(0, back - 1), stations) + .62, .64, 1.0)
    flag.scale.setScalar(Math.min(1, back))
    sent.sprite.position.set(flag.position.x - .1, 1.85, 1.0)
    sent.set(returned ? 'Geri · ' + ['', 'Malzeme', 'Plaka', 'Desen'][returned] : '', view.solved > .5 ? 'good' : 'plain')
  }
}

// The printed lower layer is shifted by an unknown amount; the transparent top layer is moved until all four contacts land on their pads.
const layers: BenchExhibit = k => {
  k.part('masa')
  base(k, 4.0)
  const metal = '#8b6133', low = '#3d8f80', high = '#ae5739', unit = .14
  k.part('tabla')
  k.box(0, .56, 0, 7.3, .29, 3.28, iron)
  k.box(0, .72, 0, 6.63, .1, 2.73, steel)
  k.box(0, .796, 0, 6.24, .052, 2.54, '#71a89d')
  for (let i = -7; i <= 7; i++) k.box(i * .45, .783, 1.4, .028, .014, i ? .16 : .26, '#55766b')
  const pads: [number, number][] = [[-2.1, -.65], [-.7, .55], [.8, -.45], [2.1, .6]]
  k.part('alt')
  const lower = k.group(0, 0, 0)
  for (const [x, z] of pads) {
    k.cylinder(x, .83, z, .14, .15, .035, metal, lower)
    k.rod([x, .829, z], [x, .829, z < 0 ? -1.15 : 1.15], .045, low, lower)
  }
  witnessCross(k, lower, -2.75, .826, -1.0, low)
  witnessCross(k, lower, 2.75, .826, 1.0, low)
  k.part('ust')
  const overlay = k.group(0, 0, 0)
  const sheet = k.box(0, .9, 0, 6.25, .04, 2.54, '#daae75', overlay)
  sheet.material = new MeshPhysicalMaterial({ color: '#ddae74', transparent: true, opacity: .22, depthWrite: false, roughness: .6 })
  sheet.castShadow = false
  const tops = pads.map(([x, z]) => k.cylinder(x, .94, z, .1, .1, .035, high, overlay))
  const contact = own(tops[0])
  tops.forEach(top => { top.material = contact })
  for (const [a, b] of [[0, 1], [2, 3]]) k.rod([pads[a][0], .935, pads[a][1]], [pads[b][0], .935, pads[b][1]], .035, high, overlay)
  witnessCross(k, overlay, -2.75, .93, -1.0, high)
  witnessCross(k, overlay, 2.75, .93, 1.0, high)
  k.part('pim')
  const pin = k.group(-2.75, .93, -1.0, overlay)
  k.rod([0, 0, 0], [0, .45, 0], .04, brass, pin)
  k.cylinder(0, .5, 0, .13, .12, .1, frame, pin)
  k.part('ust')
  const gaps = pads.map(() => ray(k, '#fdba8e', .03))
  k.part('ekran')
  k.box(2.2, .95, -1.85, .2, 1.0, .2, iron)
  const readout = terminal(k, 2.2, 1.75, -1.85, 2.1, .72)
  const where = k.sign(-.3, 1.2, 2.0, .4)
  return view => {
    const [x, y, shift] = view.shown
    lower.position.x = shift * unit
    overlay.position.set(x * unit, 0, y * unit)
    pads.forEach(([px, pz], i) => {
      const from: Point = [px + lower.position.x, .85, pz], to: Point = [px + overlay.position.x, .96, pz + overlay.position.z]
      gaps[i](from, to, Math.hypot(to[0] - from[0], to[2] - from[2]) > .02 ? .9 : 0)
    })
    const [h, v, b] = view.values
    const aligned = h === b && v === 0
    glow(contact, aligned, '#8fe39a', high)
    readout('DÖRT BAĞLANTI', aligned ? 'Örtüşüyor' : 'Ayrık', aligned ? '#c7f6c5' : '#f1ca93', aligned ? 'İki işaret üst üste' : 'Merkezler karşılığında değil')
    const side = [h < b && 'solda', h > b && 'sağda', v < 0 && 'yukarıda', v > 0 && 'aşağıda'].filter(Boolean).join(' ve ')
    where.set(aligned ? 'Dört bağlantı karşılığında' : 'Üst desen ' + side, view.solved > .5 ? 'good' : aligned ? 'plain' : 'note')
  }
}

// Four stock records in the cabinet; the chosen one slides out and feeds the summary screen.
const source: BenchExhibit = k => {
  k.part('masa')
  base(k, 3.87)
  k.part('dolap')
  k.box(-2.32, 1.09, -.51, 3.05, 1.37, 2.03, '#6e8c78')
  k.box(-2.32, 1.8, -.51, 3.18, .16, 2.07, iron)
  for (const y of [.67, 1.2]) k.box(-2.32, y, .52, 2.64, .23, .07, '#586a5f')
  const spots: [number, number][] = [[-3.0, .54], [-1.64, .54], [-3.0, 1.07], [-1.64, 1.07]]
  const records = [['DÜN', '40 adet', '#a86442'], ['BUGÜN SABAH', '26 adet', '#4c9c87'], ['MODEL TAHMİNİ', '30 adet', plum], ['BUGÜN ÖĞLEDEN SONRA', '21 adet', '#4c9c87']]
  const files = records.map(([day, count, color], i) => {
    k.part(['eski', 'guncel', 'tahmin', 'guncel'][i])
    const file = folder(k, spots[i][0], spots[i][1], .58, color)
    file.scale.set(.98, 1, 1)
    terminal(k, 0, .13, .41, 1.14, .32, file)(day, count, i === 2 ? '#e7c7ff' : '#f0e2b8')
    return file
  })
  k.part('ozet')
  const viewer = k.group(2.02, 0, -.3)
  k.box(0, .5, 0, 3.14, .19, 1.48, iron, viewer)
  k.box(0, .74, -.44, .27, .49, .29, frame, viewer)
  const screen = terminal(k, 0, 1.57, -.21, 2.85, 1.26, viewer)
  k.part('dolap')
  caption(k, 'Stok kayıtları', -2.32, 2.2, .03)
  k.part('bag')
  const links = [ray(k, '#67e8c2', .024), ray(k, '#67e8c2', .024)]
  k.part('ozet')
  const tag = k.sign(2.02, 2.7, -.3, .4)
  return view => {
    const [chosen, dated, fresh] = view.values
    files.forEach((file, i) => {
      file.position.z = .58 + blend(view, 0, value => [0, 0, value === i ? .55 : 0])[2]
    })
    files[3].visible = !!fresh
    const empty = chosen === 3 && !fresh
    const count = ['40', '26', '30', '21'][chosen]
    const note = empty ? 'Sayım yapılmadı' : chosen === 2 ? 'Tahmin · ölçüm değil'
      : dated ? ['Dünkü sayım', 'Bugün sabah sayımı', '', 'Bugün öğleden sonra sayımı'][chosen] : 'Tarih gösterilmiyor'
    screen('MODEL ÖZETİ', empty ? '— adet' : count + ' adet', chosen === 3 && dated && fresh ? '#cdf3cc' : '#f5cb91', note)
    const file = files[chosen]
    const from: Point = [file.position.x + .5, file.position.y + .25, file.position.z + .2]
    const mid: Point = [.2, from[1], 1.0], to: Point = [1.2, 1.35, -.1]
    links[0](from, mid, empty ? 0 : .85); links[1](mid, to, empty ? 0 : .85)
    tag.set(empty ? 'Kaynaksız sayı' : count + ' adet · ' + (chosen === 2 ? 'model tahmini' : ['dünkü sayım', 'sabah sayımı', '', 'öğleden sonra sayımı'][chosen] + (dated ? '' : ' · tarihsiz')),
      view.solved > .5 ? 'good' : chosen === 2 || empty ? 'bad' : 'plain')
  }
}

// Record, backup and machine on one bench; three numbered tokens mark the order of the rehearsal, and the former keeper stands by or steps away.
const handover: BenchExhibit = k => {
  k.part('masa')
  base(k, 3.72)
  const places = [-3.0, -.55, 2.25]
  k.part('kayit')
  k.box(places[0], .58, -.35, 1.9, .27, 1.5, '#897f63')
  k.box(places[0], .76, -.35, 1.78, .1, 1.38, '#afa17d')
  const book = folder(k, places[0], .79, -.45, '#538b72')
  book.scale.set(1.25, 1.2, 1.25)
  k.part('yedek')
  const drive = k.group(places[1], .42, -.35)
  k.box(0, .2, 0, 1.4, .4, .95, '#536f6c', drive)
  k.box(-.2, .42, 0, .7, .05, .7, brass, drive)
  for (let i = 0; i < 5; i++) k.box(.35 + i * .06, .42, 0, .02, .06, .6, steel, drive)
  const driveLamp = own(k.sphere(.55, .25, .49, .07, '#5d6a64', drive))
  k.part('makine')
  const machine = k.group(places[2], 0, -.45)
  k.box(0, 1.2, 0, 2.3, 1.6, 1.3, '#677f73', machine)
  k.box(0, 2.05, 0, 2.38, .12, 1.38, iron, machine)
  k.box(0, .47, 0, 2.38, .14, 1.38, frame, machine)
  const machineLamp = own(k.sphere(.85, 1.75, .67, .1, '#5d6a64', machine))
  const output = terminal(k, -.15, 1.2, .68, 1.5, .7, machine)
  k.part('yol')
  const paths = [ray(k, '#65eabb', .028), ray(k, '#65eabb', .028)]
  const names = ['Kaydı oku', 'Yedeği geri yükle', 'Başlangıç sırası']
  k.part('kayit')
  caption(k, names[0], places[0], 1.55, -.35)
  k.part('yedek')
  caption(k, names[1], places[1], 1.3, -.35)
  k.part('makine')
  caption(k, names[2], places[2], 2.5, -.45)
  k.part('sira')
  const tokens = [teal, brass, '#c06a4c'].map((color, i) => {
    const token = k.group(0, 0, 0)
    k.cylinder(0, 0, 0, .25, .27, .1, color, token, 24)
    k.cylinder(0, .055, 0, .19, .19, .02, paper, token, 24)
    k.label(String(i + 1), 0, .36, 0, .32, token)
    return token
  })
  k.part('sorumlu')
  const keeper = k.group(0, 0, 0)
  k.cylinder(0, .85, 0, .2, .26, .9, '#7d5d8c', keeper, 16)
  k.sphere(0, 1.48, 0, .2, '#e2b98f', keeper)
  k.cylinder(0, .43, 0, .3, .3, .06, iron, keeper, 16)
  k.part('sira')
  const status = k.sign(0, 0, 0, .4)
  return view => {
    const order = view.values.slice(0, 3)
    tokens.forEach((token, i) => {
      const place = (value: number): Point => {
        const below = order.slice(0, i).filter(other => other === value).length
        return [places[value] + (i - 1) * .02, .47 + below * .13, .95]
      }
      token.position.set(...blend(view, i, place))
    })
    const missing = [0, 1, 2].filter(step => !order.includes(step))
    const issue = missing.length ? 'Sırada eksik adım: ' + names[missing[0]].toLocaleLowerCase('tr-TR')
      : order.indexOf(2) < order.indexOf(1) ? 'Yedek sınanmadan başlatıldı'
      : order.indexOf(1) < order.indexOf(0) ? 'Sürüm okunmadan yedek yüklendi' : ''
    const ordered = !issue
    const present = view.values[3]
    paths[0]([places[0] + .5, .95, -.3], [places[1] - .5, .95, -.3], ordered ? .85 : 0)
    paths[1]([places[1] + .6, .95, -.3], [places[2] - 1.15, .95, -.3], ordered ? .85 : 0)
    glow(driveLamp, ordered, '#9cf29a')
    glow(machineLamp, ordered, '#9cf29a')
    output('İLK ÇIKTI', ordered ? '18 mm' : '—', ordered ? '#c6f5b9' : '#f7c991', ordered ? 'Başlangıç tamam' : 'Başlangıç bekliyor')
    const away = 1 - view.shown[3]
    keeper.position.set(mix(3.85, 4.2, away), 0, mix(.55, -1.45, away))
    keeper.rotation.y = away * Math.PI * .8
    status.sprite.position.set(-.4, .5, 1.9)
    status.set(issue || (present ? 'Sıra doğru · eski sorumlu yanında' : 'Ekip tek başına tekrar etti'),
      view.solved > .5 ? 'good' : issue ? 'bad' : 'note')
  }
}

export default {
  'ileri-uretim/malzeme-den-desene': wafer,
  'ileri-uretim/katmanlar': layers,
  'ileri-uretim/model-dogrulama': source,
  'ileri-uretim/devir': handover,
} satisfies Record<string, BenchExhibit>
