import type { GuidedLesson } from './types'

const stepAt = (position: number, count: number) => Math.round(Math.max(0, Math.min(count - 1, position)))

const bitSteps = [
  { title: 'Dört basamağın ağırlığı', text: 'Sağdan sola 1, 2, 4 ve 8. Kapalı bir anahtar toplamda 0 taşır.' },
  { title: 'Sekizlik basamağı aç', text: 'En soldaki bit 1 oldu. 1000 dizisi yalnız 8’i taşır.' },
  { title: 'İkilik basamağı ekle', text: 'Sekizlik açık kalırken ikiliği aç. Toplama 2 eklendi.' },
  { title: '1011 dizisini oku', text: 'Birlik de açık. 8 + 0 + 2 + 1 = 11.' },
  { title: 'Yalnız dörtlüğü değiştir', text: 'Dört basamağın yalnız biri değişti. 11 + 4 = 15. Değişim +4.' },
]
const bitStates = [[0, 0, 0, 0], [1, 0, 0, 0], [1, 0, 1, 0], [1, 0, 1, 1], [1, 1, 1, 1]]

function bits(position: number) {
  const index = stepAt(position, bitSteps.length)
  const bits = bitStates[index]
  const contributions = bits.map((bit, i) => bit * 2 ** (3 - i))
  const sum = contributions.reduce((a, b) => a + b, 0)
  return `${bits.join('')} · ${contributions.join(' + ')} = ${sum}${index === 4 ? ' · Değişim +4' : ''}`
}

const logicSteps = [
  { title: 'İki giriş de 0', text: 'A ve B kapalı. Çıkış lambası sönük. Tabloda ilk satırı bul.' },
  { title: 'Yalnız B açık', text: 'B, VE kapısına 1 gönderir. A hâlâ 0 olduğu için çıkış 0 kalır.' },
  { title: 'Yalnız A açık', text: 'Bu kez A 1 gönderir. B 0 kalınca tek sinyal yine yeterli olmaz.' },
  { title: 'A ve B birlikte açık', text: 'İki giriş de 1. Çıkış hattı 1 taşır, lamba yanar ve son satır belirginleşir.' },
]

function logic(position: number) {
  const index = stepAt(position, logicSteps.length)
  const a = index >> 1, b = index & 1, out = a & b
  return `A ${a}, B ${b} · Çıkış ${out} · Doğruluk tablosunda ${a}${b} satırı.`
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
  const index = stepAt(position, memorySteps.length)
  const [a, b, write] = memoryInputs[index]
  const sum = a ^ b, carry = a & b
  const saved = memoryInputs.slice(0, index + 1).reduce((state, [first, second, write]) => write ? first ^ second : state, 0)
  return `A ${a}, B ${b} · Toplam ${sum}, elde ${carry} · Yazma ${write ? 'açık' : 'kapalı'}, bellek ${saved}.`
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
  const index = stepAt(position, programSteps.length)
  const address = Math.max(0, Math.floor((index - 1) / 3))
  const phase = index ? (index - 1) % 3 : -1
  const register = index < 3 ? 0 : index < 6 ? 2 : 5
  return `Adres ${address} · ${phase < 0 ? 'Başla' : ['Al', 'Çöz', 'Yürüt'][phase] + ' · ' + instructions[address]} · Yazmaç ${register}${index === 9 ? ' · Durdu' : ''}.`
}

const archiveSteps = [
  { title: 'Kaynak kaydını bul', text: 'Örnek stok dosyası kaynak cihazda açık. Sürümü V3, son stok değeri 26 adet.' },
  { title: 'Eksik dosyayı gör', text: 'Hedefte bir klasör adı var ama stok dosyası bu klasörde bulunmuyor. Klasör adı tek başına yeterli değil.' },
  { title: 'Arşiv kopyasını aktar', text: 'Ayrı saklanan V3 arşivini kaynak cihazdan doğrulama için ayrılmış hedef klasöre taşı.' },
  { title: 'Hedefteki dosyayı bul', text: 'Stok dosyası hedefte listeleniyor. İçeriğin okunabildiğini görmek için dosyayı aç.' },
  { title: 'Dosyayı hedefte aç', text: 'Hedef cihazdaki stok dosyasını doğrudan aç. Son satırda 26 adet ve V3 okunuyor.' },
  { title: 'Sürümü ve içeriği eşleştir', text: 'Kaynak ve hedef aynı örneği gösteriyor. Hem sürüm V3 hem son kayıt 26 adet. Geri yükleme denemesi doğrulandı.' },
]

function archive(position: number) {
  return ['Kaynak stok.csv · V3 · 26 adet.', 'Hedefte stok.csv eksik. Geri yükleme doğrulanmadı.',
    'V3 arşivi ayrı test klasörüne taşınıyor.', 'Hedefte stok.csv bulundu, içerik henüz açılmadı.',
    'Hedef dosya açıldı · V3 · 26 adet.', 'Geri yükleme doğrulandı · Kaynak ve hedef V3 · 26 adet.'][stepAt(position, archiveSteps.length)]
}

export const digitalGuides: Record<string, GuidedLesson> = {
  'dijital-sistemler/bit': { steps: bitSteps, reading: bits },
  'dijital-sistemler/mantik': { steps: logicSteps, reading: logic },
  'dijital-sistemler/toplayici-bellek': { steps: memorySteps, reading: memory },
  'dijital-sistemler/program': { steps: programSteps, reading: program },
  'dijital-sistemler/arsiv': { steps: archiveSteps, reading: archive },
}
