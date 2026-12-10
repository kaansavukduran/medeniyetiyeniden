import type { GuidedLesson } from './types'

const n = (value: number) => Number(value.toFixed(2))
const number = (value: number) => n(value).toLocaleString('tr-TR', { maximumFractionDigits: 2 })
const signed = (value: number) => n(value) < 0 ? '−' + number(Math.abs(value)) : n(value) > 0 ? '+' + number(value) : '0'

function progress(values: number[], position: number) {
  const index = Math.min(values.length - 1, Math.max(0, Number.isFinite(position) ? position : 0))
  const previous = Math.floor(index)
  return values[previous] + (values[Math.min(previous + 1, values.length - 1)] - values[previous]) * (index - previous)
}

const phase = (position: number, last: number) => Math.max(0, Math.min(last, Math.round(position)))

export function alignmentHeights(position: number): [number, number] {
  return [22, progress([15, 15, 16, 22, 23, 22], position)]
}

const straightedge: GuidedLesson = {
  steps: [
    { title: 'İlk izi bırak', text: 'Çıtayı iki sabit uca dayayıp çiz. Tek iz, orta sapmanın ne kadar olduğunu göstermez.' },
    { title: 'Çıtayı ters çevir', text: 'Çıta öbür yüzüne çevrilirken iki uç aynı pimlerde kalır.' },
    { title: 'İki izi karşılaştır', text: 'Ortadaki 6 mm açıklık, iki yöndeki ayrı ayrı 3 mm sapmadan oluşur.' },
    { title: 'Düz çıtayı karşılaştır', text: 'Düz örneği de aynı iki uçtan çevir. İki iz bütün boy boyunca çakışır.' },
  ],
  reading(position) {
    const bend = progress([3, 3, 3, 0], position)
    const reveal = progress([0, 0, 1, 1], position)
    const trade = bend ? 'Orta sapma ' + number(bend) + ' mm' : 'Düz yüzey · izler çakıştı'
    return reveal > .98 ? 'İki iz arası ' + number(2 * bend) + ' mm. ' + trade + '.' : 'İki uç pimi sabit. Çıtayı çevirerek ikinci izi karşılaştır.'
  },
}

const ruleLesson: GuidedLesson = {
  steps: [
    { title: 'İki ucu da gör', text: 'Sabit ana cetvelin altında kopya var. Kopyanın sıfırı 5 mm ileride, aralıkları 11 mm.' },
    { title: 'Sıfırı çakıştır', text: 'Kopyayı geri kaydır ve iki başlangıç işaretini aynı düşey doğruda buluştur.' },
    { title: 'Son çizgiyi karşılaştır', text: 'Başlangıç doğru olsa da kopyanın beşinci çizgisi 55 mm’ye gelir. Ana cetvel 50 mm’de kalır.' },
    { title: 'Aralığı düzelt', text: 'Beş eşit aralığın her birini 10 mm’ye getir. Başlangıç ve bitiş çizgileri birlikte çakışır.' },
  ],
  reading(position) {
    const offset = progress([5, 0, 0, 0], position)
    const spacing = progress([11, 11, 11, 10], position)
    const end = offset + 5 * spacing
    return 'Sıfır kayması ' + signed(offset) + ' mm. Kopyanın beşinci çizgisi ' + number(end) + ' mm, referans 50 mm.'
  },
}

const area: GuidedLesson = {
  steps: [
    { title: 'İki kenarı karşılaştır', text: 'Gönye, iki kenarın birbiriyle dik olup olmadığını kontrol eden sabit açılı bir araçtır.' },
    { title: 'Dik köşeyi kur', text: 'Gönye iç köşeye tam oturunca iki kenar arasındaki açı 90° olur.' },
    { title: 'İlk sırayı doldur', text: 'Uzunluk 4 m. Birim kareler bir sırada dört genişlik birimi kaplar.' },
    { title: 'Üç sırayı say', text: 'Genişlik boyunca üç sıra var. 4 × 3 = 12 kare, yani 12 m² eder.' },
  ],
  reading(position) {
    const angle = progress([67, 90, 90, 90], position)
    const count = Math.round(progress([0, 0, 4, 12], position))
    return count === 12 ? '90° köşe. 4 m × 3 m = 12 m².' : 'İç köşe ' + number(angle) + '°. 12 birim karenin ' + count + ' tanesi yerleşti.'
  },
}

