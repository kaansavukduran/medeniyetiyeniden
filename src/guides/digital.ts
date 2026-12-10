import type { GuidedLesson } from './types'

const ink = '#273c32'
const muted = '#554f40'
const green = '#3d6854'
const light = '#e2ece0'
const bronze = '#996230'
const gold = '#efc57b'
const paper = '#f9f4e5'
const border = '#afa184'
const shadow = '#d8c8a6'

const rect = (x: number, y: number, width: number, height: number, fill: string, stroke = 'none', radius = 0) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
const path = (d: string, stroke: string, width: number, fill = 'none') =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`
const dot = (x: number, y: number, r: number, fill: string, stroke = 'none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
const label = (x: number, y: number, value: string | number, size = 22, fill = ink, align = 'middle', weight = 650) =>
  `<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" font-weight="${weight}" fill="${fill}">${value}</text>`
const stepTarget = (step: number, name: string, shape: string) =>
  `<g class="guided-target" role="button" tabindex="0" aria-label="${name}" data-guide-step="${step}" style="cursor:pointer">${shape}</g>`

function moment(position: number, count: number) {
  const clamped = Math.max(0, Math.min(count - 1, position))
  return { index: Math.round(clamped), floor: Math.floor(clamped), fraction: clamped % 1 }
}

function board(x: number, y: number, width: number, height: number) {
  return rect(x, y + 5, width, height, shadow, border, 8) + rect(x, y, width, height, paper, border, 8) +
    [x + 10, x + width - 10].map(px => dot(px, y + 10, 2.4, border) + dot(px, y + height - 10, 2.4, border)).join('')
}

function readout(name: string, value: string, x = 24, width = 592) {
  return rect(x, 249, width, 48, ink, ink, 7) + label(x + 19, 280, name, 19, '#f0d8ac', 'start', 550) +
    label(x + width - 19, 281, value, 24, '#fff8e6', 'end', 740)
}

function indicator(x: number, y: number, isOn: boolean, radius = 11) {
  return dot(x, y, radius + 3, '#dfcfab', border) + dot(x, y, radius, isOn ? gold : '#7b8a7d', ink) +
    (isOn ? path(`M${x - 5} ${y + 1}l4 4 6-8`, ink, 2.5) : path(`M${x - 4} ${y}h8`, '#f9f4e5', 2))
}

function signal(d: string, isOn: boolean, progress: number) {
  return path(d, shadow, 8) + path(d, isOn ? green : '#858477', 3.5) +
    (isOn ? `<path d="${d}" fill="none" stroke="${gold}" stroke-width="3.5" stroke-linecap="round" pathLength="100" stroke-dasharray="12 88" stroke-dashoffset="${-Math.round(progress * 100)}"/>` : '')
}

const bitSteps = [
  { title: 'Dört basamağın ağırlığı', text: 'Sağdan sola 1, 2, 4 ve 8. Kapalı bir anahtar toplamda 0 taşır.' },
  { title: 'Sekizlik basamağı aç', text: 'En soldaki bit 1 oldu. 1000 dizisi yalnız 8’i taşır.' },
  { title: 'İkilik basamağı ekle', text: 'Sekizlik açık kalırken ikiliği aç. Toplama 2 eklendi.' },
  { title: '1011 dizisini oku', text: 'Birlik de açık. 8 + 0 + 2 + 1 = 11.' },
  { title: 'Yalnız dörtlüğü değiştir', text: 'Dört basamağın yalnız biri değişti. 11 + 4 = 15. Değişim +4.' },
]
const bitStates = [[0, 0, 0, 0], [1, 0, 0, 0], [1, 0, 1, 0], [1, 0, 1, 1], [1, 1, 1, 1]]

