import type { Chapter } from '../content.ts'
import { card, note } from '../lessons.ts'

const silicon = { label: 'Computer History Museum · Silikon yonga tarihi', url: 'https://www.computerhistory.org/siliconengine/timeline/' }
const euv = { label: 'ASML · EUV laboratuvardan üretime', url: 'https://www.asml.com/en/company/stories/2022/making-euv-lab-to-fab' }

export default {
  id: 'ileri-uretim', title: 'Çipler, Yapay Zekâ ve İleri Üretim',
  description: 'Bir çipin katmanlarını, üretim koşullarını ve veriye dayalı sistemlerin doğrulamasını incele.',
  pages: [
    {
      id: 'malzeme-den-desene', title: 'Malzemeden desenli plakaya', theme: 'chip',
      story: 'Ham madde, kristal, ince plaka ve desen kartları aynı masada.',
      lesson: 'Yüksek saflıkta silikon, tek kristal, ince plaka ve desen aktarımı ayrı endüstriyel basamaklardır. İşlem hattı ölçüm, temiz ortam, test ve güvenilir tedarik ister.',
      card: card('Beş kâğıt kart, temiz çalışma masası ve üretim koşulu listesi.', [
        'Hammadde, arıtılmış malzeme, tek kristal, plaka ve desen kartlarını yerleştir.',
        'Her karta gerekli dikkat noktasını yaz. Saflık, yüzey kalitesi, boyut, desen ve test farklı ölçümlerdir.',
        'Bir ölçüm hizmetinin kesildiğini varsay. Hangi adımların güvenilir biçimde devam edemeyeceğini işaretle.',
        'Kararı ikinci kişiyle gözden geçir. Yerinde üretim ile güvenilir tedarik ve yeniden kullanım yollarını kıyasla.',
      ], 'İkinci kişi malzeme ve ölçüm akışını aynı sırayla okuyabiliyor.', 'Tesis yalnız bir adımda başarılıysa sonraki adıma uygun kalite ve teslim koşulunu ayrı kontrol et.', 'Kâğıt şema gerçek kimyasal veya ısıl üretim talimatı değildir.'),
      history: note('Jean Hoerni 1959’da Fairchild’da düzlemsel üretim yöntemini gösterdi. Silisyum üzerindeki oksit tabakası belirli bölgeler işlenirken diğer bölgeleri koruyordu. Tek plakayı adım adım izlemen, desenin hangi işlem sırasında oluştuğunu görmeni sağlar.', 'Computer History Museum · Düzlemsel üretim yöntemi', 'https://www.computerhistory.org/siliconengine/invention-of-the-planar-manufacturing-process/'),
      sources: [silicon],
      diagrams: [{ image: 'levha-6.png', caption: 'Hammaddeden saf silikona, tek kristale, plakaya ve desene ilerleyen üretim akışı.' }],
      example: 'Kavramsal üretim zinciri malzeme hazırlama, plaka, desen ve ölçüm adımlarına ayrılır. Her istasyon bir sonraki aşamaya ölçülebilir bir çıktı verir.',
      lab: 'wafer',
    },
    {
      id: 'katmanlar', title: 'Çipte bağlantıları hizala', theme: 'chip',
      story: 'İki şeffaf katman üst üste kondu. Bir bağlantı noktası çizgiye değmedi.',
      lesson: 'Bir yongada transistörler durumları denetler, metal yollar sinyali ve gücü taşır. Katman hizası bozulursa işlevsel bağlantı kesilebilir.',
      card: card('Çizilmiş kâğıt alt katman, saydam üst katman, iki sabit referans işareti.', [
        'Alt katmana dört bağlantı noktası ve iki hizalama işareti çiz.',
        'Üst katmana karşı gelen yolları ve aynı iki işareti çiz.',
        'İşaretleri üst üste getirerek bağlantılara bak. Bir katmanı kaydırıp kopan bağlantıyı işaretle.',
        'Hizayı geri getir ve tekrar kontrol et. Kaymanın yönünü ve hangi işlevi etkilediğini kaydet.',
      ], 'Her bağlantı yalnız hedef noktasına oturur. Başka bir kişi iki işaretle hizayı yeniden kurar.', 'Bir işaret oturuyor diğeri oturmuyorsa dönüş açısını ve ölçek farkını kontrol et.', 'Şema çip üretim toleranslarını temsil etmez.'),
      history: note('EUV litografi desen aktarımında çok kısa dalga boylu ışık ve özel aynalar kullanır. Kaynak, maske, optik yol ve ışığa duyarlı yüzey farklı görevler üstlenir.', euv.label, euv.url),
      diagrams: [{ image: 'levha-7.png', caption: 'Metal yollar, düşey bağlantılar ve transistörlerin katman düzeni.' }, { image: 'levha-8.png', caption: 'EUV ışığı kaynak, aydınlatma, maske ve izdüşüm yoluyla duyarlı tabakaya ulaşır.' }],
      example: 'İki referans işareti üst üste geldiğinde desenin konumu görülür. Bir kenar çevrilmişse tek işaretin tutması diğer bağlantıların oturmasını garanti etmez.',
      lab: 'layers',
    },
    {
      id: 'model-dogrulama', title: 'Model çıktısını kaynağa bağla', theme: 'digital',
      story: 'Bir yardımcı sistem “depoda 40 birim var” dedi. Sayının hangi tarihte yazıldığını bul.',
      lesson: 'Öğrenen bir model örneklerdeki düzenleri kullanarak çıktı üretir. Bir iddiayı değerlendirmek için kaynak, tarih, birim ve uygunluk kontrolü gerekir.',
      card: card('İki tarihe ait örnek stok kaydı, bir eksik not ve varsayımsal model özeti.', [
        'Özetteki doğrulanabilir iddiayı seç. Miktarı, birimi ve zamanı ayrı yaz.',
        'İlgili evrakın son güncellemesini ve neyi kapsadığını kontrol et.',
        'İddiayı doğrulayan, çürüten ya da yetersiz kalan kaydı işaretle.',
        'Belirsiz alanı bildir ve bir kişinin asıl kaydı kontrol etmesini sağla.',
      ], 'Özetin her sayısı bir kayıtla ilişkilendirilebiliyor veya açıkça belirsiz olarak işaretleniyor.', 'Aynı sayı farklı günlerden geliyorsa hangi günün kararınıza konu olduğunu doğrula.', 'Sağlık ve altyapı kararlarını yalnız model metnine dayandırma.'),
      history: note('2017’de yayımlanan Transformer çalışması, dizideki öğelerin birbirleriyle ilişkisini dikkat mekanizmasıyla işleyen bir mimari sundu.', 'Vaswani ve diğerleri · Attention Is All You Need', 'https://proceedings.neurips.cc/paper/7181-attention-is-all-you-need'),
      example: 'Dünkü stok 40, bugünkü stok 26. Bir özet “şu an 40” diyorsa sayı eski kayıttan gelmiştir. Güncel özet 26’yı tarihli bugünkü ölçüme bağlar.',
      lab: 'source',
    },
    {
      id: 'devir', title: 'İleri sistemi çalışır halde devret', theme: 'chip',
      story: 'Son defter açık. Atölyeden arşive uzanan her hizmetin bir sahibi, yedeği ve sınaması var.',
      lesson: 'Bir topluluk hizmeti tekrar üretebiliyor, onarıyor, doğruluyor ve yeni kişiye devredebiliyorsa ilerleme kalıcı hale gelir.',
      card: card('Kâğıt bağımlılık tablosu, bakım ve yedek kayıtları, bir eğitim senaryosu.', [
        'Hizmetin ihtiyaçlarını yaz. Enerji, malzeme, ölçüm, personel ve bilgi için ayrı bağlantı göster.',
        'Her bağlantı için bir kontrol, sorumlu ve yedek belirle.',
        'Bir kesinti senaryosu çalış. Zararsız örnekte alternatif yolu ve geri dönüşü göster.',
        'İşi ikinci bir ekibe devret. Son kontrolün tarihini, kayıt yerini ve sonraki işlemi birlikte doğrula.',
      ], 'İkinci ekip kaynaktan ilgili yöntemi bulup denemeyi tekrar yapabiliyor, kesinti koşulunda güvenli yolu gösterebiliyor.', 'İki yedek aynı kaynağa bağlıysa ortak arıza yolunu işaretle ve farklı bir seçenek değerlendir.', 'Gerçek kritik hizmeti tatbikat adına habersiz kapatma.'),
      history: note('ABD Ulusal Standartlar ve Teknoloji Enstitüsünün sistem kurtarma rehberinde ekip görevleri ve geri yükleme adımlarının yanı sıra hizmetin yeniden çalıştığını sınayan kontroller de yer alır. İkinci vardiyanın ilk çıktısını kaydetmesi bu son kontrolün küçük bir örneğidir.', 'NIST · Bilgi sistemleri için süreklilik planlaması, SP 800-34 Rev. 1', 'https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-34r1.pdf'),
      sources: [silicon, euv],
      example: 'İkinci ekip kaydı, yedek erişimini ve güvenli başlangıç sırasını birlikte teslim alır. Açılış, eski sorumlu yanında olmadan tekrar edilebilmelidir.',
      lab: 'handover',
    },
  ],
} satisfies Chapter
