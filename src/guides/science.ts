import type { GuidedLesson } from './types'

const ink = '#244138'
const muted = '#58665b'
const teal = '#08766a'
const amber = '#925313'
const copper = '#a14d43'
const purple = '#65528b'
const line = '#d8c6a0'
const cream = '#fbf3df'
const paper = '#fffaf0'
const softTeal = '#d4ebe2'

type Point = [number, number]
type Step = GuidedLesson['steps'][number]
const step = (title: string, text: string): Step => ({ title, text })
const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const n = (value: number) => Math.round(value * 100) / 100
const tr = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })
const num = (value: number) => tr.format(value)
const h = (text: string) => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!))
const rect = (x: number, y: number, w: number, height: number, fill: string, stroke = 'none', radius = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(height)}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`
const dot = (x: number, y: number, r: number, fill: string, stroke = 'none') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
const text = (x: number, y: number, value: string, size = 16, color = ink, anchor = 'start', weight = 650) =>
  `<text x="${n(x)}" y="${n(y)}" fill="${color}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}">${h(value)}</text>`
const path = (d: string, stroke: string, width = 2, fill = 'none', dash = '') =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" fill="${fill}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
const trace = (points: Point[], stroke: string, width = 2, dash = '') =>
  path(points.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join(' '), stroke, width, 'none', dash)
const wash = (markup: string, opacity: number) => `<g opacity="${n(clamp(opacity))}">${markup}</g>`
const target = (stage: number, markup: string) => `<g data-guide-step="${stage}">${markup}</g>`
const plate = (title: string, contents: string) =>
  rect(0, 0, 640, 320, cream) + rect(14, 15, 612, 290, paper, line, 17) +
  text(33, 45, title, 21) + path('M33 56H607', line, 1) + contents
const badge = (x: number, y: number, w: number, value: string, color = teal) =>
  rect(x, y, w, 28, color === copper ? '#f8e4d5' : '#e7f0df', line, 7) + text(x + w / 2, y + 19, value, 15, color, 'middle')
const state = <T extends number[]>(p: number, keyframes: T[]): number[] => {
  const lower = Math.min(keyframes.length - 1, Math.floor(clamp(p, 0, keyframes.length - 1)))
  const next = keyframes[Math.min(keyframes.length - 1, lower + 1)]
  return keyframes[lower].map((value, i) => lerp(value, next[i], clamp(p - lower)))
}

function arrow(x: number, base: number, end: number, color: string, width = 3) {
  const direction = Math.sign(base - end)
  return trace([[x, base], [x, end]], color, width) +
    trace([[x - 5, end + direction * 8], [x, end], [x + 5, end + direction * 8]], color, width)
}

function beaker(x: number, color: string, jacket: number, degrees: number) {
  const probe = 200 - (degrees - 20) * 2.7
  return rect(x - 42, 225, 84, 9, '#aca989', line, 3) +
    path(`M${x - 33} 149L${x - 28} 221H${x + 28}L${x + 33} 149Z`, '#648477', 2, '#e8f2e9') +
    path(`M${x - 30} 171Q${x} 164 ${x + 30} 171L${x + 27} 218H${x - 27}Z`, color, 1, '#b8dfd7') +
    trace([[x - 37, 149], [x + 37, 149]], '#648477', 3) +
    wash(path(`M${x - 31} 172L${x - 27} 219H${x + 27}L${x + 31} 172Z`, amber, 2, '#dfb778') +
      [179, 189, 199, 209].map(y => trace([[x - 26, y], [x + 26, y]], '#b27632', 1, '3 3')).join(''), jacket) +
    rect(x - 5, 129, 10, 76, paper, '#648477', 5) + rect(x - 2, probe, 4, 200 - probe, color, 'none', 2) +
    dot(x, 200, 4.1, color)
}

const experiment: GuidedLesson = {
  steps: [
    step('Eş başlangıç', 'İki kaba eşit miktarda, 40 °C su koy. Kapları aynı yerde tut ve ölçümü aynı anda başlat.'),
    step('Tek değişken', 'İkinci kaba yalıtım sar. Başlangıç sıcaklığı, su miktarı, ortam ve ölçüm zamanı aynı kalır.'),
    step('5 dakika', 'Aynı anda iki ölçüm al. Ortak zaman çizgisinin iki eğriyi kestiği yerleri karşılaştır.'),
    step('10 dakika', 'Sıcaklık farkını aynı andaki iki değerden çıkar. Bu eğitim örneğinde yalıtım soğumayı yavaşlatır.'),
  ],
  frame(position) {
    const elapsed = clamp(position - 1, 0, 2) * 5
    const jacket = clamp(position)
    const bare = (t: number) => 20 + 20 * Math.exp(-Math.log(2) * t / 10)
    const wrap = (t: number) => 20 + 20 * Math.exp(-lerp(Math.log(2), Math.log(4 / 3), jacket) * t / 10)
    const initial = bare(elapsed), insulated = wrap(elapsed)
    const x = (t: number) => 308 + 27 * t
    const y = (degrees: number) => 228 - (degrees - 20) * 6.1
    const graph = (fn: (t: number) => number, endpoint: number, stroke: string, ghost = false) =>
      trace(Array.from({ length: 25 }, (_, i) => { const t = i / 24 * endpoint; return [x(t), y(fn(t))] }), stroke, ghost ? 1.5 : 3.3, ghost ? '5 7' : '')
    const chart = [20, 25, 30, 35, 40].map(value => trace([[x(0), y(value)], [x(10), y(value)]], line, .8, '3 4') +
      text(299, y(value) + 5, String(value), 13, muted, 'end')).join('') +
      [0, 5, 10].map(value => target(value === 0 ? 1 : value === 5 ? 2 : 3,
        rect(x(value) - 15, 230, 30, 29, 'transparent') + text(x(value), 249, String(value), 14, muted, 'middle'))).join('') +
      trace([[x(0), 94], [x(0), 228], [x(10), 228]], ink, 1.8) + text(312, 87, '°C', 14, muted) + text(592, 249, 'dk', 14, muted) +
      graph(bare, 10, copper, true) + graph(wrap, 10, teal, true) +
      graph(bare, elapsed, copper) + graph(wrap, elapsed, teal) +
      trace([[x(elapsed), 93], [x(elapsed), 228]], amber, 1.3, '5 4') +
      dot(x(elapsed), y(initial), 5, paper, copper) + dot(x(elapsed), y(insulated), 4, teal, paper)
    return {
      svg: plate('Aynı su, aynı zaman', target(0, beaker(87, copper, 0, initial)) + target(1, beaker(203, teal, jacket, insulated)) +
        text(87, 98, 'Açık kap', 17, copper, 'middle') + text(203, 98, jacket > .5 ? 'Yalıtımlı kap' : 'İkinci kap', 17, teal, 'middle') +
        badge(42, 247, 90, num(initial) + ' °C', copper) + badge(158, 247, 90, num(insulated) + ' °C') + chart +
        text(441, 279, '40 °C başlangıç · 20 °C ortam', 14, muted, 'middle')),
      reading: num(elapsed) + '. dakika · Açık kap ' + num(initial) + ' °C, ikinci kap ' + num(insulated) + ' °C. Fark ' + num(insulated - initial) + ' °C. Eğriler eğitim modelidir.',
    }
  },
}

const focus: GuidedLesson = {
  steps: [
    step('Nesne 30 cm’de', 'İki ışını nesnenin ucundan takip et. Ekran kesişimden önce durduğunda ışınlar farklı noktalara düşer.'),
    step('Ekran 30 cm’de', 'Ekranı rayda kesişim noktasına taşı. 15 cm odak uzaklığı olan mercekte 30 cm’deki nesnenin görüntüsü 30 cm’de netleşir.'),
    step('Nesne 60 cm’de', 'Nesneyi uzaklaştır. Ekran eski yerinde kalsa bile ışınların kesiştiği düzlem merceğe yaklaşır.'),
    step('Ekran 20 cm’de', 'Ekranı yeni kesişime al. 60 cm’deki nesne için görüntü 20 cm’de netleşir ve daha küçük olur.'),
  ],
  frame(position) {
    const [object, screen] = state(position, [[30, 21], [30, 30], [60, 30], [60, 20]])
    const focal = 15, image = 1 / (1 / focal - 1 / object)
    const lensX = 292, perCm = 3.75, height = 46, axis = 163
    const objectX = lensX - object * perCm, screenX = lensX + screen * perCm, imageX = lensX + image * perCm
    const parallelHit = axis - height + height * screen / focal
    const centralHit = axis + height * screen / object
    const blur = Math.abs(parallelHit - centralHit), sharp = Math.abs(screen - image) < .004
    const preview = 538, end = 177 + Math.min(49, ((parallelHit + centralHit) / 2 - axis) * .83)
    const spread = clamp(blur * .48, 1, 14)
    const lens = 'M292 94C269 120 269 205 292 231C315 205 315 120 292 94Z'
    const rays = trace([[objectX, axis - height], [lensX, axis - height], [screenX, parallelHit]], copper, 2.8) +
      trace([[objectX, axis - height], [lensX, axis], [screenX, centralHit]], teal, 2.8)
    const frame = trace([[imageX, 112], [imageX, 224]], purple, 1.4, '4 5') + dot(imageX, axis + height * image / object, 4.5, paper, purple)
    const monitor = rect(486, 117, 116, 118, '#e9ede2', '#8c9c89', 8) + rect(493, 123, 102, 106, paper, line, 4) +
      text(544, 145, 'Ekran izi', 16, ink, 'middle') + trace([[502, 177], [587, 177]], line, .8, '3 4') +
      (sharp ? arrow(preview, 177, end, teal, 3.4) :
        [-1, -.47, .47, 1].map((shift, i) => wash(arrow(preview + shift * spread, 177, end + shift * spread / 2, purple, i % 2 ? 5 : 3), .28)).join('')) +
      badge(490, 244, 108, sharp ? 'Net görüntü' : 'Bulanık iz', sharp ? teal : copper)
    return {
      svg: plate('Dışbükey mercekte iki ışın',
        trace([[46, 243], [452, 243]], ink, 5) +
        Array.from({ length: 11 }, (_, i) => trace([[67 + i * 37.5, 244], [67 + i * 37.5, 249]], muted, 1)).join('') +
        trace([[46, axis], [458, axis]], line, 1.4, '5 5') + frame +
        target(position < 1.5 ? 0 : 2, arrow(objectX, axis, axis - height, ink) + rect(objectX - 13, 239, 26, 8, ink, 'none', 2)) +
        path(lens, '#478278', 2, '#c5e4dd') + trace([[292, 231], [292, 239]], ink, 3) +
        rect(278, 239, 28, 8, ink, 'none', 2) +
        target(position < 1.5 ? 1 : 3, rect(screenX - 5, 112, 10, 122, '#daf0e7', teal, 2) + rect(screenX - 14, 239, 28, 8, teal, 'none', 2)) +
        rays + dot(screenX, parallelHit, 3.2, copper) + dot(screenX, centralHit, 3.2, teal) +
        text(292, 82, 'f = 15 cm', 16, teal, 'middle') + text(objectX, 274, num(object) + ' cm', 16, ink, 'middle') +
        text(screenX, 274, num(screen) + ' cm', 16, teal, 'middle') + monitor),
      reading: 'Nesne ' + num(object) + ' cm · Ekran ' + num(screen) + ' cm · Net görüntü düzlemi ' + num(image) + ' cm. ' +
        (sharp ? 'İki ışın ekranda birleşiyor.' : 'İki ışın ekranda ayrı noktalara düşüyor.'),
    }
  },
}

const lensQuality: GuidedLesson = {
  steps: [
    step('Koşulları sabitle', 'Aynı çizgili hedefi, aydınlatmayı ve ekran konumunu kullan. İki mercek bu örnekte aynı dış biçime sahip.'),
    step('Profili incele', 'Ön ve arka yüzeyi, optik ekseni ve kenarı incele. Bu bakış merceğin biçimini kaydeder.'),
    step('Görüntüyü kaydet', 'Temiz yüzeyli örnekte merkez çizgilerini ve kenar çizgilerini ayrı kaydet.'),
    step('İkinci örnek', 'Dış biçimi aynı olan çizikli örneği yerleştir. Kenardaki saçılmayı ekran kaydına yaz, profil kaydını değiştirme.'),
  ],
  frame(position) {
    const tested = clamp(position - 1), scratch = clamp(position - 2), work = clamp(position)
    const profile = 'M153 102C179 113 184 207 153 226C122 207 127 113 153 102Z'
    const numberedStripe = (x: number, idx: number, tint: string, opacity: number) =>
      wash(rect(x + idx * 19, 140, 5, 73, tint, 'none', 1), opacity)
    const left = rect(34, 75, 244, 190, '#eff2e6', line, 12) +
      text(55, 102, 'Yüzey profili', 18) +
      trace([[63, 164], [253, 164]], '#899287', 1.4, '5 5') + path(profile, teal, 2.4, '#c0ddd2') +
      wash(trace([[153, 102], [153, 226]], '#515f67', 1, '3 5') + dot(153, 164, 4, paper, teal) +
        dot(153, 102, 4, paper, teal) + dot(153, 226, 4, paper, teal), work) +
      wash(trace([[149, 126], [152, 134], [150, 141], [154, 148]], copper, 2.6), scratch) +
      text(156, 247, 'Ön yüz · eksen · arka yüz', 14, muted, 'middle')
    const screen = rect(318, 75, 289, 190, '#ede5d5', line, 12) + text(339, 102, 'Ekran kaydı', 18) +
      rect(345, 123, 233, 105, paper, '#a8a48f', 4) +
      wash(text(462, 180, 'Ölçümü bekliyor', 16, muted, 'middle'), 1 - tested) +
      wash(Array.from({ length: 9 }, (_, i) => numberedStripe(383, i, ink, i > 5 ? lerp(1, .28, scratch) : 1)).join(''), tested) +
      wash(path('M515 133 Q532 147 553 140L560 218 Q538 199 511 223Z', 'none', 0, '#d4a988') +
        [0, 1, 2].map(i => trace([[509 + i * 10, 138], [531 + i * 6, 173], [520 + i * 9, 211]], copper, 1.2, '4 7')).join(''), scratch * .74) +
      trace([[451, 216], [451, 227]], teal, 2) + trace([[544, 216], [544, 227]], amber, 2) +
      text(451, 249, 'Merkez', 14, teal, 'middle') + text(544, 249, 'Kenar', 14, amber, 'middle')
    return {
      svg: plate('Biçim ve görüntü iki ayrı ölçüm', target(1, left) + target(2, screen) +
        text(33, 287, 'Aynı eksen ve dış biçim', 15, teal) +
        target(3, badge(425, 270, 180, scratch < .5 ? 'Temiz örnek' : 'Çizikli örnek', scratch < .5 ? teal : copper))),
      reading: (position < 1 ? 'Hedef, ışık ve ekran sabit.' : 'Profil kaydı · İki örneğin dış biçimi aynı.') +
        (position >= 2 ? ' Görüntü kaydı · ' + (scratch >= .5 ? 'Kenar çizgilerinde saçılma görülüyor.' : 'Merkez ve kenar çizgileri ayırt ediliyor.') : ' Ekran kaydı için hedefi incele.'),
    }
  },
}

const coldChain: GuidedLesson = {
  steps: [
    step('09:00 · İlk ölçüm', 'Örnek ürün ve kayıt noktası belli. İlk sıcaklık 4 °C olarak yazılır.'),
    step('09:30 · İkinci ölçüm', 'Aynı noktada ikinci ölçüm 7 °C. İki değer ve saat birlikte kayda girer.'),
    step('Fark ve geçen süre', '7 °C eksi 4 °C, +3 °C eder. İki ölçüm arasında 30 dakika vardır. Çizgi, yalnız iki ölçümü birbirine bağlar.'),
    step('Kaydı devret', 'Ürünün adı, iki ölçüm saati ve fark ikinci kişiye geçer. Ürüne ait koşulu yetkili rehberle ayrıca kontrol et.'),
  ],
  frame(position) {
    const phase = Math.round(position)
    const reveal = clamp(position), compare = clamp(position - 1), transfer = clamp(position - 2)
    const temperatures = [4, 7], minutes = [0, 30]
    const x = (t: number) => 82 + 8.45 * t
    const y = (value: number) => 233 - 16.8 * value
    const [start, end] = temperatures
    const plot = [0, 2, 4, 6, 8].map(value =>
      trace([[x(0), y(value)], [x(30), y(value)]], line, 1, '3 4') + text(x(0) - 11, y(value) + 5, String(value), 14, muted, 'end')).join('') +
      trace([[x(0), 89], [x(0), 233], [x(30), 233]], ink, 2) + text(78, 84, '°C', 15, muted) +
      target(0, dot(x(0), y(start), 6, teal, paper) + text(x(0) + 12, y(start) - 10, '4 °C', 17, teal)) +
      text(x(0), 255, '09:00', 16, ink, 'middle') +
      wash(trace([[x(0), y(start)], [x(minutes[1]), y(end)]], teal, 2, '5 7') +
        target(1, dot(x(minutes[1]), y(end), 6, teal, paper) + text(x(minutes[1]) - 8, y(end) - 13, '7 °C', 17, teal, 'end')) +
        text(x(minutes[1]), 255, '09:30', 16, ink, 'middle'), reveal) +
      wash(trace([[x(0), 267], [x(0), 273], [x(30), 273], [x(30), 267]], amber, 1.7) +
        text(209, 291, '30 dakika', 15, amber, 'middle'), compare)
    const card = rect(378, 87, 225, 176, '#eff1e4', line, 10) + text(398, 117, 'Örnek ürün kaydı', 18) +
      text(398, 148, '09:00 iç raf', 16, muted) + text(586, 148, '4 °C', 17, teal, 'end') +
      wash(text(398, 180, '09:30 iç raf', 16, muted) + text(586, 180, '7 °C', 17, teal, 'end'), reveal) +
      wash(badge(397, 197, 187, '+3 °C · 30 dakika', copper), compare) +
      wash(text(398, 248, 'Kontrol için devredildi.', 15, teal), transfer)
    return {
      svg: plate('Sıcaklık kaydı ve geçen süre', plot + target(2, card)),
      reading: phase === 0 ? 'İlk ölçüm · 09:00’da 4 °C. İkinci ölçüme ilerle.' :
        '09:00’da 4 °C, 09:30’da 7 °C. Ölçüm farkı +3 °C, geçen süre 30 dakika.' +
          (phase === 3 ? ' Uygunluk, ürüne özgü koşullarla ayrıca değerlendirilir.' : ''),
    }
  },
}

const wafer: GuidedLesson = {
  steps: [
    step('Malzemeyi doğrula', 'P-07 örneğinin hazırlama kaydı açılır. Kayıttaki işaret, sonraki tüm aşamalarda aynı örnek alanına bağlı kalır.'),
    step('Plakayı incele', 'Hazırlanmış plakanın yüzeyi ve kenarı görünür. İşaretli bölgede henüz aktarılmış bir desen bulunmaz.'),
    step('Deseni aktar', 'Maskenin geometrisi, izdüşüm yoluyla işaretli ışığa duyarlı alana aktarılır. Aynı bölge büyütülür.'),
    step('Aynı deseni ölç', 'Ölçüm probu işaretli alana gelir. Aktarılan üç paralel çizgiyi maskeyle karşılaştır.'),
  ],
  frame(position) {
    const phase = Math.round(position)
    const px = 140 + 47 * clamp(position, 0, 3), py = 209
    const waferRatio = clamp(position), exposure = clamp(position - 1), inspect = clamp(position - 2)
    const marksX = px + 27, marksY = py - 9
    const rail = rect(43, 223, 339, 16, '#5c7668', ink, 4) + rect(43, 216, 339, 7, '#9eb4a0', ink, 3) +
      [63, 124, 181, 239, 296, 361].map(sx => rect(sx, 234, 12, 13, '#818e78', ink, 1)).join('')
    const chamber = rect(75, 76, 277, 143, '#e8eee0', line, 12) +
      rect(95, 89, 236, 113, '#f1f5e7', '#aebda5', 9) +
      trace([[121, 89], [121, 200]], '#97ac97', 3) + trace([[305, 89], [305, 200]], '#97ac97', 3) +
      [101, 324].map(sx => [96, 194].map(sy => dot(sx, sy, 3, '#58796d', paper)).join('')).join('')
    const input = wash(path(`M${px - 28} ${py - 3}l1 -19 17 -18 27 2 12 16 -3 22 -32 9Z`, amber, 2, '#d4b577') +
      trace([[px - 27, py - 22], [px - 7, py - 13], [px + 19, py - 21]], '#aa853c', 1.7), 1 - waferRatio)
    const sample = wash(`<ellipse cx="${n(px)}" cy="${py + 4}" rx="46" ry="16" fill="#76978f" stroke="${teal}" stroke-width="2"/>` +
      `<ellipse cx="${n(px)}" cy="${py}" rx="46" ry="15" fill="#c0e4da" stroke="${teal}" stroke-width="2"/>` +
      trace([[px - 41, py + 6], [px + 39, py + 6]], '#9fc5be', 1.1), waferRatio)
    const optical = wash(rect(178, 97, 69, 15, '#23463d', ink, 4) + rect(207, 111, 16, 18, '#bab593', ink, 3) +
      trace([[215, 123], [237, 148], [220, 167], [marksX, marksY]], purple, 3) +
      trace([[229, 142], [244, 153]], '#6e9390', 5) + trace([[214, 162], [226, 173]], '#6e9390', 5), exposure * (1 - inspect))
    const probeY = lerp(104, marksY - 16, inspect)
    const probe = wash(rect(marksX - 9, 86, 18, probeY - 83, '#477d71', ink, 3) +
      path(`M${marksX - 7} ${n(probeY)}h14l-7 12Z`, ink, 1, '#b7bea3') +
      trace([[marksX, probeY + 12], [marksX, marksY]], amber, 1.4, '3 3'), inspect)
    const spot = `M${n(marksX - 10)} ${marksY}h20m-10 -8v16`
    const details = rect(420, 75, 184, 166, '#ebede1', line, 10) + text(437, 100, 'P-07 · Yakın alan', 17) +
      rect(439, 112, 145, 96, '#dcebe3', teal, 6) +
      trace([[464, 132], [464, 151], [446, 151]], amber, 2.6) +
      wash([0, 1, 2].map(i => rect(475 + i * 19, 127, 9, 60, teal, 'none', 1)).join(''), exposure) +
      wash(trace([[469, 185], [469, 191], [535, 191], [535, 185]], copper, 1.8) +
        text(505, 223, inspect === 1 ? '3 çizgi sayıldı' : 'Prob yaklaşıyor', 16, copper, 'middle'), inspect) +
      wash(text(515, 223, 'Desen henüz yok', 15, muted, 'middle'), 1 - exposure)
    return {
      svg: plate('P-07 numunesini izle', chamber + rail + optical + input + sample + probe + path(spot, amber, 2.3) +
        trace([[marksX + 9, marksY], [388, 159], [420, 159]], amber, 1.4, '4 4') + target(3, details) +
        ['Malzeme', 'Plaka', 'Desen', 'Ölçüm'].map((name, i) => target(i, badge(43 + i * 141, 264, 133, name,
          phase === i ? teal : muted))).join('')),
      reading: ['P-07 · Hazırlanan numune işaretli. Saflık kaydı ayrı kontrol edilir.', 'P-07 · Plaka ve yüzey hazır. Örnek alanda desen yok.',
        'P-07 · İşaretli alanda üç desen çizgisi oluşuyor.', inspect === 1 ? 'P-07 · Aynı alanda üç paralel çizgi ölçümde okunuyor.' :
          'P-07 · Ölçüm probu aynı işaretli alana yaklaşıyor.'][phase],
    }
  },
}

const cross = (x: number, y: number, tone: string, radius = 11) => dot(x, y, radius, 'none', tone) +
  trace([[x - radius - 4, y], [x + radius + 4, y]], tone, 1.8) +
  trace([[x, y - radius - 4], [x, y + radius + 4]], tone, 1.8)

const alignment: GuidedLesson = {
  steps: [
    step('İki katmanı ayır', 'Alt katmanın referansları sabit. Üst maskede hem yerinden kayma hem dönme var.'),
    step('İlk işareti hizala', 'Üst maskeyi kaydır. Sol işaret oturunca sağ işarete ve uzak uca bak.'),
    step('Dönmeyi düzelt', 'Üst maskeyi sol işaret çevresinde döndür. Sağ işaret ile uzak bağlantı merkezi de örtüşür.'),
  ],
  frame(position) {
    const [dx, dy, angle] = state(position, [[29, -14, 8], [0, 0, 8], [0, 0, 0]])
    const p1: Point = [118, 116], p2: Point = [496, 159], far: Point = [473, 190]
    const radians = angle * Math.PI / 180
    const placed = ([x, y]: Point): Point => [p1[0] + dx + (x - p1[0]) * Math.cos(radians) - (y - p1[1]) * Math.sin(radians),
      p1[1] + dy + (x - p1[0]) * Math.sin(radians) + (y - p1[1]) * Math.cos(radians)]
    const error = (point: Point) => { const [x, y] = placed(point); return Math.hypot(x - point[0], y - point[1]) / 4 }
    const first = error(p1), second = error(p2), tail = error(far)
    const conductors: Point[][] = [[[160, 107], [280, 107], [309, 129], [442, 129]], [[162, 140], [249, 140], [277, 165], [395, 165]],
      [[161, 179], [291, 179], [314, 190], far]]
    const points = (tone: string) => conductors.map(points => trace(points, tone, 4) +
      dot(...points[0], 5, paper, tone) + dot(...points[points.length - 1], 6, paper, tone)).join('')
    const lower = rect(78, 91, 460, 114, '#c0dbca', teal, 12) + points(teal) + cross(...p1, teal) + cross(...p2, teal)
    const upper = `<g transform="translate(${n(dx)} ${n(dy)}) rotate(${n(angle)} ${p1[0]} ${p1[1]})">` +
      rect(78, 91, 460, 114, '#f4d8a4', amber, 12).replace('stroke=', 'fill-opacity=".24" stroke=') +
      wash(points(copper), .82) + cross(...p1, copper) + cross(...p2, copper) + '</g>'
    const link = (point: Point) => trace([point, placed(point)], purple, 1.5, '3 4')
    return {
      svg: plate('İki referans, aynı hizalama', lower + upper + link(p1) + link(p2) + link(far) +
        target(1, rect(p1[0] - 21, p1[1] - 21, 42, 42, 'transparent') + text(106, 80, 'Sol işaret', 16, teal)) +
        target(2, rect(p2[0] - 21, p2[1] - 21, 42, 42, 'transparent') + text(458, 80, 'Sağ işaret', 16, copper)) +
        badge(39, 263, 176, 'Sol · ' + num(first) + ' b.') + badge(232, 263, 176, 'Sağ · ' + num(second) + ' b.', copper) +
        badge(425, 263, 176, 'Uzak uç · ' + num(tail) + ' b.', copper)),
      reading: 'Dönme ' + num(angle) + '° · Sol işaret ' + num(first) + ', sağ işaret ' + num(second) + ', uzak uç ' + num(tail) +
        ' çizim birimi sapıyor.' + (first < .1 && second > .1 ? ' Sol oturuyor. Sağdaki fark dönmeden geliyor.' : second < .1 ? ' İki işaret de örtüşüyor.' : ''),
    }
  },
}

const stockSource: GuidedLesson = {
  steps: [
    step('Özetteki sayıyı izle', 'Taslak özet 40 adet diyor. Bu sayı dünkü tarihli stok defterinden geliyor.'),
    step('Güncel satırı aç', 'Bugünkü sayım 26 adet. Dünkü 40 adedi ve tarihini defterde olduğu gibi tut.'),
    step('Özeti kaynağa bağla', 'Yeni özette bugünkü tarihi, 26 adedi ve ilgili kaynak satırını birlikte göster.'),
  ],
  frame(position) {
    const phase = Math.round(position)
    const sources = [{ day: '05 Mayıs', label: 'Dünkü kayıt', total: 40 }, { day: '06 Mayıs', label: 'Bugünkü kayıt', total: 26 }]
    const activeIndex = phase === 2 ? 1 : 0, source = sources[activeIndex]
    const selected = phase > 0 ? 1 : 0
    const rows = sources.map(({ day, label, total }, i) => {
      const y = 108 + i * 73
      return target(i, rect(37, y, 243, 61, i === selected ? softTeal : '#eee7d7', i === selected ? teal : line, 8) +
        text(51, y + 23, label, 15, muted) + text(51, y + 44, day, 18) + text(261, y + 38, String(total), 28, teal, 'end'))
    }).join('')
    const sy = 144 + activeIndex * 73, thread = path(`M279 ${sy}H309Q332 ${sy} 346 172H362`, source === sources[1] ? teal : amber, 2.7) +
      dot(279, sy, 4, paper, source === sources[1] ? teal : amber) + dot(362, 172, 4, paper, source === sources[1] ? teal : amber)
    return {
      svg: plate('Bir sayının kaynak izi', text(37, 88, 'Örnek stok defteri', 18) + rows + thread +
        target(2, rect(363, 108, 236, 134, '#edf0e5', line, 10) + text(382, 134, 'Model özeti', 17, muted) +
          text(382, 185, source.total + ' adet', 35, ink) + text(382, 216, source.day + ' · ' + source.label.toLocaleLowerCase('tr'), 16, teal)) +
        text(37, 277, phase === 2 ? 'Özet, aynı tarihli satırdan güncellendi.' : 'Miktarı, birimi ve kaydın gününü birlikte kontrol et.', 16, muted)),
      reading: phase === 0 ? 'Taslak özette 40 adet var. Sayının kaynağı 05 Mayıs tarihli dünkü kayıt.' :
        phase === 1 ? 'Bugünkü örnek kaynak 06 Mayıs · 26 adet. Dünkü satır kendi tarihinde kalır.' : 'Güncel özet · 06 Mayıs, 26 adet. Miktar, tarih ve bağlantı aynı kaynak satırından geliyor.',
    }
  },
}

const handover: GuidedLesson = {
  steps: [
    step('Teslim kaydını bul', 'İkinci ekip örnek sistemin sürümünü ve beklenen başlangıç ölçümünü teslim kaydından okur.'),
    step('Erişim eksik', 'Kayıt var, yedek erişimi eksik. Başlatmadan önce hangi erişimin gerektiği görünür.'),
    step('Yedeği doğrula', 'Yetkili kopyayı aç. Yedekteki sürüm ile devir kaydındaki sürümün eşleştiğini kontrol et.'),
    step('Güvenli başlat', 'Yeni ekip yazılı başlangıç sırasını izler. Örnek düzenek ilk ölçümü verene kadar kayıt bekler.'),
    step('İlk çıktıyı yaz', 'İlk ölçüm 18 mm. Beklenen değerle karşılaştırıp yeni vardiyanın kaydına yaz.'),
  ],
  frame(position) {
    const stage = Math.round(position)
    const available = clamp(position - 1), started = clamp(position - 2), logged = clamp(position - 3)
    const measurement = 18 * started, angle = -76 + 8 * measurement
    const records = ['Kayıt', 'Yedek', 'Başlat', 'Ölçüm']
    const stepsRow = records.map((label, i) => target(i === 0 ? 0 : i + 1,
      badge(41 + i * 141, 261, 132, label, stage === i + 1 || stage === 0 && i === 0 ? teal : muted))).join('')
    const casework = rect(352, 94, 249, 127, '#687b6e', ink, 10) +
      rect(358, 86, 237, 19, '#a1af92', ink, 5) + rect(365, 106, 216, 78, ink, '#24372c', 7) +
      dot(405, 145, 27, '#f5eacb', '#b9a882') +
      [-75, -38, 0, 38, 75].map(s => `<g transform="rotate(${s} 405 145)">` + trace([[405, 123], [405, 127]], muted, 1.4) + '</g>').join('') +
      `<g transform="rotate(${n(angle)} 405 145)">` + trace([[405, 145], [405, 127]], amber, 3) + '</g>' + dot(405, 145, 3, ink) +
      rect(455, 122, 109, 47, '#18332b', '#587160', 5) +
      text(510, 153, stage >= 3 ? num(measurement) + ' mm' : '—', 22, '#c8f0d5', 'middle') +
      dot(382, 201, 5, started === 1 ? '#abeab3' : '#d7b790', paper) +
      text(399, 207, started === 1 ? 'Model çalışıyor' : stage >= 3 ? 'Model başlatılıyor' : 'Model bekliyor', 15, '#fff9e4')
    const sheet = rect(38, 82, 235, 154, '#efe7d5', line, 11) + rect(53, 93, 205, 130, paper, line, 5) +
      text(68, 120, 'Vardiya 2 · Devir kaydı', 17) + text(68, 150, 'Sürüm 3 · Hedef 18 mm', 16, muted) +
      text(68, 178, stage === 1 ? 'Yedek erişimi gerekli' : stage >= 2 ? 'Yedek · Sürüm 3 açıldı' : 'Yedek erişimi kontrolü', 16, stage === 1 ? copper : teal) +
      trace([[65, 189], [247, 189]], line, 1) + wash(text(68, 211, 'İlk ölçüm 18 mm · yazıldı', 16, teal), logged)
    const pipe = trace([[273, 151], [351, 151]], '#9b9f81', 2, '4 4') +
      wash(trace([[273, 151], [273 + 78 * available, 151]], teal, 3) + dot(273 + 78 * available, 151, 4, teal, paper), available)
    return {
      svg: plate('Sistem devrini ilk çıktıya kadar izle', target(1, sheet) + pipe + target(3, casework) + stepsRow),
      reading: [
        'Vardiya 2 · Teslim kaydı sürüm 3 ve beklenen 18 mm ölçümünü gösteriyor.',
        'Yedek erişimi eksik · Başlatma beklemede.',
        'Yetkili yedek açıldı. Sürüm 3 teslim kaydıyla eşleşiyor.',
        started === 1 ? 'Yeni ekip örnek sistemi yazılı sırayla başlattı. İlk gösterge 18 mm.' : 'Örnek sistem başlıyor · Gösterge ' + num(measurement) + ' mm.',
        'İlk çıktı doğrulandı · Beklenen 18 mm, ölçülen 18 mm. İkisi de devir kaydında.',
      ][stage],
    }
  },
}

export const scienceGuides: Record<string, GuidedLesson> = {
  'bilim-optik/deney': experiment,
  'bilim-optik/odak': focus,
  'bilim-optik/mercek-uretimi': lensQuality,
  'bilim-optik/soguk-zincir': coldChain,
  'ileri-uretim/malzeme-den-desene': wafer,
  'ileri-uretim/katmanlar': alignment,
  'ileri-uretim/model-dogrulama': stockSource,
  'ileri-uretim/devir': handover,
}
