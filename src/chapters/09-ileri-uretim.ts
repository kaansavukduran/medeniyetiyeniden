import type { Chapter } from '../content.ts'
import { card, choose, note, order } from '../lessons.ts'

const silicon = { label: 'Computer History Museum · Silikon yonga tarihi', url: 'https://www.computerhistory.org/siliconengine/timeline/' }
const euv = { label: 'ASML · EUV laboratuvardan üretime', url: 'https://www.asml.com/en/company/stories/2022/making-euv-lab-to-fab' }

export default {
  id: 'ileri-uretim', title: 'Çipler, Yapay Zekâ ve İleri Üretim',
  description: 'Bir çipin katmanlarını, üretim koşullarını ve veriye dayalı sistemlerin doğrulamasını incele.',
  pages: [
    {
      id: 'malzeme-den-desene', title: 'Malzemeden desenli plakaya', theme: 'chip',
      story: 'Aion ham madde, kristal, ince plaka ve desen kartlarını aynı masaya koydu.',
      lesson: 'Yüksek saflıkta silikon, tek kristal, ince plaka ve desen aktarımı ayrı endüstriyel basamaklardır. İşlem hattı ölçüm, temiz ortam, test ve güvenilir tedarik ister.',
      card: card('Beş kâğıt kart, temiz çalışma masası ve üretim koşulu listesi.', [
        'Hammadde, arıtılmış malzeme, tek kristal, plaka ve desen kartlarını yerleştir.',
        'Her karta gerekli dikkat noktasını yaz. Saflık, yüzey kalitesi, boyut, desen ve test farklı ölçümlerdir.',
        'Bir ölçüm hizmetinin kesildiğini varsay. Hangi adımların güvenilir biçimde devam edemeyeceğini işaretle.',
        'Kararı ikinci kişiyle gözden geçir. Yerinde üretim ile güvenilir tedarik ve yeniden kullanım yollarını kıyasla.',
      ], 'İkinci kişi malzeme ve ölçüm akışını aynı sırayla okuyabiliyor.', 'Tesis yalnız bir adımda başarılıysa sonraki adıma uygun kalite ve teslim koşulunu ayrı kontrol et.', 'Kâğıt şema gerçek kimyasal veya ısıl üretim talimatı değildir.'),
      sources: [silicon],
      diagrams: [{ image: 'levha-6.png', caption: 'Hammaddeden saf silikona, tek kristale, plakaya ve desene ilerleyen üretim akışı.' }],
      challenge: order('Kavramsal silikon üretim zinciri hangi sırayı izler?', ['Hammadde ve saflık ihtiyacını belirle.', 'Uygun tek kristal altyapısını kur.', 'İnce plakaları hazırla ve yüzeyi ölç.', 'Deseni aktar ve işlevi doğrula.'], 'Malzeme, plaka, desen ve test bağımlılıklarını doğru sıraladın.', 'Desen aktarımı için önce uygun ve kontrol edilmiş bir yüzey gerekir.'),
    },
    {
      id: 'katmanlar', title: 'Çipte bağlantıları hizala', theme: 'chip',
      story: 'Aion iki şeffaf katmanı üst üste koydu. Bir bağlantı noktası çizgiye değmedi.',
      lesson: 'Bir yongada transistörler durumları denetler, metal yollar sinyali ve gücü taşır. Katman hizası bozulursa işlevsel bağlantı kesilebilir.',
      card: card('Çizilmiş kâğıt alt katman, saydam üst katman, iki sabit referans işareti.', [
        'Alt katmana dört bağlantı noktası ve iki hizalama işareti çiz.',
        'Üst katmana karşı gelen yolları ve aynı iki işareti çiz.',
        'İşaretleri üst üste getirerek bağlantılara bak. Bir katmanı kaydırıp kopan bağlantıyı işaretle.',
        'Hizayı geri getir ve tekrar kontrol et. Kaymanın yönünü ve hangi işlevi etkilediğini kaydet.',
      ], 'Her bağlantı yalnız hedef noktasına oturur. Başka bir kişi iki işaretle hizayı yeniden kurar.', 'Bir işaret oturuyor diğeri oturmuyorsa dönüş açısını ve ölçek farkını kontrol et.', 'Şema çip üretim toleranslarını temsil etmez.'),
      history: note('EUV litografi desen aktarımında çok kısa dalga boylu ışık ve özel aynalar kullanır. Kaynak, maske, optik yol ve ışığa duyarlı yüzey farklı görevler üstlenir.', euv.label, euv.url),
      diagrams: [{ image: 'levha-7.png', caption: 'Metal yollar, düşey bağlantılar ve transistörlerin katman düzeni.' }, { image: 'levha-8.png', caption: 'EUV ışığı kaynak, aydınlatma, maske ve izdüşüm yoluyla duyarlı tabakaya ulaşır.' }],
      challenge: choose('Dört bağlantıdan ikisi uymuyor. Önce hangi kontrolü yaparsın?', 1, [
        ['Tüm alt katmanı silerim.', 'Sorun yalnız yerleşimde olabilir.'],
        ['Hizalama işaretlerini ve katman ölçeğini karşılaştırırım.', 'Dönme, yer kayması ve ölçek farkını önce ayırdın.'],
        ['Eksik uçların üzerine rastgele çizgi çizerim.', 'Bu, yeni ve yanlış bağlantılar kurabilir.'],
      ]),
    },
    {
      id: 'model-dogrulama', title: 'Model çıktısını kaynağa bağla', theme: 'digital',
      story: 'Bir yardımcı sistem “depoda 40 birim var” dedi. Aion sayının hangi tarihte yazıldığını arıyor.',
      lesson: 'Öğrenen bir model örneklerdeki düzenleri kullanarak çıktı üretir. Bir iddiayı değerlendirmek için kaynak, tarih, birim ve uygunluk kontrolü gerekir.',
      card: card('İki tarihe ait örnek stok kaydı, bir eksik not ve varsayımsal model özeti.', [
        'Özetteki doğrulanabilir iddiayı seç. Miktarı, birimi ve zamanı ayrı yaz.',
        'İlgili evrakın son güncellemesini ve neyi kapsadığını kontrol et.',
        'İddiayı doğrulayan, çürüten ya da yetersiz kalan kaydı işaretle.',
        'Belirsiz alanı bildir ve bir kişinin asıl kaydı kontrol etmesini sağla.',
      ], 'Özetin her sayısı bir kayıtla ilişkilendirilebiliyor veya açıkça belirsiz olarak işaretleniyor.', 'Aynı sayı farklı günlerden geliyorsa hangi günün kararınıza konu olduğunu doğrula.', 'Sağlık ve altyapı kararlarını yalnız model metnine dayandırma.'),
      history: note('2017’de yayımlanan Transformer çalışması, dizideki öğelerin birbirleriyle ilişkisini dikkat mekanizmasıyla işleyen bir mimari sundu.', 'Vaswani ve diğerleri · Attention Is All You Need', 'https://proceedings.neurips.cc/paper/7181-attention-is-all-you-need'),
      challenge: choose('Dün 40, bugün 26 birim stok ölçülmüş. Model “şu an 40” diyor. Ne yazarsın?', 0, [
        ['Güncel kayıt 26 birim. Model sayısı önceki tarihteki kayda uyuyor.', 'Aynı birimde güncel kayıt ile model iddiasını karşılaştırdın.'],
        ['40 ve 26’yı ortalayıp 33 derim.', 'İki tarih farklı koşul. Ortalama bugünkü stoku göstermez.'],
        ['En yüksek sayıyı seçerim.', 'En yüksek sayı güncel sayı olmayabilir.'],
      ]),
    },
    {
      id: 'devir', title: 'İleri sistemi çalışır halde devret', theme: 'chip',
      story: 'Aion son defteri açtı. Atölyeden arşive uzanan her hizmetin bir sahibi, yedeği ve sınaması var.',
      lesson: 'Bir topluluk hizmeti tekrar üretebiliyor, onarıyor, doğruluyor ve yeni kişiye devredebiliyorsa ilerleme kalıcı hale gelir.',
      card: card('Kâğıt bağımlılık tablosu, bakım ve yedek kayıtları, bir eğitim senaryosu.', [
        'Hizmetin ihtiyaçlarını yaz. Enerji, malzeme, ölçüm, personel ve bilgi için ayrı bağlantı göster.',
        'Her bağlantı için bir kontrol, sorumlu ve yedek belirle.',
        'Bir kesinti senaryosu çalış. Zararsız örnekte alternatif yolu ve geri dönüşü göster.',
        'İşi ikinci bir ekibe devret. Son kontrolün tarihini, kayıt yerini ve sonraki işlemi birlikte doğrula.',
      ], 'İkinci ekip kaynaktan ilgili yöntemi bulup denemeyi tekrar yapabiliyor, kesinti koşulunda güvenli yolu gösterebiliyor.', 'İki yedek aynı kaynağa bağlıysa ortak arıza yolunu işaretle ve farklı bir seçenek değerlendir.', 'Gerçek kritik hizmeti tatbikat adına habersiz kapatma.'),
      sources: [silicon, euv],
      challenge: choose('Kayıt sorumlusu yok, güç kesilmiş ve ikinci cihazla aynı hatta bağlısınız. Hangi devir işe yarar?', 2, [
        ['Yalnız cihaz sayısını artır.', 'Aynı güç arızasında ek cihaz da durabilir.'],
        ['Bir kişi bütün kayıtları ezberlesin.', 'Hizmet yine tek kişiye bağlı kalır.'],
        ['Bağımsız çevrimdışı kopya ve ikinci görevliyle örnek geri yüklemeyi çalıştır.', 'Bağımsız yedek, devir ve sınama birlikte gerçekleşti.'],
      ]),
    },
  ],
} satisfies Chapter
