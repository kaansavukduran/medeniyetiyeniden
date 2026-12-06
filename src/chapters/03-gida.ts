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
      story: 'İki küçük yatak işaretli. Ürün kaybolursa bütün mevsim etkilenmeyecek.',
      lesson: 'Tarlayı güneş, su, drenaj ve toprağın önceki kullanımına göre değerlendir. Güvenilir aynı tohum partisinde bir koşulu değiştirirsen farkın nedenini araştırabilirsin.',
      card: card('İki küçük güvenilir yetiştirme yatağı, bilinen tohum, su ve etiket.', [
        'Yatağın önceki kullanımını ve toprağın güvenliğini kontrol et. Şüpheli toprağı gıda üretimine alma.',
        'İki yatağı işaretle. Aynı tohum partisinden eşit sayıda ek ve başlangıç tarihini yaz.',
        'Bir güvenli koşulu değiştir. Örneğin uygun örtü altında ve örtüsüz iki deneme yap.',
        'Aynı tarihlerde filiz sayısı ve sulamayı yaz. Koşulları karşılaştır, küçük denemeden kesin tarla verimi çıkarma.',
      ], 'İkinci kişi neyin değiştiğini ve neyin sabit tutulduğunu kayıttan okuyabiliyor.', 'Her iki yatakta çıkış yoksa tohum yaşı, toprak ve su koşullarını ayrı kontrol et.', 'Kirlenme kuşkusunda toprağı yetkin değerlendirme olmadan gıda üretiminde kullanma.'),
      history: note('İngiltere’de Broadbalk buğday deneyi 1843’te başladı. Ayrı parsellerde gübre uygulamaları ve hasat sonuçları kayda alındı. Kendi denemende iki parsele aynı gün bakarsan gün farkı sonucu karıştırmaz.', 'Rothamsted Research · Broadbalk deney arşivi', 'https://www.era.rothamsted.ac.uk/Broadbalk'),
      sources: [{ label: 'UNESCO · Budj Bim su ürünleri sistemi', url: 'https://whc.unesco.org/en/list/1577/' }],
      example: 'Yan yana iki deneme alanında tohum, su ve gözlem zamanı aynı tutulur. Örtü tek fark olursa iki alandaki değişim karşılaştırılabilir.',
      lab: 'field',
    },
    {
      id: 'cikis-orani', title: 'Çıkış oranını hesapla', theme: 'field',
      story: 'Yirmi tohum ekildi. Saha defterinde on dört işaret var.',
      lesson: 'Çıkış oranı gözlenen filiz sayısı ÷ ekilen tohum sayısı × 100. Tarih, tür ve parti bilgisiyle anlam kazanır.',
      card: card('Etiketli yatak, aynı sayım günü ve saha defteri.', [
        'Ekim gününde toplam tohumu yaz.',
        'Türün koşullarına uygun bir gözlem günü seç ve görülen filizleri aynı yöntemle say.',
        'Filiz sayısını toplam tohum sayısına böl. Yüzde için 100 ile çarp.',
        'Sonucu koşullarıyla kaydet. Bir sonraki partiyi aynı yöntemle değerlendir.',
      ], 'İkinci kişi aynı sayıları kullanarak aynı yüzdeyi elde ediyor.', 'Beklenenden düşükse sayım günü, nem ve partinin güvenilirliğini kontrol et.', 'Küf ve tanımlanamayan bitkileri yemeyi deneme.'),
      history: note('Friedrich Nobbe 1869’da Saksonya’nın Tharandt kentinde tohum inceleme istasyonu kurdu. Tohum kalitesini karşılaştırmak için ortak deneme yöntemleri gelişti. Tarlada saydığın çıkış oranıysa o partinin o ekim koşullarındaki sonucudur.', 'Uluslararası Tohum Test Birliği · Tohum denetiminin tarihi', 'https://www.seedtest.org/en/informations-footer/about-us/history-of-ista.html'),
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
      history: note('Gen bankasında tohum örneğinin geldiği ülke, toplayıcı numarası ve varsa çeşidi örnekle birlikte saklanır. Torba değiştirilse bile yeni etikette aynı kayıt numarası kalırsa tohumun geçmişini bulabilirsin.', 'Bioversity International · Gen bankasında tohum örneklerinin kaydı', 'https://alliancebioversityciat.org/publications-data/manual-seed-handling-genebanks'),
      sources: [food, seeds, { label: 'FDA · Unun güvenli kullanımı', url: 'https://www.fda.gov/food/buy-store-serve-safe-food/handling-flour-safely-what-you-need-know' }],
      example: 'Bir partinin etiketi, hasat günü ve sonraki kontrolü taşır. Tüketime ayrılan parti ile kuru tohumluk fiziksel olarak ayrı tutulur.',
      lab: 'batches',
    },
    {
      id: 'stok-ve-tohum', title: 'Bir sonraki ekimi bugünden ayır', theme: 'supplies',
      story: 'Bu mevsimlik ürün bugünkü yemeği ve gelecek ekimi karşılayacak. Masada üç ayrı etiket hazır.',
      lesson: 'Tüketilecek stokla tohumluk farklı görevlere ayrılır. Kayıp, gelecek ay için güvenli kullanılabilir miktardan düşülür.',
      card: card('Hasat ölçümü, tüketim kaydı ve ayrı tohum kabı.', [
        'Hasat edilen toplamı birimle yaz.',
        'Tohumluk partiyi tanımla ve bölgesel saklama koşullarını izle.',
        'Kayıpları ayır. Kalan güvenli ürünle bir sonraki hasada kadar tüketimi karşılaştır.',
        'Tohumluğun etiketini, sonraki kontrolü ve yedeğin yerini başka birine aktar.',
      ], 'İkinci görevli güvenli gıda stokuyla tohumluğu karıştırmadan bir sonraki kontrolü yapabiliyor.', 'Stok eksikse neyin tüketildiğini, kayıp ve kayıt hatasını ayrı araştır.', 'Güvenli kullanım durumu bilinmeyen ürünü tüketime ayırma.'),
      history: note('ICARDA, Suriye’deki gen bankasını işletmek güçleşince 2015’ten itibaren Svalbard’da ayırdığı tohum örneklerini geri çekti. Bu tohumlardan Lübnan ve Fas’ta yeniden koleksiyon kurdu. Ayırdığın tohumluk gelecek ekimi mümkün kılar.', 'Crop Trust · Svalbard tohum deposu ve geri alınan örnekler', 'https://www.croptrust.org/what-we-do/programs/svalbard-global-seed-vault/'),
      sources: [seeds, food],
      example: '40 kg hasattan 6 kg tohumluk ve 4 kg kayıp ayrılınca 30 kg tüketime kalır. Üç miktarı ayrı sütunlarda tut.',
      lab: 'harvest',
    },
  ],
} satisfies Chapter