function bits(position: number) {
  const { index, floor, fraction } = moment(position, bitSteps.length)
  const bits = bitStates[index]
  const prior = bitStates[Math.max(0, index - 1)]
  const contributions = bits.map((bit, i) => bit * 2 ** (3 - i))
  const sum = contributions.reduce((a, b) => a + b, 0)
  const tiles = bits.map((bit, i) => {
    const x = 27 + i * 149
    const next = bitStates[Math.min(floor + 1, bitStates.length - 1)][i]
    const start = bitStates[floor][i]
    const knob = 149 - 35 * (start + (next - start) * fraction)
    const weight = 2 ** (3 - i)
    const changed = prior[i] !== bit
    return stepTarget([1, 4, 2, 3][i], `${weight} ağırlıklı biti örnekte aç`,
      board(x, 28, 136, 199) + rect(x + 19, 65, 98, 100, bit ? light : '#e9dfc5', changed ? bronze : border, 8) +
      label(x + 68, 54, `${weight} ağırlık`, 20, muted) + rect(x + 55, 92, 26, 67, '#c6b899', border, 13) +
      dot(x + 68, knob, 16, bit ? green : '#867f6d', ink) + dot(x + 68, knob - 2, 6, '#f9f4e5') +
      label(x + 36, 116, '1', 19) + label(x + 36, 151, '0', 19) +
      rect(x + 18, 178, 100, 34, bit ? green : ink, ink, 5) +
      label(x + 68, 202, `+ ${contributions[i]}`, 24, '#fff8e6'))
  }).join('')
  return { svg: tiles + readout(bits.join(''), `${contributions.join(' + ')} = ${sum}`),
    reading: `${bits.join('')} · ${contributions.join(' + ')} = ${sum}${index === 4 ? ' · Değişim +4' : ''}` }
}

const logicSteps = [
  { title: 'İki giriş de 0', text: 'A ve B kapalı. Çıkış lambası sönük. Tabloda ilk satırı bul.' },
  { title: 'Yalnız B açık', text: 'B, VE kapısına 1 gönderir. A hâlâ 0 olduğu için çıkış 0 kalır.' },
  { title: 'Yalnız A açık', text: 'Bu kez A 1 gönderir. B 0 kalınca tek sinyal yine yeterli olmaz.' },
  { title: 'A ve B birlikte açık', text: 'İki giriş de 1. Çıkış hattı 1 taşır, lamba yanar ve son satır belirginleşir.' },
]

function logic(position: number) {
  const { index, fraction } = moment(position, logicSteps.length)
  const a = index >> 1, b = index & 1, out = a & b
  const input = (name: string, bit: number, y: number, mask: number) => stepTarget(index ^ mask,
    `${name} girişini ${bit ? 0 : 1} yap`, rect(44, y, 75, 49, bit ? green : paper, bit ? green : border, 6) +
    label(80, y + 33, `${name} ${bit}`, 26, bit ? '#fff8e6' : ink))
  const rows = Array.from({ length: 4 }, (_, row) => {
    const y = 77 + 34 * row
    const current = row === index
    const foreground = current ? '#fff8e6' : ink
    return stepTarget(row, `Doğruluk tablosu: A ${row >> 1}, B ${row & 1}`,
      rect(409, y, 184, 31, current ? green : paper, current ? green : border, 3) +
      label(439, y + 22, row >> 1, 21, foreground) + label(489, y + 22, row & 1, 21, foreground) +
      label(554, y + 22, (row >> 1) & (row & 1), 21, foreground))
  }).join('')
  const svg = board(24, 27, 357, 199) + board(395, 27, 221, 199) +
    signal('M119 89H158V107H181', !!a, fraction) + signal('M119 169H158V149H181', !!b, fraction) +
    signal('M269 128H318', !!out, fraction) +
    path('M182 86H226A42 42 0 0 1 226 170H182Z', green, 2, light) + label(220, 136, 'VE', 30) +
    input('A', a, 64, 2) + input('B', b, 144, 1) + indicator(332, 128, !!out, 15) +
    label(332, 166, out, 25) + label(439, 65, 'A') + label(489, 65, 'B') + label(554, 65, 'Çıkış', 19) + rows +
    readout('A VE B', `${a} VE ${b} = ${out}`)
  return { svg, reading: `A ${a}, B ${b} · Çıkış ${out} · Doğruluk tablosunda ${a}${b} satırı.` }
}

