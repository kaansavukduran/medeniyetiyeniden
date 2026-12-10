import type { GuidedLesson } from './types'

type Point = [number, number]
type Step = GuidedLesson['steps'][number]
const step = (title: string, text: string): Step => ({ title, text })
const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const tr = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })
const num = (value: number) => tr.format(value)
const state = (p: number, keyframes: number[][]): number[] => {
  const lower = Math.min(keyframes.length - 1, Math.floor(clamp(p, 0, keyframes.length - 1)))
  const next = keyframes[Math.min(keyframes.length - 1, lower + 1)]
  return keyframes[lower].map((value, i) => lerp(value, next[i], clamp(p - lower)))
}

const experiment: GuidedLesson = {
  steps: [
    step('Eş başlangıç', 'İki kaba eşit miktarda, 40 °C su koy. Kapları aynı yerde tut ve ölçümü aynı anda başlat.'),
    step('Tek değişken', 'İkinci kaba yalıtım sar. Başlangıç sıcaklığı, su miktarı, ortam ve ölçüm zamanı aynı kalır.'),
    step('5 dakika', 'Aynı anda iki ölçüm al. Ortak zaman çizgisinin iki eğriyi kestiği yerleri karşılaştır.'),
    step('10 dakika', 'Sıcaklık farkını aynı andaki iki değerden çıkar. Bu eğitim örneğinde yalıtım soğumayı yavaşlatır.'),
  ],
  reading(position) {
    const elapsed = clamp(position - 1, 0, 2) * 5
    const jacket = clamp(position)
    const bare = (t: number) => 20 + 20 * Math.exp(-Math.log(2) * t / 10)
    const wrap = (t: number) => 20 + 20 * Math.exp(-lerp(Math.log(2), Math.log(4 / 3), jacket) * t / 10)
    const initial = bare(elapsed), insulated = wrap(elapsed)
    return num(elapsed) + '. dakika · Açık kap ' + num(initial) + ' °C, ikinci kap ' + num(insulated) + ' °C. Fark ' + num(insulated - initial) + ' °C. Eğriler eğitim modelidir.'
  },
}

const focus: GuidedLesson = {
  steps: [
    step('Nesne 30 cm’de', 'İki ışını nesnenin ucundan takip et. Ekran kesişimden önce durduğunda ışınlar farklı noktalara düşer.'),
    step('Ekran 30 cm’de', 'Ekranı rayda kesişim noktasına taşı. 15 cm odak uzaklığı olan mercekte 30 cm’deki nesnenin görüntüsü 30 cm’de netleşir.'),
    step('Nesne 60 cm’de', 'Nesneyi uzaklaştır. Ekran eski yerinde kalsa bile ışınların kesiştiği düzlem merceğe yaklaşır.'),
    step('Ekran 20 cm’de', 'Ekranı yeni kesişime al. 60 cm’deki nesne için görüntü 20 cm’de netleşir ve daha küçük olur.'),
  ],
  reading(position) {
    const [object, screen] = state(position, [[30, 21], [30, 30], [60, 30], [60, 20]])
    const focal = 15, image = 1 / (1 / focal - 1 / object)
    const sharp = Math.abs(screen - image) < .004
    return 'Nesne ' + num(object) + ' cm · Ekran ' + num(screen) + ' cm · Net görüntü düzlemi ' + num(image) + ' cm. ' +
      (sharp ? 'İki ışın ekranda birleşiyor.' : 'İki ışın ekranda ayrı noktalara düşüyor.')
  },
}

const lensQuality: GuidedLesson = {
  steps: [
    step('Koşulları sabitle', 'Aynı çizgili hedefi, aydınlatmayı ve ekran konumunu kullan. İki mercek bu örnekte aynı dış biçime sahip.'),
    step('Profili incele', 'Ön ve arka yüzeyi, optik ekseni ve kenarı incele. Bu bakış merceğin biçimini kaydeder.'),
    step('Görüntüyü kaydet', 'Temiz yüzeyli örnekte merkez çizgilerini ve kenar çizgilerini ayrı kaydet.'),
    step('İkinci örnek', 'Dış biçimi aynı olan çizikli örneği yerleştir. Kenardaki saçılmayı ekran kaydına yaz, profil kaydını değiştirme.'),
  ],
  reading(position) {
    const scratch = clamp(position - 2)
    return (position < 1 ? 'Hedef, ışık ve ekran sabit.' : 'Profil kaydı · İki örneğin dış biçimi aynı.') +
      (position >= 2 ? ' Görüntü kaydı · ' + (scratch >= .5 ? 'Kenar çizgilerinde saçılma görülüyor.' : 'Merkez ve kenar çizgileri ayırt ediliyor.') : ' Ekran kaydı için hedefi incele.')
  },
}

const coldChain: GuidedLesson = {
  steps: [
    step('09:00 · İlk ölçüm', 'Örnek ürün ve kayıt noktası belli. İlk sıcaklık 4 °C olarak yazılır.'),
    step('09:30 · İkinci ölçüm', 'Aynı noktada ikinci ölçüm 7 °C. İki değer ve saat birlikte kayda girer.'),
    step('Fark ve geçen süre', '7 °C eksi 4 °C, +3 °C eder. İki ölçüm arasında 30 dakika vardır. Çizgi, yalnız iki ölçümü birbirine bağlar.'),
    step('Kaydı devret', 'Ürünün adı, iki ölçüm saati ve fark ikinci kişiye geçer. Ürüne ait koşulu yetkili rehberle ayrıca kontrol et.'),
  ],
  reading(position) {
    const phase = Math.round(position)
    return phase === 0 ? 'İlk ölçüm · 09:00’da 4 °C. İkinci ölçüme ilerle.' :
      '09:00’da 4 °C, 09:30’da 7 °C. Ölçüm farkı +3 °C, geçen süre 30 dakika.' +
        (phase === 3 ? ' Uygunluk, ürüne özgü koşullarla ayrıca değerlendirilir.' : '')
  },
}

