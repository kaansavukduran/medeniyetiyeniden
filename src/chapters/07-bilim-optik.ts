import type { Chapter } from '../content.ts'
import { card, note } from '../lessons.ts'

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
      history: note('James Dewar, sıvı gazlarla çalışırken geliştirdiği vakum yalıtımlı kabı 1892’de Londra’daki Royal Institution’da sergiledi. Yalıtım ısı geçişini yavaşlatır. İki kap aynı sıcaklıkta başlarsa bir süre sonra hangisinin sıcaklığını daha iyi koruduğunu ölçebilirsin.', 'Royal Institution · James Dewar’ın vakum kabı', 'https://www.rigb.org/explore-science/explore/collection/james-dewars-vacuum-flask'),
      sources: [{ label: 'NIST · Ölçüm izlenebilirliği', url: 'https://www.nist.gov/metrology/metrological-traceability' }],
      example: 'Yalıtım etkisini görmek için iki aynı kabın birini sar, diğerini açık bırak. Başlangıç sıcaklığı, süre ve ortam aynı kalır. Son iki ölçümü karşılaştır.',
      lab: 'experiment',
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
      example: 'Nesne merceğin 30 cm önünde, odak uzaklığı 15 cm. Görüntü merceğin diğer tarafında 30 cm mesafede oluşur. Ekran bu düzlemdeyken ışınlar aynı noktada toplanır.',
      lab: 'focus',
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
      history: note('Hubble Uzay Teleskobu 1990’da bulanık görüntüler verdi. NASA’nın incelemesinde ana aynanın dış kenara doğru gerekenden daha düz olduğu görüldü. Ayna örneğindeki gibi mercekte de yüzey biçimi ile görüntüde seçilebilen ayrıntıyı ayrı incelemek gerekir.', 'NASA · Hubble’ın ana aynasındaki biçim hatası', 'https://science.nasa.gov/mission/hubble/observatory/design/optics/hubbles-mirror-flaw/'),
      sources: [optics],
      example: 'İlk değerlendirmede yüzey biçimi kaydedilir. Sonra aynı nesne ve ışıkla bir ekrana görüntü düşürülür. Biçim ile görüntü niteliği ayrı ölçülür.',
      lab: 'lensQuality',
    },
    {
      id: 'soguk-zincir', title: 'Bir hizmetin koşullarını kaydet', theme: 'supplies',
      story: 'Soğutucunun ışığı yanıyor. Ekranda hangi sıcaklığın izlendiğini ve kesintide yapılacak işi bul.',
      lesson: 'Yalıtım ısı geçişini yavaşlatır, soğutucu ısıyı başka yere taşır. Sağlık ve gıda gibi hizmetlerde gerçek koşulun ölçülmesi, kaydedilmesi ve gerektiğinde uzman tarafından değerlendirilmesi gerekir.',
      card: card('Öğretim senaryosu, saat, sıcaklık kaydı ve yetkili ürün rehberi.', [
        'Ürün için gerekli koşulu yetkili rehberden bul.',
        'Ölçüm noktasını ve kayıt sıklığını yaz. Kayıt kesintisini fark edecek kişiyi belirle.',
        'Kesinti halinde etkilenmiş ürünü ayır ve yetkili değerlendirme iste.',
        'Bir ikinci kişiyle kayıt devrini sına. Gıda, sağlık malzemesi ve ölçüm ekipmanı ayrı işaretlensin.',
      ], 'Kayıt, koşulun ne zaman değiştiğini ve hangi ürünün değerlendirilmesi gerektiğini gösteriyor.', 'Ölçüm yoksa ürünün güvenli olduğunu görünüşe dayanarak varsayma.', 'Tıbbi ve gıda ürünleri için ürüne özel geçerli saklama talimatlarını kullan.'),
      history: note('Aşı depolarında sıcaklığı zamanıyla birlikte kaydeden cihazlar kullanılır. CDC’nin saklama rehberinde, sınır dışına çıkıldığında sürenin ve sıcaklıkların belgelenmesi istenir. Gerçek bir üründe kararı yetkili ekip ürünün kendi koşullarına göre verir.', 'CDC · Saklama ve taşıma sırasında sıcaklık kaydı', 'https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-5-vaccine-storage-and-handling.html'),
      sources: [health, { label: 'CDC · Afet sonrası gıda güvenliği', url: 'https://www.cdc.gov/food-safety/foods/keep-food-safe-after-emergency.html' }],
      example: 'Örnek kayıt 4 °C’den 7 °C’ye çıkıyor. Değişim +3 °C. Saat, süre ve ürüne ait kayıt farkla birlikte değerlendirilir.',
      lab: 'temperature',
    },
  ],
} satisfies Chapter
