import type { Chapter } from '../content.ts'
import { calculate, card, choose, model, note, order } from '../lessons.ts'

const optics = { label: 'OpenStax · Mercekle görüntü oluşumu', url: 'https://openstax.org/books/college-physics-2e/pages/25-6-image-formation-by-lenses' }
const health = { label: 'DSÖ · Acil durum çevre sağlığı', url: 'https://www.who.int/teams/environment-climate-change-and-health/water-sanitation-and-health/environmental-health-in-emergencies/technical-notes-on-wash-in-emergencies' }

export default {
  id: 'bilim-optik', title: 'Bilim, Optik, Sağlık ve Endüstri',
  description: 'Tek değişkenle deney kur. Işığı odakla, ölç ve hizmetin güvenilir bakımını planla.',
  pages: [
    {
      id: 'deney', title: 'Tek değişkenle bir fikri sına', theme: 'optics',
      story: 'İki kap farklı hızda soğudu. Birinde hem kapak hem yalıtım değişmiş.',
      lesson: 'Bir hipotez sınanabilir bir açıklamadır. Tek değişkeni değiştir, başlangıç ve ölçüm koşullarını kaydet, deneyi tekrar et.',
      card: card('İki eşit kap, oda sıcaklığına yakın su, zamanlayıcı ve güvenli termometre.', [
        'Başlangıç sıcaklığı, su miktarı ve aynı ölçüm zamanlarını belirle.',
        'Kaplardan birine çıkarılabilir bir yalıtım katmanı koy. Diğer koşulları eşitle.',
        'Her iki kabı aynı aralıkta ölç. Gözlem ve açıklamayı ayrı kaydet.',
        'Düzeni yeniden kur ve sonucu tekrarla. Sistematik fark varsa aletin referansını kontrol et.',
      ], 'İkinci kişi kayıttan tek değişkeni söyleyip aynı ölçümü tekrarlayabiliyor.', 'Kapların başlangıç sıcaklığı farklıysa deney baştan karşılaştırılabilir olmayabilir.', 'Kaynar veya tehlikeli madde kullanma. Ölçüm aracının güvenli aralığına uy.'),
      sources: [{ label: 'NIST · Ölçüm izlenebilirliği', url: 'https://www.nist.gov/metrology/metrological-traceability' }],
      challenge: choose('Yalıtımın etkisini araştırırken hangisi doğru?', 1, [
        ['Kap ve su miktarını da değiştir.', 'Yalıtımın etkisini tek başına okuyamazsın.'],
        ['Kap ve suyu aynı tut, birine yalıtım ekle.', 'Tek değişiklik yalıtım olduğu için anlamlı karşılaştırma oluşur.'],
        ['Sadece son sıcaklığı yaz ve başlangıcı tahmin et.', 'Güvenilir karşılaştırma için başlangıcı da ölç.'],
      ]),
    },
    {
      id: 'odak', title: 'Mercekle görüntüyü ekrana düşür', theme: 'optics', guide: 'omer',
      story: 'Baykuş Ömer bir kartı yaklaştırıp uzaklaştırdı. Karşı duvardaki görüntü bir yerde keskinleşti.',
      lesson: 'Dışbükey mercek, yeterince uzaktaki aydınlık nesnenin ters gerçek görüntüsünü bir ekrana düşürebilir. Uzak nesnede en keskin görüntünün ekrana uzaklığı, merceğin odak uzaklığına yaklaşır.',
      card: card('Hazır dışbükey eğitim merceği, sabit tutucu, beyaz kâğıt, cetvel ve oda içindeki aydınlatılmış hedef.', [
        'Aydınlık bir oda hedefi seç. Hedef, mercek ve kâğıdı yaklaşık aynı düz çizgide tut.',
        'Merceği sabitle. Kâğıdı ileri geri kaydır ve kenarların en net olduğu yeri bul.',
        'Mercek ile kâğıt arasındaki mesafeyi kaydet. Ölçümü iki kez tekrarla.',
        'Başka bir hazır mercekle dene. Görüntü konumu ve netliği farkını ayrı kaydet.',
      ], 'Kâğıt üzerinde tekrar bulunabilen net bir görüntü var. Mercek ile ekran mesafesi birimiyle kaydedilmiş.', 'Hiç görüntü çıkmıyorsa dışbükey merceği, ışığın yönünü ve hedefin yeterince uzakta olup olmadığını kontrol et.', 'Güneş’e mercek, teleskop veya deney düzeneğiyle bakma. Işığı eline veya yanıcı yüzeye odaklama.'),
      history: note('1608’de Hollandalı usta Hans Lipperhey erken bir teleskop geliştirdi. Sonraki Galile tipi teleskoplarda dışbükey objektif ve içbükey göz merceği birlikte çalışıyordu.', 'Museo Galileo · Teleskop', 'https://catalogue.museogalileo.it/multimedia/TelescopeBis.html'),
      sources: [optics, { label: 'NASA · Güneş gözlem güvenliği', url: 'https://science.nasa.gov/eclipses/safety/' }],
      diagrams: [{ image: 'levha-2.png', caption: 'Prizma ışığı saptırır, mercek odaklar, optik lif ışığı kılavuzlar.' }],
      challenge: model('focus', 'Mercek sabit. Nesne merceğe 30 cm uzakta ve odak uzaklığı 15 cm. Ekranı ışınların kesiştiği yere getir.', [
        { label: 'Mercekten ekrana', unit: 'cm', min: 12, max: 54, value: 45, target: 30 },
      ], 'Ekran 30 cm’de görüntü düzlemine geldi. Bu öğretim örneğinde nesne ve görüntü mercekten eşit uzaklıkta.', 'Sağdaki ekranı ışınların kesiştiği noktaya kaydır. Nesne odak uzaklığının iki katındaysa görüntü de iki kat uzakta olur.'),
    },
    {
      id: 'mercek-uretimi', title: 'Biçim ile optik kaliteyi ayır', theme: 'optics', guide: 'omer',
      story: 'Baykuş Ömer iki mercek örneğinde aynı görüntünün kenarlarda farklı göründüğünü fark etti.',
      lesson: 'Mercek üretiminde malzeme, iki yüzeyin biçimi, merkezleme, parlatma ve ölçüm ayrı aşamalardır. Bir görüntü çıkması, yüzeyin bütün alanlarda aynı kalitede olduğu anlamına gelmez.',
      card: card('İki hazır eğitim merceği, çizgili hedef ve beyaz ekran. Basit model için şeffaf bir plaka, bir damla su ve kâğıt kesit.', [
        'Şeffaf plakanın üstüne küçük bir su damlası koy ve altına çizgili kâğıt getir. Kavisli damlanın görüntüyü nasıl değiştirdiğini gözle.',
        'Kesitte ön yüzeyi, arka yüzeyi ve ortak optik ekseni göster.',
        'Üretim akışında malzeme seçimi, biçimlendirme, yüzey bitirme ve ölçümü sırala.',
        'Hazır örnekleri aynı hedefte ölç. Merkezde ve kenarda netliği ayrı kaydet.',
        'İkinci kişi aynı düzeneği kurup benzer görüntü farkını açıklasın.',
      ], 'Okur yüzey biçimi ve görüntü kontrolünü ayrı açıklayabiliyor. İki örnekte netlik karşılaştırması yeniden yapılabiliyor.', 'Örnekler farklı mesafelerde ölçülmüşse her mercek için en iyi odağı bulup yeniden karşılaştır.', 'Evde cam taşlama yapma. Profesyonel işlem toz kontrolü, eğitim ve koruyucu donanım ister.'),
      sources: [optics],
      challenge: order('Mercek üretim akışını hangi sırayla düşünürsün?', ['Optik malzemeyi seç.', 'Yüzeylere uygun biçimi ver.', 'Yüzeyleri parlat ve merkezlemeyi kontrol et.', 'Görüntüyü ve optik ölçüleri doğrula.'], 'Yüzeyin biçimi, bitişi ve görüntü testi farklı işlerdir.', 'Önce işlenecek uygun malzeme belirlenir.'),
    },
    {
      id: 'soguk-zincir', title: 'Bir hizmetin koşullarını kaydet', theme: 'supplies',
      story: 'Soğutucunun ışığı yanıyor. Aion ekranda hangi sıcaklığın izlendiğini ve kesintide yapılacak işi arıyor.',
      lesson: 'Yalıtım ısı geçişini yavaşlatır, soğutucu ısıyı başka yere taşır. Sağlık ve gıda gibi hizmetlerde gerçek koşulun ölçülmesi, kaydedilmesi ve gerektiğinde uzman tarafından değerlendirilmesi gerekir.',
      card: card('Öğretim senaryosu, saat, sıcaklık kaydı ve yetkili ürün rehberi.', [
        'Ürün için gerekli koşulu yetkili rehberden bul.',
        'Ölçüm noktasını ve kayıt sıklığını yaz. Kayıt kesintisini fark edecek kişiyi belirle.',
        'Kesinti halinde etkilenmiş ürünü ayır ve yetkili değerlendirme iste.',
        'Bir ikinci kişiyle kayıt devrini sına. Gıda, sağlık malzemesi ve ölçüm ekipmanı ayrı işaretlensin.',
      ], 'Kayıt, koşulun ne zaman değiştiğini ve hangi ürünün değerlendirilmesi gerektiğini gösteriyor.', 'Ölçüm yoksa ürünün güvenli olduğunu görünüşe dayanarak varsayma.', 'Tıbbi ve gıda ürünleri için ürüne özel geçerli saklama talimatlarını kullan.'),
      sources: [health, { label: 'CDC · Afet sonrası gıda güvenliği', url: 'https://www.cdc.gov/food-safety/foods/keep-food-safe-after-emergency.html' }],
      challenge: calculate('Öğretim kaydında sıcaklık 4 °C’den 7 °C’ye çıktı. Fark kaç derecedir?', 3, '°C', '7 − 4 = 3 °C. Ürünün uygunluğu sıcaklık farkıyla tek başına belirlenmez.', 'İkinci ölçümden ilk ölçümü çıkar.'),
    },
  ],
} satisfies Chapter