const wafer: GuidedLesson = {
  steps: [
    step('Malzemeyi doğrula', 'P-07 örneğinin hazırlama kaydı açılır. Kayıttaki işaret, sonraki tüm aşamalarda aynı örnek alanına bağlı kalır.'),
    step('Plakayı incele', 'Hazırlanmış plakanın yüzeyi ve kenarı görünür. İşaretli bölgede henüz aktarılmış bir desen bulunmaz.'),
    step('Deseni aktar', 'Maskenin geometrisi, izdüşüm yoluyla işaretli ışığa duyarlı alana aktarılır. Aynı bölge büyütülür.'),
    step('Aynı deseni ölç', 'Ölçüm probu işaretli alana gelir. Aktarılan üç paralel çizgiyi maskeyle karşılaştır.'),
  ],
  reading(position) {
    const phase = Math.round(position)
    const inspect = clamp(position - 2)
    return ['P-07 · Hazırlanan numune işaretli. Saflık kaydı ayrı kontrol edilir.', 'P-07 · Plaka ve yüzey hazır. Örnek alanda desen yok.',
      'P-07 · İşaretli alanda üç desen çizgisi oluşuyor.', inspect === 1 ? 'P-07 · Aynı alanda üç paralel çizgi ölçümde okunuyor.' :
        'P-07 · Ölçüm probu aynı işaretli alana yaklaşıyor.'][phase]
  },
}

const alignment: GuidedLesson = {
  steps: [
    step('İki katmanı ayır', 'Alt katmanın referansları sabit. Üst maskede hem yerinden kayma hem dönme var.'),
    step('İlk işareti hizala', 'Üst maskeyi kaydır. Sol işaret oturunca sağ işarete ve uzak uca bak.'),
    step('Dönmeyi düzelt', 'Üst maskeyi sol işaret çevresinde döndür. Sağ işaret ile uzak bağlantı merkezi de örtüşür.'),
  ],
  reading(position) {
    const [dx, dy, angle] = state(position, [[29, -14, 8], [0, 0, 8], [0, 0, 0]])
    const p1: Point = [118, 116], p2: Point = [496, 159], far: Point = [473, 190]
    const radians = angle * Math.PI / 180
    const placed = ([x, y]: Point): Point => [p1[0] + dx + (x - p1[0]) * Math.cos(radians) - (y - p1[1]) * Math.sin(radians),
      p1[1] + dy + (x - p1[0]) * Math.sin(radians) + (y - p1[1]) * Math.cos(radians)]
    const error = (point: Point) => { const [x, y] = placed(point); return Math.hypot(x - point[0], y - point[1]) / 4 }
    const first = error(p1), second = error(p2), tail = error(far)
    return 'Dönme ' + num(angle) + '° · Sol işaret ' + num(first) + ', sağ işaret ' + num(second) + ', uzak uç ' + num(tail) +
      ' çizim birimi sapıyor.' + (first < .1 && second > .1 ? ' Sol oturuyor. Sağdaki fark dönmeden geliyor.' : second < .1 ? ' İki işaret de örtüşüyor.' : '')
  },
}

const stockSource: GuidedLesson = {
  steps: [
    step('Özetteki sayıyı izle', 'Taslak özet 40 adet diyor. Bu sayı dünkü tarihli stok defterinden geliyor.'),
    step('Güncel satırı aç', 'Bugünkü sayım 26 adet. Dünkü 40 adedi ve tarihini defterde olduğu gibi tut.'),
    step('Özeti kaynağa bağla', 'Yeni özette bugünkü tarihi, 26 adedi ve ilgili kaynak satırını birlikte göster.'),
  ],
  reading(position) {
    const phase = Math.round(position)
    return phase === 0 ? 'Taslak özette 40 adet var. Sayının kaynağı 05 Mayıs tarihli dünkü kayıt.' :
      phase === 1 ? 'Bugünkü örnek kaynak 06 Mayıs · 26 adet. Dünkü satır kendi tarihinde kalır.' : 'Güncel özet · 06 Mayıs, 26 adet. Miktar, tarih ve bağlantı aynı kaynak satırından geliyor.'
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
  reading(position) {
    const started = clamp(position - 2)
    const measurement = 18 * started
    return [
      'Vardiya 2 · Teslim kaydı sürüm 3 ve beklenen 18 mm ölçümünü gösteriyor.',
      'Yedek erişimi eksik · Başlatma beklemede.',
      'Yetkili yedek açıldı. Sürüm 3 teslim kaydıyla eşleşiyor.',
      started === 1 ? 'Yeni ekip örnek sistemi yazılı sırayla başlattı. İlk gösterge 18 mm.' : 'Örnek sistem başlıyor · Gösterge ' + num(measurement) + ' mm.',
      'İlk çıktı doğrulandı · Beklenen 18 mm, ölçülen 18 mm. İkisi de devir kaydında.',
    ][Math.round(position)]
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