const memorySteps = [
  { title: 'Üç ayrı sinyali bul', text: 'Toplam ve elde iki farklı çıkıştır. Bellek hücresine üçüncü bir hat yazma izni verir.' },
  { title: '1 + 1 işlemini yap', text: 'İkili sonuç 10. Toplam biti 0, elde 1. Yazma açık olduğu için hücreye 0 gider.' },
  { title: 'Hücreye 1 yaz', text: 'B girişini 0 yap. Toplam 1 oldu. Yazma açık olduğu için hücre 1’i saklar.' },
  { title: 'Yazmayı kapat', text: 'Yazma kapısı kesildi. Hücrenin son kayıtlı değeri 1 olarak durur.' },
  { title: 'Giriş değişirken belleği izle', text: 'B yeniden 1. Toplam 0 ve elde 1 olur. Yazma kapalı olduğundan bellek 1 kalır.' },
]
const memoryInputs = [[0, 1, 0], [1, 1, 1], [1, 0, 1], [1, 0, 0], [1, 1, 0]]

function memory(position: number) {
  const { index, fraction } = moment(position, memorySteps.length)
  const [a, b, write] = memoryInputs[index]
  const sum = a ^ b, carry = a & b
  const saved = memoryInputs.slice(0, index + 1).reduce((state, [first, second, write]) => write ? first ^ second : state, 0)
  const h = stepTarget(write ? 3 : 2, write ? 'Yazmayı kapatma evresine geç' : 'Hücreye yazma evresine geç',
    rect(360, 53, 82, 36, write ? green : paper, green, 5) + label(401, 78, `YAZ ${write}`, 19, write ? '#fff8e6' : ink))
  const svg = board(24, 25, 592, 201) + signal('M105 84H149V104H177', !!a, fraction) +
    signal('M105 162H149V145H177', !!b, fraction) + signal('M291 104H321V94H357', !!sum, fraction) +
    signal('M291 147H344V170H406', !!carry, fraction) + signal('M441 96H477', !!(write && sum), fraction) +
    rect(43, 63, 62, 42, a ? green : paper, border, 5) + label(74, 91, `A ${a}`, 24, a ? '#fff8e6' : ink) +
    rect(43, 141, 62, 42, b ? green : paper, border, 5) + label(74, 169, `B ${b}`, 24, b ? '#fff8e6' : ink) +
    rect(177, 74, 114, 99, light, green, 6) + path('M189 125H280', border, 1) +
    label(234, 107, `XOR · ${sum}`, 21) + label(234, 150, `VE · ${carry}`, 21) + label(233, 198, 'Toplayıcı', 20, muted) +
    h + label(320, 64, 'Toplam', 18, muted) + label(371, 155, 'Elde', 18, muted) + indicator(420, 170, !!carry) +
    rect(477, 62, 112, 107, saved ? light : '#eadfc5', green, 6) + label(533, 95, 'Bellek', 19, muted) +
    label(533, 145, saved, 48) + path(`M397 89v7h44`, write ? green : bronze, 3) +
    (write ? '' : path('M436 91l10 10m0-10-10 10', bronze, 2)) +
    readout('Toplam • elde • bellek', `${sum}  •  ${carry}  •  ${saved}`)
  return { svg, reading: `A ${a}, B ${b} · Toplam ${sum}, elde ${carry} · Yazma ${write ? 'açık' : 'kapalı'}, bellek ${saved}.` }
}

