import type { Chapter } from '../content.ts'
import { card, note } from '../lessons.ts'

const seeds = { label: 'FAO · Sebze tohumlarının saklanması', url: 'https://www.fao.org/family-farming/detail/en/c/1708951/' }
const food = { label: 'DSÖ · Güvenli gıdanın beş anahtarı', url: 'https://www.who.int/publications/i/item/9789241594639' }

export default {
  id: 'gida-depo', title: 'Gıda Üretimi ve Depolama',
  description: 'Tarladan depoya gıda üretimini ölç, izlenebilir partiler oluştur ve tohumluğu ayır.',
  pages: [
    {
      id: 'toprak', title: 'İlk tarlayı küçük tut', theme: 'field',
      story: 'Aion iki küçük yatağı işaretledi. Ürün kaybolursa bütün mevsim etkilenmeyecek.',
      lesson: 'Tarlayı güneş, su, drenaj ve toprağın önceki kullanımına göre değerlendir. Güvenilir aynı tohum partisinde bir koşulu değiştirirsen farkın nedenini araştırabilirsin.',
      card: card('İki küçük güvenilir yetiştirme yatağı, bilinen tohum, su ve etiket.', [
        'Yatağın önceki kullanımını ve toprağın güvenliğini kontrol et. Şüpheli toprağı gıda üretimine alma.',
        'İki yatağı işaretle. Aynı tohum partisinden eşit sayıda ek ve başlangıç tarihini yaz.',
        'Bir güvenli koşulu değiştir. Örneğin uygun örtü altında ve örtüsüz iki deneme yap.',
        'Aynı tarihlerde filiz sayısı ve sulamayı yaz. Koşulları karşılaştır, küçük denemeden kesin tarla verimi çıkarma.',
      ], 'İkinci kişi neyin değiştiğini ve neyin sabit tutulduğunu kayıttan okuyabiliyor.', 'Her iki yatakta çıkış yoksa tohum yaşı, toprak ve su koşullarını ayrı kontrol et.', 'Kirlenme kuşkusunda toprağı yetkin değerlendirme olmadan gıda üretiminde kullanma.'),
      history: note('Avustralya’daki Gunditjmara topluluğunun Budj Bim su sistemi, su yollarını düzenleyerek su ürünleri üretimini destekledi. Üretim biçimi coğrafyaya bağlıdır.', 'UNESCO · Budj Bim', 'https://whc.unesco.org/en/list/1577/'),
      example: 'Yan yana iki deneme alanında tohum, su ve gözlem zamanı aynı tutulur. Örtü tek fark olursa iki alandaki değişim karşılaştırılabilir.',
      lab: 'field',
    },
    {
      id: 'cikis-orani', title: 'Çıkış oranını hesapla', theme: 'field',
      story: 'Aion yirmi tohum ekti. Üzerinde on dört işaret bulunan saha defterini açtı.',
      lesson: 'Çıkış oranı gözlenen filiz sayısı ÷ ekilen tohum sayısı × 100. Tarih, tür ve parti bilgisiyle anlam kazanır.',
      card: card('Etiketli yatak, aynı sayım günü ve saha defteri.', [
        'Ekim gününde toplam tohumu yaz.',
        'Türün koşullarına uygun bir gözlem günü seç ve görülen filizleri aynı yöntemle say.',
        'Filiz sayısını toplam tohum sayısına böl. Yüzde için 100 ile çarp.',
        'Sonucu koşullarıyla kaydet. Bir sonraki partiyi aynı yöntemle değerlendir.',
      ], 'İkinci kişi aynı sayıları kullanarak aynı yüzdeyi elde ediyor.', 'Beklenenden düşükse sayım günü, nem ve partinin güvenilirliğini kontrol et.', 'Küf ve tanımlanamayan bitkileri yemeyi deneme.'),
      sources: [seeds],
      example: 'Çıkan 14 fideyi ekilen 20 tohuma bölüp 100 ile çarp. Çıkış oranı %70 olur. Pay ve paydayı ayrı kaydet.',
      lab: 'germination',
    },
    {
      id: 'parti', title: 'Hasadı partilere ayır', theme: 'supplies',
      story: 'Depoda iki torba var. Birinin kurutma tarihi biliniyor, diğerinin etiketi düşmüş.',
      lesson: 'Bir parti aynı işlemi görmüş, kaynağı belli bir grup üründür. Gıda, tohumluk ve şüpheli ürünler ayrı izlenir.',
      card: card('Gıda kullanımına uygun kap, etiket, tartı ve izlenen güvenli saklama rehberi.', [
        'Kaynak, tür, tarih ve kullanım amacını partiye yaz.',
        'Ürünü ilgili gıda rehberine göre işle ve uygun kapta sakla. Tohumları türüne uygun koşulda ayrı depola.',
        'İşlem öncesi ve sonrası kütleyi, saklama koşulunu ve kontrol tarihini kaydet.',
        'Küf, ıslanma veya kayıp etiket varsa partiyi ayır. Belirsiz partiyi iyi ürünle karıştırma.',
      ], 'Depo sorumlusu gıda ve tohumluğu etiketten ayırır ve bir sonraki kontrolü bulur.', 'Farklı torbalardaki kayıtlar uyuşmuyorsa ayrı tutup kaynağı doğrula.', 'Küflenmiş partiyi öğüterek veya pişirerek güvenli sayma. Çiğ un ve hamur tüketme.'),
      sources: [food, seeds, { label: 'FDA · Unun güvenli kullanımı', url: 'https://www.fda.gov/food/buy-store-serve-safe-food/handling-flour-safely-what-you-need-know' }],
      example: 'Bir partinin etiketi, hasat günü ve sonraki kontrolü taşır. Tüketime ayrılan parti ile kuru tohumluk fiziksel olarak ayrı tutulur.',
      lab: 'batches',
    },
    {
      id: 'stok-ve-tohum', title: 'Bir sonraki ekimi bugünden ayır', theme: 'supplies',
      story: 'Bu mevsimlik ürün bugünkü yemeği ve gelecek ekimi karşılayacak. Aion üç ayrı etiket hazırladı.',
      lesson: 'Tüketilecek stokla tohumluk farklı görevlere ayrılır. Kayıp, gelecek ay için güvenli kullanılabilir miktardan düşülür.',
      card: card('Hasat ölçümü, tüketim kaydı ve ayrı tohum kabı.', [
        'Hasat edilen toplamı birimle yaz.',
        'Tohumluk partiyi tanımla ve bölgesel saklama koşullarını izle.',
        'Kayıpları ayır. Kalan güvenli ürünle bir sonraki hasada kadar tüketimi karşılaştır.',
        'Tohumluğun etiketini, sonraki kontrolü ve yedeğin yerini başka birine aktar.',
      ], 'İkinci görevli güvenli gıda stokuyla tohumluğu karıştırmadan bir sonraki kontrolü yapabiliyor.', 'Stok eksikse neyin tüketildiğini, kayıp ve kayıt hatasını ayrı araştır.', 'Güvenli kullanım durumu bilinmeyen ürünü tüketime ayırma.'),
      sources: [seeds, food],
      example: '40 kg hasattan 6 kg tohumluk ve 4 kg kayıp ayrılınca 30 kg tüketime kalır. Üç miktarı ayrı sütunlarda tut.',
      lab: 'harvest',
    },
  ],
} satisfies Chapter