const fit: GuidedLesson = {
  steps: [
    { title: 'Mastarı kur', text: 'Aynı 22 mm’lik yuvada iki örneği sırayla karşılaştır.' },
    { title: 'İlk parçayı yerleştir', text: '22 mm’lik birinci örnek mastarın iki kenarı arasına oturur.' },
    { title: 'İkinci köşeye bak', text: 'İkinci örnek 24 mm. Fazla 2 mm, girişteki köşesinin mastara dayanmasına neden olur.' },
    { title: 'Aynı yuvada yeniden sına', text: '21 mm’lik düzeltilmiş örnek geçer. 22 mm’lik yuvada 1 mm açıklık kalır.' },
  ],
  reading(position) {
    const first = phase(position, 3) < 2
    const width = first ? 22 : progress([24, 24, 24, 21], position)
    const approach = progress([88, 226, 124, 227], position)
    const move = width > 22 ? Math.min(124, approach) : approach
    const inSlot = width <= 22 && move > 210
    const excess = width - 22
    const status = inSlot ? excess ? number(-excess) + ' mm boşluk' : 'Tam geçme' : excess > .1 && !first ? 'Girişte durdu' : 'Yaklaşıyor'
    return (first ? 'Birinci' : 'İkinci') + ' parça ' + number(width) + ' mm. ' + status + '.'
  },
}

const lever: GuidedLesson = {
  steps: [
    { title: 'Yükün kolunu bul', text: '6 N yükün düşey doğrusu destekten 2 cm uzakta. Bu tarafın momenti 12 N·cm.' },
    { title: 'Aynı uzaklıkta dene', text: '3 N kuvveti karşı tarafta 2 cm uzağa uygula. 6 N·cm, yükün momentinden küçük.' },
    { title: 'Kuvvet kolunu uzat', text: '3 N aynı kaldı. Kuvvet kolu 4 cm olunca iki tarafta da 12 N·cm var ve kol yatay.' },
    { title: 'Dengeyi geç', text: 'Kuvvet kolunu 5 cm’ye uzatırsan 15 N·cm olur. Bu kez kuvvet tarafı aşağı iner.' },
  ],
  reading(position) {
    const loadMoment = 6 * 2
    const forceMoment = progress([0, 3, 3, 3], position) * progress([2, 2, 4, 5], position)
    const balanceMoment = n(loadMoment - forceMoment)
    const status = balanceMoment === 0 ? 'Yatay' : balanceMoment > 0 ? 'Yük aşağı' : 'Kuvvet aşağı'
    return 'Yük ' + loadMoment + ' N·cm, karşı kuvvet ' + number(forceMoment) + ' N·cm. ' + status + '.'
  },
}