const programSteps = [
  { title: 'İşlemci başlangıçta', text: 'Adres sayacı ilk kartı gösteriyor. Yazmaçta 0 var.' },
  { title: '0 · Talimatı al', text: 'İşlemci adres 0’daki YÜKLE 2 kartını okur.' },
  { title: '0 · Talimatı çöz', text: 'YÜKLE, kartın sayısını doğrudan yazmaca koymak demektir.' },
  { title: '0 · Yükle', text: 'Yazmaç 0’dan 2’ye geçer. Önceki adımı seçersen değeri tekrar 0 görürsün.' },
  { title: '1 · Talimatı al', text: 'Adres 1’den EKLE 3 kartı okunur. Yazmaç hâlâ 2.' },
  { title: '1 · Talimatı çöz', text: 'EKLE 3, yazmaçtaki eski sayıyı kullanmayı gerektirir.' },
  { title: '1 · Topla', text: 'Eski değer 2. 3 eklenince yeni yazmaç değeri 5 olur.' },
  { title: '2 · Son talimatı al', text: 'Adres 2’de DUR kartı var. Yazmaç değeri 5 olarak bekliyor.' },
  { title: '2 · DUR talimatını çöz', text: 'Bu talimat yazmaca yeni bir sayı vermez. Bir sonraki kart okunmayacak.' },
  { title: '2 · Dur', text: 'İşlemci durur, yazmaç 5 kalır. Geri adımla adresi, kartı ve yazmacı aynı anda geri al.' },
]
const instructions = ['YÜKLE 2', 'EKLE 3', 'DUR']

function program(position: number) {
  const { index, fraction } = moment(position, programSteps.length)
  const address = Math.max(0, Math.floor((index - 1) / 3))
  const phase = index ? (index - 1) % 3 : -1
  const register = index < 3 ? 0 : index < 6 ? 2 : 5
  const trace = [0, 2, 5, 5]
  const reached = index < 3 ? 0 : index < 6 ? 1 : index < 9 ? 2 : 3
  const cards = instructions.map((name, card) => {
    const y = 68 + card * 43
    const active = card === address
    return stepTarget(card * 3 + 1, `Adres ${card}: ${name} talimatını al`,
      rect(42, y, 174, 37, active ? green : paper, active ? green : border, 5) +
      label(59, y + 26, card, 23, active ? '#fff8e6' : muted) +
      label(82, y + 26, name, 20, active ? '#fff8e6' : ink, 'start'))
  }).join('')
  const stages = ['AL', 'ÇÖZ', 'YÜRÜT'].map((name, step) => {
    const x = 261 + step * 46
    return rect(x, 96, 43, 31, phase === step ? green : paper, border, 4) +
      label(x + 21.5, 117, name, step === 2 ? 13 : 16, phase === step ? '#fff8e6' : ink)
  }).join('')
  const traceSteps = trace.map((value, i) => {
    const x = 241 + i * 56
    const active = i === reached
    return stepTarget([0, 3, 6, 9][i], `Yazmaç geçmişi: ${value}`, rect(x, 179, 44, 33,
      active ? green : paper, active ? green : border, 4) + label(x + 22, 202, i <= reached ? value : '·', 22, active ? '#fff8e6' : ink))
  }).join('')
  const y = 86 + address * 43
  const svg = board(24, 24, 592, 204) + label(125, 55, `Adres ${address}`, 22) + cards +
    signal(`M216 ${y}H239V107H256`, phase === 0, fraction) + signal('M404 107H455', phase === 2 && index !== 9, fraction) +
    rect(256, 62, 147, 94, light, green, 6) + label(329, 88, 'İşlemci', 23) + stages +
    label(329, 145, phase < 0 ? 'Hazır' : index === 9 ? 'Durdu' : instructions[address], 17, muted) +
    rect(453, 60, 139, 104, ink, ink, 7) + label(522, 92, 'Yazmaç', 21, '#f0d8ac') + label(522, 146, register, 48, paper) +
    traceSteps + label(524, 202, 'Değer izi', 18, muted) + readout('Adres • yazmaç', `${address}  •  ${register}${index === 9 ? '  ·  DUR' : ''}`)
  return { svg, reading: `Adres ${address} · ${phase < 0 ? 'Başla' : ['Al', 'Çöz', 'Yürüt'][phase] + ' · ' + instructions[address]} · Yazmaç ${register}${index === 9 ? ' · Durdu' : ''}.` }
}

