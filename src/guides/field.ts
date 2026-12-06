import type { GuidedLesson } from './types'

const ink = '#23392e'
const teal = '#347b76'
const water = '#69a8aa'
const paper = '#fcf7e8'
const cream = '#efe4ca'
const pale = '#e9ddbc'
const brass = '#cc9c52'
const wood = '#976747'
const rust = '#a75036'
const grass = '#749268'
const moss = '#547957'
const shadow = '#d4bf98'

const n = (x: number) => Math.round(x * 100) / 100
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => n(a + (b - a) * ease(t))
const tr = (value: number) => n(value).toLocaleString('tr-TR', { maximumFractionDigits: 1 })
const esc = (value: string | number) => String(value).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]!)
const group = (x: number, y: number, children: string) => `<g transform="translate(${n(x)} ${n(y)})">${children}</g>`
const tap = (step: number, children: string) => `<g data-guide-step="${step}">${children}</g>`
const box = (x: number, y: number, w: number, h: number, fill: string, stroke = 'none', radius = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
const oval = (x: number, y: number, rx: number, ry: number, fill: string, stroke = 'none') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
const stroke = (d: string, color = ink, width = 2, dash = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
const solid = (d: string, fill: string, border = ink) => `<path d="${d}" fill="${fill}" stroke="${border}" stroke-width="1.4" stroke-linejoin="round"/>`
const txt = (x: number, y: number, value: string | number, size = 17, color = ink, center = false, weight = 600) =>
  `<text x="${n(x)}" y="${n(y)}" fill="${color}" font-size="${size}" font-weight="${weight}"${center ? ' text-anchor="middle"' : ''}>${esc(value)}</text>`
const badge = (x: number, y: number, w: number, value: string, tone = ink) =>
  box(x, y, w, 28, paper, tone, 5) + txt(x + w / 2, y + 19, value, 15, tone, true, 750)
const plate = (x: number, y: number, w: number, d: number, fill = pale) =>
  group(x, y, solid(`M0 0L${w} 0L${w + d} 20L${d} 20Z`, fill) +
    solid(`M${d} 20H${w + d}v10H${d}Z`, shadow) + solid(`M0 0L${d} 20v10L0 10Z`, wood) +
    oval(d + 9, 24, 2.3, 2.3, ink) + oval(w + d - 9, 24, 2.3, 2.3, ink))
const rows = (values: string[], x: number, y: number, spacing = 24, size = 17, color = ink) =>
  values.map((value, i) => txt(x, y + i * spacing, value, size, color)).join('')

function lesson(steps: GuidedLesson['steps'], draw: (step: number, time: number) => ReturnType<GuidedLesson['frame']>): GuidedLesson {
  return { steps, frame(position) {
    const value = Math.min(Math.max(0, position), steps.length - 1)
    return draw(Math.round(value), value)
  } }
}

const bank = solid('M24 184H409l29 38H53Z', grass) + solid('M53 222H438v22H53Z', wood) +
  solid('M24 184l29 38v22l-29-38Z', '#845f41') + solid('M52 232h383v7H52Z', shadow, 'none') +
  solid('M32 202q49-13 94 4t96 0t98-2t93 1l14 13H49Z', water, teal) +
  stroke('M85 211h42m24 5h55m77-1h51m24-6h27', paper, 2)

function branch(x: number, highlighted: boolean, marked: boolean, step: number) {
  return tap(step, group(x, 0, box(-40, 48, 116, 132, 'transparent') +
    stroke('M0 194L3 156 7 106 3 71M4 159l-28-37-4-25M7 135l36-25 14-24M32 118l4-17', '#593d2f', 10) +
    stroke('M-1 191L3 155 7 107 3 73M4 157l-28-37M9 134l34-24', wood, 4) +
    (marked ? stroke('M5 134q10-5 24-14', highlighted ? brass : '#bd8a59', 8) + stroke('M7 130l4-10m1 8l6-12m0 9l5-9m1 6l7-7', moss, 2) : '') +
    (highlighted ? oval(18, 125, 31, 17, 'none', brass) : '')))
}

const observation = lesson([
  { title: 'İlk izi gör', text: 'Dalın üstündeki çamuru ve kuru otu doğrudan gördüğümüz iz olarak deftere yaz.' },
  { title: 'İkinci dalı incele', text: 'Aynı kıyıda ikinci dala bak. İzin kıyıya göre yüksekliğini karşılaştır.' },
  { title: 'İzleri hizala', text: 'Kesitte iki izi aynı yatay sırada gör. Yükseklik işaretlerini birlikte incele.' },
  { title: 'Yorumu ayrı yaz', text: 'İki iz aynı seviyeye ulaşan su olasılığını destekler. Bu izler taşkının tarihini vermez.' },
], (step) => ({
  svg: bank + branch(111, step === 0, true, 0) + branch(285, step === 1, step >= 1, 1) +
    (step >= 2 ? stroke('M109 130H393', rust, 2.4, '7 6') + badge(210, 145, 154, 'Aynı yükseklik', rust) : '') +
    badge(74, 253, 98, 'Gözlem A') + badge(252, 253, 98, 'Gözlem B') +
    box(454, 50, 166, 229, paper, ink, 6) + box(460, 56, 154, 32, ink, ink, 4) + txt(537, 78, 'SAHA DEFTERİ', 16, paper, true, 750) +
    txt(467, 113, 'Görülen iz', 18) + rows(step ? ['İki dalda çamur', 've kuru ot.'] : ['Bir dalda çamur', 've kuru ot.'], 468, 137, 20, 16) +
    stroke('M467 174H606', shadow) + txt(467, 202, 'Olası açıklama', 17) +
    rows(step >= 3 ? ['Su bu seviyeye', 'çıkmış olabilir.'] : ['Yer ve iz', 'önce kaydedilir.'], 468, 225, 21, 16),
  reading: ['A dalı: Çamur ve kuru ot.', 'B dalı: Kıyıda ikinci bir iz.', 'İz A ve iz B aynı yükseklikte.', 'Gözlem: iki iz. Yorum: su bu seviyeye çıkmış olabilir.'][step],
}))

function jug(x: number, y: number, litres: number, max: number, label: string, liquid = water, closed = true, w = 78) {
  const h = 102
  const brim = 13
  const fill = 78 * Math.max(0, Math.min(1, litres / max))
  return group(x, y, oval(w / 2 + 6, h + 19, w / 2 + 6, 11, shadow) +
    stroke(`M${w} 39q30-6 30 24t-${30} 26`, ink, 7) + box(0, 18, w, h, '#e7d6ac', ink, 11) +
    box(12, 33, w - 24, 79, paper, ink, 5) +
    (fill > 0 ? box(13, 111 - fill, w - 26, fill, liquid, 'none', 3) + stroke(`M15 ${112 - fill}h${w - 30}`, paper, 2) : '') +
    oval(w / 2, 18, w / 2, brim, brass, ink) + oval(w / 2, 18, w / 2 - 7, brim - 4, closed ? ink : paper, ink) +
    (closed ? box(w / 2 - 9, 2, 18, 12, ink, ink, 4) : stroke(`M${w / 2 - 10} 2l19-8`, rust, 3)) +
    Array.from({ length: 5 }, (_, i) => stroke(`M${w - 21} ${37 + i * 17}h8`, ink, 1.1)).join('') +
    badge(-4, 139, w + 8, label))
}

function droplet(x: number, y: number, color = water) {
  return group(x, y, solid('M0-13C4-5 9 0 9 5a9 9 0 1 1-18 0c0-5 5-10 9-18Z', color) + stroke('M-3 1q-4 5-1 7', paper, 1.7))
}

const sourceWater = lesson([
  { title: 'Partiyi kaynağında tanı', text: 'Dere kıyısında aldığımız P-07 örneğine kaynak ve saat etiketi ekle. Su berrak görünse de güvenlik için ayrı kayıt tut.' },
  { title: 'İşlem bekleyen kabı ayır', text: 'P-07 etiketini örnekle birlikte aktar. Kullanım tezgâhındaki hazır, güvenilir su başka bir partidir.' },
  { title: 'Yakıt izi görünürse yolu kes', text: 'Bir yağ tabakası görüldüğünde P-07 kabını ayrı bırak. Kullanım noktasına uzanan yol kapanır.' },
  { title: 'Kapalı alternatif kaynağı al', text: 'Güvenilir kaynaktan gelen K-02 kabını kullanım yerine taşı. Kaynağı ve kabın kapalı olduğunu doğrula.' },
], (step, time) => {
  const x = mix(102, 276, time)
  const rejected = step >= 2
  return {
    svg: plate(37, 222, 539, 27) + solid('M21 183Q46 156 86 167Q117 176 145 167L152 207H29Z', water, teal) +
      stroke('M24 193h53m18-8h43m-55 15h41', paper, 2) + badge(32, 240, 112, 'DERE KIYISI') +
      stroke('M132 103H291M347 103h158', rejected ? rust : teal, 4, '9 8') +
      (rejected ? stroke('M411 87l30 31m0-31l-30 31', rust, 5) + badge(379, 124, 107, 'YOL KAPALI', rust) : badge(373, 124, 119, 'İŞLEM BEKLER', teal)) +
      tap(0, droplet(x, 103, rejected ? brass : water)) +
      (rejected ? solid('M46 187q20-17 38-8q-13 12-38 8Z', brass, rust) + badge(26, 130, 112, 'YAKIT İZİ', rust) : '') +
      tap(1, jug(252, 96, 6, 10, 'P-07', rejected ? brass : water, true)) +
      tap(step < 2 ? 2 : 3, jug(525, 96, step >= 3 ? 7 : 4, 10, 'K-02', water, true, 68)) +
      (step >= 3 ? droplet(517, 92) + badge(484, 43, 131, 'GÜVENİLİR SU', teal) : badge(496, 43, 119, 'KULLANIM', ink)),
    reading: ['P-07: kaynak dere. Kullanım kararı verilmedi.', 'P-07: ayrı kap, işlem bekliyor. K-02: ayrı kaynak.', 'P-07: yakıt şüphesi. Kullanım hattı kapalı.', 'K-02: güvenilir kaynak, kapalı kap ve ayrı kullanım.'][step],
  }
})

const mapGround = solid('M25 74H299v143H25Z', '#d4c79b') + solid('M26 75h271v42q-83-32-113 5t-158-10Z', grass) +
  solid('M26 174q75-11 115 14t155-16v44H26Z', moss) + stroke('M36 96q98 8 182-2l63 2M36 195H284', '#efdea4', 5)
const profileGround = solid('M343 193H387L435 143H471L508 97H605V221H343Z', '#ceb583') +
  solid('M343 214h262v19H343Z', wood) + stroke('M343 193h43l48-50h38l37-46h96', moss, 4) +
  stroke('M353 218l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10m0-10l18 10', shadow, 1.2)

function shelter(x: number, y: number, selected = ink) {
  return group(x, y, oval(2, 5, 28, 6, shadow) + solid('M-22 2L0-32L22 2Z', brass, selected) +
    solid('M0-32l15-3 27 33-20 4Z', cream, selected) + solid('M-7 2l7-13 7 13Z', ink, selected))
}

function terrain(raised: number, wet: number, newExit: boolean, previousExit = false) {
  const topX = mix(97, 203, raised)
  const topY = mix(165, 106, raised)
  const crossX = mix(378, 540, raised)
  const crossY = mix(192, 96, raised)
  const rainPath = 'M27 148q65-18 127 3t144 0'
  const old = 'M99 161l71-7 20 44H279'
  const route = 'M199 104l31-8 52 1'
  return txt(25, 50, 'ÜSTTEN KROKİ', 19) + txt(344, 50, 'ARAZİ KESİTİ', 19) +
    mapGround + profileGround +
    (wet ? stroke(rainPath, water, 9 + wet * 21) + stroke('M343 183h47l16-12h9l-28 22h-44Z', teal, 2) + solid('M343 182h55l-11 11h-44Z', water, teal) : stroke(rainPath, wood, 2, '7 6')) +
    (previousExit ? stroke(old, rust, 3.2, '8 6') + tap(2, badge(168, 229, 131, 'ESKİ GEÇİT', rust)) : '') +
    (newExit ? stroke(route, ink, 4) + stroke('M278 89l9 8-9 8', ink, 3.4) + tap(3, badge(165, 228, 134, 'KURU ÇIKIŞ', moss)) : badge(32, 228, 127, wet ? 'SU YÜKSELDİ' : 'ALÇAK DÜZLÜK', wet ? teal : wood)) +
    tap(raised > 0.1 ? 0 : 1, shelter(topX, topY)) + shelter(crossX, crossY) +
    stroke(`M${crossX} ${crossY + 13}v76`, brass, 2, '4 5') + txt(344, 264, 'Su alçak yolu kaplar.', 16, teal) +
    txt(344, 286, 'Yüksek sırt yolu kuru kalır.', 16, ink)
}

const camp = lesson([
  { title: 'Alçak düzlüğü gör', text: 'Barınağın üstten krokideki yerini arazi kesitinde bul. Kuru görünen alçak yol, sağanakta su taşıyabilir.' },
  { title: 'Yağmurdan sonra izle', text: 'Yağmur kabartma kesitte alçak bölgeyi doldurur. İki görünümde de barınağın aynı noktada kaldığını gör.' },
  { title: 'Barınağı yüksek zemine taşı', text: 'Yapıyı yukarıdaki sağlam düzlüğe al. Krokide ve kesitte barınak birlikte yer değiştirir.' },
  { title: 'Kuru çıkışı takip et', text: 'Yüksek sırt çizgisini sonuna kadar izle. Barınak kuru kalsa bile çıkışı sudan geçiyorsa rota yeniden kontrol edilir.' },
], (step, time) => ({
  svg: terrain(ease(time - 1), ease(time), step === 3),
  reading: step === 0 && time > 0 ? 'Yağmur suyu alçak güzergâha ulaşıyor.' : step === 2 && time < 2 ? 'Barınak iki görünümde de yüksek zemine doğru ilerliyor.' :
    ['Barınak alçak zeminde. Su yolu bugün kuru.', 'Sağanak alçak yolu ve barınağın yerini etkiliyor.', 'Barınak yükseğe taşındı. Çıkış ayrıca kontrol ediliyor.', 'Barınak ve yüksek sırt çıkışı kuru.'][step],
}))

const night = lesson([
  { title: 'Akşam krokisini aç', text: 'Eski çıkış sığ geçitten ilerliyor. Hava değişmeden önceki rota kesikli çizgiyle kaydedilir.' },
  { title: 'Sağanakta geçidi izle', text: 'Su alçak geçidi kapattığında önceki çıkış kesilir. Barınağın yerinde durması çıkışın açık olduğunu göstermez.' },
  { title: 'Çıkışı sırt yoluna bağla', text: 'Yeni çizgiyi barınaktan yüksek sırta kadar takip et. Eski rotayı karşılaştırmak için defterde sakla.' },
  { title: 'Nöbet notunu oku', text: 'Örnek not yeni çıkışı ve su sayımını aynı vardiyaya bağlar. Sonraki kişi nereden çıkacağını ve kaç litreyi yeniden sayacağını görür.' },
], (step, time) => ({
  svg: terrain(1, Math.max(0, ease(time)), step >= 2, step < 3) +
    (step === 3 ? group(298, 0, box(4, 238, 316, 66, paper, ink, 6) + txt(17, 263, 'NÖBET NOTU · SIRT YOLU', 18) + txt(17, 287, 'Örnek su sayımı: 10 L', 17, teal)) : ''),
  reading: ['Önceki rota: sığ geçit. Örnek su kaydı: 10 L.', 'Yağmur: sığ geçit su altında.', 'Yeni çıkış: yüksek sırt. Önceki rota kesik işaretli.', 'Nöbet notu: sırt yolu, örnek stok 10 L.'][step],
}))

function heatGauge(level: number) {
  const stemY = 223 - (level - 20) * 1.65
  return box(502, 53, 110, 215, paper, ink, 6) + txt(557, 80, 'ISI İZİ', 18, ink, true) +
    box(539, 95, 35, 130, '#e9ddbc', ink, 15) + box(546, stemY, 21, 229 - stemY, rust, 'none', 8) +
    oval(557, 226, 15, 15, rust, ink) + stroke('M578 109h9m-9 25h8m-8 25h11m-11 25h8m-8 25h9', wood, 2) +
    txt(557, 259, `${tr(level)} °C`, 19, ink, true, 750)
}

const heat = lesson([
  { title: 'Koşulu oku', text: 'Kuvvetli rüzgârda hava ısıyı taşır. Kuru katman, zeminle doğrudan teması azaltır.' },
  { title: 'Siperle farkı gör', text: 'Rüzgâr siperi ve kuru yalıtım hazır. Rüzgârın izini siperin önünde ve arkasında karşılaştır.' },
  { title: 'Gözetim anını izle', text: 'Bu ayrı örnek sakin, izinli açık alanı temsil eder. Alev yanarken gözetim ve söndürme hazırlığı devam eder.' },
  { title: 'Alev söndü, yüzey sıcak', text: 'Alev görünmüyor. Sıcaklık göstergesi önceki değerden düşmeye başlar ve sıcak bölge hâlâ işaretlidir.' },
  { title: 'Soğumayı doğrula', text: 'Göstergenin ortam değerine yaklaşmasını izle. Gerçekte alan tamamen soğumadan ayrılma ve yerel durma koşullarını uygula.' },
], (step, time) => {
  const level = step < 2 ? 20 : step === 2 ? mix(20, 80, (time - 1.5) / 0.5) : mix(80, 20, (time - 2.5) / 1.5)
  const flame = step === 2
  const shield = step >= 1
  return {
    svg: plate(35, 218, 421, 30) + oval(285, 171, 97, 34, '#9d9075', ink) + oval(285, 169, 74, 25, '#726e5e', ink) +
      solid('M105 185l49-22 57 20-48 28Z', grass) + stroke('M153 170l42 14-33 19-44-15', paper, 3) +
      tap(1, shield ? box(145, 90, 12, 105, wood, ink, 3) + solid('M157 90l80 29v70l-80-26Z', pale) +
        stroke('M164 104l66 24m-66-15l66 25m-66-15l66 25m-66-15l66 25', wood, 1.4) : stroke('M149 141v51m11-51v51', shadow, 4, '5 7')) +
      stroke(`M47 78h${shield ? 73 : 291}m-85 18h${shield ? 55 : 143}`, teal, 3, '9 6') +
      (flame ? solid('M260 170q-18-25 9-43l9-16 3 22 20-39q-1 33 17 47q18 19-12 34Z', rust) +
        solid('M278 168q-6-15 9-26l11-14q-2 20 7 23q6 10-4 18Z', brass) :
        (level > 20 ? oval(286, 167, 30, 9, rust) : oval(286, 167, 33, 10, shadow))) +
      tap(3, badge(235, 251, 118, flame ? 'GÖZETİM' : level > 20 ? 'HÂLÂ SICAK' : 'SOĞUK ÖRNEK', level > 20 ? rust : ink)) + heatGauge(level) +
      txt(43, 299, 'Temsilî sıcaklık eğrisi · ortam 20 °C', 16, ink),
    reading: `${tr(level)} °C · ${flame ? 'alev gözetiliyor' : level > 20 ? 'alev söndü, yüzey henüz soğumadı' : 'örnekte ortam seviyesi'} · değerler temsilî`,
  }
})

const ember = lesson([
  { title: 'Kararmış toza bak', text: 'A örneğinde odun tozu kararmış. Kısa süre görünen duman tek başına köz olduğunu göstermez.' },
  { title: 'Hareket durduktan sonrasını izle', text: 'B örneğinde yükselen bir alev dili var. C örneğinde ise sabit noktada küçük bir parlak bölge kalır.' },
  { title: 'Aynı noktayı yeniden incele', text: 'Durdurma anından iki saniye sonra C örneğinin aynı yeri hâlâ parlıyor. Gözlemde yer ve süre birlikte kaydedilir.' },
  { title: 'Son görülen anı kaydet', text: 'Bu temsilde parlaklık azalır. Kayıt, yükselen alevi, duran köz izini ve tek başına görülen dumanı ayırır.' },
], (step, time) => {
  const ticks = tr(Math.max(0, (time - 1) * 2))
  const cursor = time >= 1 ? mix(127, 277, (time - 1) / 2) : 127
  const observations = [
    ['Kızıllık yok', '', ''],
    ['', 'Yukarı yükselir', 'Aynı yerde kalır'],
    ['', '', `Aynı nokta · ${ticks} sn`],
    ['', '', 'Parıltı azalır'],
  ][step]
  const bowls = [108, 317, 526].map((x, index) => {
    const focused = Boolean(observations[index])
    const rim = focused ? (index === 2 ? rust : teal) : ink
    let detail = ''
    if (index === 0) detail = stroke('M-10 -24q-23-15-5-32t-10-28M2-28q15-10 4-24', '#8a8e7b', 4, '8 6')
    if (index === 1) detail = solid('M-25-12q-15-17 4-36l13-17-2 21 26-36q-1 32 16 51 13 16-12 20Z', rust) +
      solid('M-10-14q1-13 20-29-2 16 7 22 3 6-6 9Z', brass)
    if (index === 2) detail = oval(0, -13, 24, 9, rust) + oval(0, -15, mix(14, 6, (time - 1) / 2), 4, brass) +
      stroke('M-28-19h8m41 0h8m-31-13v5', rust, 2, '3 3')
    return tap(index, group(x, 140, oval(0, 14, 65, 18, shadow) + oval(0, 4, 61, 21, focused ? brass : '#a69a77', rim) +
      oval(0, -7, 47, 14, ink) + detail +
      (focused ? badge(-78, -123, 156, observations[index], rim) : '') +
      badge(-77, 35, 154, ['A · DUMAN', 'B · ALEV', 'C · KÖZ'][index], rim)))
  }).join('')
  return {
    svg: bowls + txt(42, 225, 'HAREKET DURDUKTAN SONRA', 17, ink) + stroke('M127 253H464', ink, 3) +
      stroke(`M127 253H${cursor}`, rust, 5) + oval(cursor, 253, 6, 6, paper, rust) +
      [0, 2, 4].map((value, i) => txt(127 + i * 75, 282, `${value} sn`, 16, ink, true)).join('') +
      txt(464, 282, 'Temsilî iz', 16, teal, true),
    reading: `${ticks} sn · A: duman ve kararmış toz · B: yükselen alev · C: aynı noktada ${step === 3 ? 'zayıflayan' : 'süren'} parlaklık`,
  }
})

function recordTable(x: number, y: number, values: [number, number, number, number], physical: number) {
  const headers = ['İLK MİKTAR', 'GİRİŞ', 'ÇIKIŞ', 'KALAN']
  return group(x, y, box(0, 0, 520, 89, paper, ink, 6) +
    headers.map((label, index) => {
      const center = 65 + index * 130
      return (index ? stroke(`M${index * 130} 5v51`, shadow, 1.5) : '') +
        txt(center, 24, label, 15, ink, true) + txt(center, 49, `${tr(values[index])} L`, 21, index === 3 ? teal : ink, true, 750)
    }).join('') + stroke('M16 59H504', shadow, 1.4) +
    txt(260, 78, `Fiziksel sayım: ${tr(physical)} L · fark ${tr(physical - values[3])} L`, 17, physical === values[3] ? teal : rust, true))
}

const stock = lesson([
  { title: 'İlk miktarı kaydet', text: 'Ölçekli kapta başlangıçta 12 L var. Aynı birimi defterin bütün sütunlarında kullan.' },
  { title: 'Girişi ekle', text: 'Ayrı kaptaki 4 L depoya eriştiğinde defterin girişini yaz. Başlangıç ile giriş birlikte 16 L eder.' },
  { title: 'Kullanımı düş', text: 'Kullanılan 6 L çıkış sütununa girdi. Hesaplanan kalan 10 L. Kap ve defter birlikte değişir.' },
  { title: 'Fiziksel sayımı karşılaştır', text: 'İlk okumada 9 L yazıldı. Defter hesabı 10 L kaldığı için ölçeği ve satırları yeniden kontrol et.' },
  { title: 'Yeniden say ve devret', text: 'Yeniden okumada 10 L bulundu. Başlangıç, giriş, kullanım ve güncel sayım ikinci kişiye aktarılır.' },
], (step, time) => {
  const intake = mix(0, 4, time)
  const output = mix(0, 6, time - 1)
  const total = n(12 + intake - output)
  const physical = step === 3 ? 9 : total
  return {
    svg: plate(58, 170, 497, 24) + tap(1, jug(138, 28, 4 - intake, 16, 'GİRİŞ KABI', water, true, 72)) +
      tap(3, jug(288, 21, total, 16, 'STOK KABI', teal, true, 87)) + tap(2, jug(444, 28, output, 16, 'KULLANIM', water, true, 74)) +
      stroke('M229 88h39m-9-7l11 7-11 7M406 89h25m-9-7l11 7-11 7', teal, 3) +
      (step === 3 ? oval(330, 120, 24, 13, 'none', rust) : '') + recordTable(60, 216, [12, intake, output, total], physical),
    reading: `12 L + ${tr(intake)} L − ${tr(output)} L = ${tr(total)} L · sayım ${tr(physical)} L · fark ${tr(physical - total)} L`,
  }
})

function sprout(x: number, y: number, height: number, tone = moss) {
  return group(x, y, stroke(`M0 2q4-6 1-${height}`, tone, 2.8) +
    solid(`M1 -${height - 2}q-9-1-10-10 8 2 10 10Z`, grass, tone) +
    solid(`M1 -${height - 2}q10-2 12-10-10 1-12 10Z`, grass, tone))
}

function plot(x: number, cover: boolean, moisture: number, batch: string, day: number, sampleWater: string) {
  const y = 153
  const surface = solid('M0 0H196l48 30H48Z', '#92714f') + solid('M48 30h196v30H48Z', wood) +
    solid('M0 0l48 30v30L0 30Z', '#795339') + stroke('M50 42h191m-191 10h191', shadow, 2) +
    stroke('M28 11h186m-173 10h189', '#c19462', 1.8)
  const plants = Array.from({ length: 8 }, (_, index) => sprout(43 + index % 4 * 42 + Math.floor(index / 4) * 16,
    12 + Math.floor(index / 4) * 11, 8 + day * 2, index % 2 ? moss : teal)).join('')
  const fabric = solid('M4 1q10-61 32-78l178 2q-22 15-35 75Z', '#f1e6c1', wood) +
    stroke('M4 1q10-61 32-78m28 75q10-60 33-76m26 77q10-60 32-75m24 75q13-55 35-74', wood, 1.8) +
    stroke('M23-47h179m-188 22h181', shadow, 1.4)
  return group(x, y, surface + plants + (cover ? tap(2, fabric) : '') +
    box(48, 62, 196, 28, paper, ink, 4) + txt(146, 82, `${batch} · su ${sampleWater}`, 15, ink, true) +
    box(48, 100, 196, 14, cream, ink, 4) + box(49, 101, 194 * moisture / 100, 12, teal, 'none', 3) +
    txt(50, 135, `Nem ${moisture}% · ${day}. gün`, 17, teal))
}

const trial = lesson([
  { title: 'İki eş alanı başlat', text: 'Aynı tohum partisi ve aynı su hacmiyle iki küçük parsel oluştur. Nem sayıları bu ders için seçilmiş örnek ölçümlerdir.' },
  { title: 'Yalnız birinin örtüsünü değiştir', text: 'B parselinde örtüyü kapat. Tohum ve sulama eşit kaldığında örtü tek değişken olur.' },
  { title: 'Aynı günde oku', text: 'İki parseli üçüncü günde birlikte durdur. Örnek ölçümlerde A yüzde 31, B yüzde 38 nem gösterir.' },
  { title: 'İkinci koşul değişince ayır', text: 'B parseline ayrıca farklı miktarda su verirsen iki değişken birden değişir. Nem farkını yalnız örtüye bağlayamazsın.' },
], (step, time) => {
  const day = step === 0 ? 1 : Math.round(mix(1, 3, time - 1))
  const a = Math.round(mix(43, 31, (day - 1) / 2))
  const b = step === 3 ? 44 : Math.round(mix(43, 38, (day - 1) / 2))
  return {
    svg: badge(83, 28, 105, 'PARSEL A') + badge(384, 28, 105, 'PARSEL B') + plot(40, false, a, 'Parti 1', day, '2 L') +
      tap(1, plot(343, step >= 1, b, 'Parti 1', day, step === 3 ? '3 L' : '2 L')) +
      (step === 3 ? badge(190, 287, 260, 'ÖRTÜ VE SU BİRLİKTE DEĞİŞTİ', rust) : badge(199, 287, 243, 'AYNI TOHUM · AYNI GÜN', teal)),
    reading: `${day}. gün · A %${a} · B %${b} · ${step === 0 ? 'başlangıç eşit' : step === 3 ? 'örtü ve su farklı' : 'yalnız örtü farklı'} · örnek ölçümler`,
  }
})

const germination = lesson([
  { title: 'Boş tepsiyi gör', text: 'Hiç tohum ekilmediyse oran tanımsızdır. Yüzde hesabının paydasında ekilen tohum sayısı yer alır.' },
  { title: 'Yirmi tohumu yerleştir', text: 'Her hücre bir tohumu taşır. Aynı konumlarda çıkış gözlenecek.' },
  { title: 'Çıkan fideleri işaretle', text: 'İlk sayımda sekiz hücrede fide gözlenir. Çıkış sayısı çimlenen hücrelerin toplamıdır.' },
  { title: 'On dört fideyi say', text: 'Yirmi tohumdan on dört fide çıktı. 14 ÷ 20 × 100 hesabı yüzde 70 verir.' },
  { title: 'Bir işareti geri al', text: 'Son işaret kaldırıldı. Aynı 20 tohum sayısı korunurken 13/20, yüzde 65 olur. Önceki evreye dönebilirsin.' },
], (step, time) => {
  const seeds = time < 1 ? Math.floor(time * 20) : 20
  const shoots = time < 1 ? 0 : time < 2 ? Math.floor((time - 1) * 8) : time < 3 ? 8 + Math.floor((time - 2) * 6) : step === 4 ? 13 : 14
  const percent = seeds ? tr(shoots * 100 / seeds) : '—'
  const tray = solid('M29 71H452l47 49v140H73L29 211Z', '#b79a6a') +
    solid('M46 80h382l52 48v111H81L46 205Z', '#dcc89a') +
    stroke('M52 88h373l47 46v99H87l-35-34Z', pale, 1.4)
  const wells = Array.from({ length: 20 }, (_, index) => {
    const y = 113 + Math.floor(index / 5) * 32
    const x = 92 + index % 5 * 64 + Math.floor(index / 5) * 11
    return oval(x, y, 15, 8, '#866f4f', ink) + (index < seeds ? oval(x, y, 6, 3, brass) : '') +
      (index < shoots ? sprout(x, y, 9 + index % 3 * 2) : '') +
      (step >= 3 && index === 13 ? tap(4, oval(x, y, 18, 11, 'none', rust)) : '')
  }).join('')
  return {
    svg: txt(33, 48, '20 SABİT TOHUM HÜCRESİ', 19) + tray + wells +
      box(499, 76, 119, 162, paper, ink, 6) + txt(558, 108, 'ÇIKAN / EKİLEN', 13, ink, true) +
      txt(558, 148, `${shoots} / ${seeds}`, 27, ink, true, 750) + stroke('M512 162h94', shadow, 2) +
      txt(558, 202, seeds ? `%${percent}` : percent, 29, teal, true, 750) + badge(334, 272, 162, 'SARI · TOHUM', wood) +
      badge(76, 272, 245, 'YEŞİL SÜRGÜN · ÇIKAN FİDE', moss),
    reading: seeds ? `${shoots} / ${seeds} · çıkış %${percent}` : '0 ekim · çıkış oranı tanımsız',
  }
})

function crate(x: number, y: number, id: string, material: string, open = false) {
  return group(x, y, solid('M0 4l21-17h81l-20 17Z', open ? '#755039' : pale) +
    solid('M82 4l20-17v54L82 57Z', wood) + box(0, 4, 82, 53, material, ink, 2) +
    stroke('M3 20h76m-76 16h76M12 6v49M68 6v49', wood, 2) +
    badge(12, 25, 57, id) + (open ? solid('M0 4l21-17 1-26L1-23Z', brass) +
      [25, 41, 58, 74].map(v => oval(v, -3, 2, 1.6, brass)).join('') : ''))
}

function rack(x: number, y: number) {
  return group(x, y, oval(108, 194, 108, 11, shadow) +
    box(0, 0, 10, 190, wood, ink, 2) + box(195, 0, 10, 190, wood, ink, 2) +
    box(10, 7, 185, 7, pale, ink, 2) + box(10, 96, 185, 7, pale, ink, 2) + box(10, 177, 185, 7, pale, ink, 2) +
    stroke('M14 85l171 78m0-78L14 162', shadow, 2) + [6, 199].map(px => oval(px, 11, 2.3, 2.3, ink) + oval(px, 180, 2.3, 2.3, ink)).join(''))
}

const lot = lesson([
  { title: 'Hasatta parti oluştur', text: 'H-12 tüketim partisiyle H-15 tohumluk partisine ayrı hasat günü ve izlenebilir işaret ver.' },
  { title: 'Ayrı raflara taşı', text: 'H-12 alt, H-15 üst rafta durur. Kutu yer değiştirirken parti işaretini korur.' },
  { title: 'Tohumluk kutusunu aç', text: 'H-15 seçildi. Kutunun arkasındaki kayıt 15 Ağustos hasadına ve sıradaki nem kontrolüne bağlanır.' },
  { title: 'Diğer partiyi karşılaştır', text: 'H-12 açıldığında kendi hasat tarihi ve sonraki kontrol okunur. H-15’in kaydı aynı kimlikte kalır.' },
], (step, time) => {
  const consumptionX = mix(65, 348, time)
  const seedX = mix(188, 348, time)
  const consumptionY = mix(131, 177, time)
  const seedY = mix(132, 96, time)
  return {
    svg: plate(33, 227, 232, 25) + txt(61, 70, 'TEZGÂH', 18) + txt(338, 31, 'DEPO RAFI', 18) + rack(318, 47) +
      stroke('M239 83h57m-11-9l11 9-11 8', teal, 3) + tap(3, crate(consumptionX, consumptionY, 'H-12', '#b9a665', step === 3)) +
      tap(2, crate(seedX, seedY, 'H-15', '#8ea276', step === 2)) +
      box(28, 267, 581, 44, paper, ink, 5) + txt(319, 296,
        step === 3 ? 'H-12 · 12 Ağustos · Sonraki kontrol: kutu ve etiket' : step === 2 ? 'H-15 · 15 Ağustos · Sonraki kontrol: nem' : 'H-12 tüketim · H-15 tohumluk', 17, step >= 2 ? teal : ink, true),
    reading: step === 1 && time < 1 ? 'H-12 ve H-15, aynı etiketlerle depo raflarına taşınıyor.' :
      ['H-12: 12 Ağustos, tüketim · H-15: 15 Ağustos, tohumluk', 'H-12 alt rafta · H-15 üst rafta', 'H-15 açıldı · hasat 15 Ağustos · sonraki kontrol nem', 'H-12 açıldı · hasat 12 Ağustos · sonraki kontrol kutu ve etiket'][step],
  }
})

function scalePan(x: number, amount: number, label: string, color: string, selected: boolean) {
  const height = amount * 1.6
  return group(x, 0, oval(0, 236, 67, 12, shadow) +
    solid('M-58 172h116l-13 38h-90Z', cream) + box(-52, 210, 104, 24, wood, ink, 3) +
    (height > 0 ? solid(`M-43 172v-${height}l55-10 32 10v${height}Z`, color) +
      stroke(`M-43 ${172 - height}H44m-33 0l1-9`, paper, 2) : '') +
    box(-35, 213, 70, 25, selected ? ink : paper, ink, 4) +
    txt(0, 231, `${tr(amount)} kg`, 19, selected ? paper : ink, true, 750) + txt(0, 274, label, 18, ink, true))
}

const harvest = lesson([
  { title: 'Kırk kilogramı tart', text: 'Hasat örneğinde toplam 40 kg var. Bu miktar tohumluk, kayıp ve tüketim kefeleri arasında aktarılacak.' },
  { title: 'Altı kilogramı tohumluğa ayır', text: 'Tohumluk kefesi 6 kg olur. Tohumluk ile kalan payın toplamı 40 kg’da kalır.' },
  { title: 'Dört kilogram kaybı kaydet', text: 'Kayıp kefesine 4 kg geçer. Tohumluk için ayrılan 6 kg aynı kalır.' },
  { title: 'Tüketim payını doğrula', text: 'Kalan 30 kg tüketim kefesinde. Tohumluk, kayıp ve tüketim yine toplam 40 kg eder.' },
], (step, time) => {
  const seed = Math.round(10 * mix(0, 6, time)) / 10
  const loss = Math.round(10 * mix(0, 4, time - 1)) / 10
  const food = n(40 - seed - loss)
  return {
    svg: plate(43, 226, 527, 28) + tap(1, scalePan(122, seed, 'TOHUMLUK', brass, step === 1)) +
      tap(2, scalePan(320, loss, 'KAYIP', '#a48e73', step === 2)) + tap(3, scalePan(516, food, 'TÜKETİM PAYI', grass, step === 3)) +
      badge(183, 40, 276, `${tr(seed)} + ${tr(loss)} + ${tr(food)} = 40 kg`, teal) +
      stroke('M206 151h46m-8-7l8 7-8 7M406 151h44m-8-7l8 7-8 7', teal, 2.5),
    reading: `Tohumluk ${tr(seed)} kg · kayıp ${tr(loss)} kg · tüketim ${tr(food)} kg · toplam 40 kg`,
  }
})

export const fieldGuides: Record<string, GuidedLesson> = {
  'ilk-72-saat/gozlem': observation,
  'ilk-72-saat/su': sourceWater,
  'ilk-72-saat/barinak': camp,
  'ilk-72-saat/ates': heat,
  'ilk-72-saat/surtnme': ember,
  'ilk-72-saat/stok': stock,
  'ilk-72-saat/ilk-gece': night,
  'gida-depo/toprak': trial,
  'gida-depo/cikis-orani': germination,
  'gida-depo/parti': lot,
  'gida-depo/stok-ve-tohum': harvest,
}