const alignment: GuidedLesson = {
  steps: [
    { title: 'İki merkezi bul', text: 'Birinci yatak 22 mm, ikinci yatak 15 mm. Referans çizgisi birinci merkezden yatay ilerler.' },
    { title: 'Sağ yatağı yakından oku', text: 'Sağ yatak 7 mm alçakta. Gösterge sağ eksi sol farkını −7 mm olarak gösterir.' },
    { title: 'İkinci yatağı 1 mm kaldır', text: 'İkinci merkez 16 mm’ye yükseldi. İlk 15 mm izi yerinde kaldı, gösterge −6 mm oldu.' },
    { title: 'Yatakları hizala', text: 'İki yatak 22 mm. Merkezler aynı doğruya gelir ve gösterge 0 mm okur.' },
    { title: 'Hizayı 1 mm geç', text: 'İkinci yatak 23 mm olunca fark +1 mm olur. İbre işaret değiştirir, mil sağa doğru yükselir.' },
    { title: 'Kesiti hizalı konumda aç', text: '22 mm ayarına dön. Kapakla bilezikleri ayırarak milin ve yatağın hangi yüzlerde birleştiğini gör.' },
  ],
  reading(position) {
    const [fixed, level] = alignmentHeights(position)
    const difference = level - fixed
    const note = difference ? 'Sağdaki merkez ' + number(Math.abs(difference)) + ' mm ' + (difference < 0 ? 'aşağıda' : 'yukarıda') + '.' : 'İki merkez aynı yükseklikte.'
    return 'Sol ' + number(fixed) + ' mm, sağ ' + number(level) + ' mm. Sağ eksi sol ' + signed(difference) + ' mm. ' + note
  },
}

const gears: GuidedLesson = {
  steps: [
    { title: 'İki dişi işaretle', text: '12 giriş dişi ile 24 çıkış dişi aynı adımla kavraşır. Başlangıç konumu iki çarkta işaretli.' },
    { title: 'Bir giriş turu çevir', text: 'Giriş bir tam tur dönerken çıkış ters yönde yarım tur döner.' },
    { title: 'Bir çıkış turunu say', text: 'İki giriş turuna karşı çıkışta bir ters tur var. Başlangıç işareti yeniden aynı yere gelir.' },
    { title: 'İki tur daha izle', text: 'Dört giriş turu iki ters çıkış turuna karşılık gelir.' },
    { title: 'Altı turu karşılaştır', text: 'Altı giriş turu, 12 ÷ 24 oranıyla üç ters çıkış turu eder.' },
  ],
  reading(position) {
    const turns = progress([0, 1, 2, 4, 6], position)
    const output = -turns * 12 / 24
    return '12 dişli giriş ' + number(turns) + ' tur. 24 dişli çıkış ters yönde ' + number(Math.abs(output)) + ' tur.'
  },
}

const maintenance: GuidedLesson = {
  steps: [
    { title: 'İlk ölçümü başlat', text: 'Kapağı, yağ durumunu ve yatak konumunu not et. Örnek başlangıçta 10 saniyede 4 tur sayılıyor.' },
    { title: 'İlk izi sabitle', text: 'Aynı zaman çizgisinde başlangıç ölçümü saklanır. İkinci deneme bu iz ile birlikte görülecek.' },
    { title: 'Yalnız yatak ayarını değiştir', text: 'Sağ yatağın altına ayar altlığı ekle. Kapağı ve yağ durumunu önceki gibi bırak.' },
    { title: 'Aynı sürede yeniden ölç', text: 'İkinci deneme de 10 saniye sürer. Bu örnekte 5 tur olur, aynı sürede bir tur fark oluşur.' },
  ],
  reading(position) {
    const beforeTime = progress([0, 10, 10, 10], position)
    const afterTime = progress([0, 0, 0, 10], position)
    const before = beforeTime * .4
    const after = afterTime * .5
    const afterReading = afterTime ? ' Sonraki ölçüm ' + number(after) + ' tur / ' + number(afterTime) + ' s.' : ''
    return 'Başlangıç ' + number(before) + ' tur / ' + number(beforeTime) + ' s.' + afterReading +
      (afterTime === 10 ? ' Yalnız yatak ayarı değişti. Fark +1 tur.' : '')
  },
}

export const mechanicalGuides: Record<string, GuidedLesson> = {
  'ortak-olcu/malzeme': straightedge,
  'ortak-olcu/cetvel': ruleLesson,
  'ortak-olcu/gonye': area,
  'ortak-olcu/mastarla-kopyala': fit,
  'cark-makine/kaldirac': lever,
  'cark-makine/mil-yatak': alignment,
  'cark-makine/disli-orani': gears,
  'cark-makine/bakim': maintenance,
}