const archiveSteps = [
  { title: 'Kaynak kaydını bul', text: 'Örnek stok dosyası kaynak cihazda açık. Sürümü V3, son stok değeri 26 adet.' },
  { title: 'Eksik dosyayı gör', text: 'Hedefte bir klasör adı var ama stok dosyası bu klasörde bulunmuyor. Klasör adı tek başına yeterli değil.' },
  { title: 'Arşiv kopyasını aktar', text: 'Ayrı saklanan V3 arşivini kaynak cihazdan doğrulama için ayrılmış hedef klasöre taşı.' },
  { title: 'Hedefteki dosyayı bul', text: 'Stok dosyası hedefte listeleniyor. İçeriğin okunabildiğini görmek için dosyayı aç.' },
  { title: 'Dosyayı hedefte aç', text: 'Hedef cihazdaki stok dosyasını doğrudan aç. Son satırda 26 adet ve V3 okunuyor.' },
  { title: 'Sürümü ve içeriği eşleştir', text: 'Kaynak ve hedef aynı örneği gösteriyor. Hem sürüm V3 hem son kayıt 26 adet. Geri yükleme denemesi doğrulandı.' },
]

function device(x: number, name: string, title: string, detail: string, current: boolean) {
  return label(x + 96, 52, name, 20, muted) + rect(x, 67, 192, 124, current ? green : ink, ink, 8) +
    rect(x + 11, 78, 170, 91, current ? light : paper, ink, 5) + label(x + 96, 116, title, 23) +
    label(x + 96, 145, detail, 21, muted) + dot(x + 169, 180, 3.2, current ? gold : border) +
    rect(x + 77, 191, 38, 16, '#9b8e70', ink, 3) + rect(x + 54, 208, 84, 8, '#ac9e7f', ink, 3)
}

function archive(position: number) {
  const { index } = moment(position, archiveSteps.length)
  const moved = Math.max(0, Math.min(1, position - 2))
  const x = 251 + 80 * moved
  const verified = index === 5
  const title = ['Test klasörü', 'Dosya eksik', 'Aktarım', 'stok.csv', 'Stok kaydı', 'Stok kaydı'][index]
  const detail = ['Boş', 'stok.csv yok', 'Arşiv V3', 'Kapalı', 'V3 · 26 adet', 'V3 · 26 adet'][index]
  const packet = path(`M${x} 128h26l9-8h21v34h-56z`, bronze, 2, gold) + label(x + 28, 145, 'V3', 20)
  const mid = (index === 2 || index === 3) ? packet : index === 1 ? path('M310 132l20 20m0-20-20 20', '#804631', 3)
    : indicator(320, 137, verified, 12)
  const svg = board(24, 24, 592, 204) + signal('M217 137H424', index > 1, moved) +
    stepTarget(0, 'Kaynak cihazdaki stok dosyasına dön', device(35, 'Kaynak cihaz', 'Stok kaydı', 'V3 · 26 adet', verified)) +
    stepTarget(2, 'Arşiv aktarımını göster', rect(238, 105, 164, 73, 'transparent', 'none', 7) + mid) +
    stepTarget(4, 'Hedef cihazdaki dosyayı aç', device(414, 'Hedef cihaz', title, detail, index >= 4)) +
    readout('Arşiv geri yükleme', ['Kaynak V3', 'Dosya eksik', 'Aktarılıyor', 'Dosya bulundu', 'Dosya açık', 'V3 · 26 adet eşleşti'][index])
  return { svg, reading: ['Kaynak stok.csv · V3 · 26 adet.', 'Hedefte stok.csv eksik. Geri yükleme doğrulanmadı.',
    'V3 arşivi ayrı test klasörüne taşınıyor.', 'Hedefte stok.csv bulundu, içerik henüz açılmadı.',
    'Hedef dosya açıldı · V3 · 26 adet.', 'Geri yükleme doğrulandı · Kaynak ve hedef V3 · 26 adet.'][index] }
}

export const digitalGuides: Record<string, GuidedLesson> = {
  'dijital-sistemler/bit': { steps: bitSteps, frame: bits },
  'dijital-sistemler/mantik': { steps: logicSteps, frame: logic },
  'dijital-sistemler/toplayici-bellek': { steps: memorySteps, frame: memory },
  'dijital-sistemler/program': { steps: programSteps, frame: program },
  'dijital-sistemler/arsiv': { steps: archiveSteps, frame: archive },
}
