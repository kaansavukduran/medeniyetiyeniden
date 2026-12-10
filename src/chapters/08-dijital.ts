import type { Chapter } from '../content.ts'
import { card, note } from '../lessons.ts'

const logic = { label: 'Computer History Museum · Standart mantık devreleri', url: 'https://www.computerhistory.org/siliconengine/standard-logic-ic-families-introduced/' }
const web = { label: 'CERN · Web’in doğuşu', url: 'https://home.cern/science/computing/the-birth-of-the-web' }

export default {
  id: 'dijital-sistemler', title: 'Dijital Sistemler',
  description: 'Bitleri sayıya ve karara çevir. Bellek, program ve kayıt zincirini yeniden kur.',
  pages: [
    {
      id: 'bit', title: 'Bitlerle sayı göster', theme: 'digital',
      story: 'Masada soldan sağa 8, 4, 2 ve 1 yazan dört kart var.',
      lesson: 'Bit iki durumdan birini alır. İkili sayıda sağdan başlar, her hanede değeri ikiye katlarsın. 1011 sayısı 8 + 0 + 2 + 1’dir.',
      card: card('Dört iki yüzlü kâğıt kart ve ağırlık çizelgesi.', [
        'Sağdan başlayarak 1, 2, 4 ve 8 değerlerini yaz.',
        'Her kartın açık yüzünü 1, kapalı yüzünü 0 olarak belirle.',
        'Yalnız açık kartların ağırlığını topla. Sonucu onluk birimde yaz.',
        'Başka bir kişinin bildirdiği üç sayıyı kartlarla kodla ve birlikte çöz.',
      ], 'İkinci kişi ağırlık çizelgesinden önceki ve yeni dizileri doğru okuyabiliyor.', 'Sonuç iki kat fazlaysa sağ uçtaki birler hanesinden başladığını kontrol et.', 'Kartlar yalnız temsil gösterir. Elektronik devrede bitler gerilim aralıklarıyla güvenli biçimde ayrılır.'),
      history: note('Gottfried Wilhelm Leibniz, 1703 tarihli ikili aritmetik yazısında sayıları 0 ve 1 ile gösteren bir tablo sundu. Tabloda bir basamak sola gidince yer değeri iki katına çıkar. Buradaki anahtarların 1, 2, 4 ve 8 değerleri aynı kurala uyar.', 'Leibniz · İkili aritmetiğin açıklaması, 1703', 'https://leibniz-translations.com/binary'),
      example: '1011 dizisinde açık basamakların ağırlıkları 8, 2 ve 1’dir. Toplam 11. Her bitin ağırlığı soldaki komşusundan yarı yarıya küçüktür.',
      lab: 'bits',
    },
    {
      id: 'mantik', title: 'İki girişten tek karar üret', theme: 'digital',
      story: 'Depo kapısı yalnız giriş izni ve kapı kontrolü birlikte tamamlanınca açılıyor.',
      lesson: 'VE kapısında iki giriş de 1 ise çıkış 1 olur. VEYA kapısında en az bir girişin 1 olması yeterlidir. XOR yalnızca girişler farklı olduğunda 1 verir.',
      card: card('Kâğıt, iki giriş kartı ve bir çıkış kartı veya çevrimdışı devre simülatörü.', [
        'İki giriş için 00, 01, 10 ve 11 kombinasyonlarını yaz.',
        'Her çiftte VE, VEYA ve XOR çıkışlarını ayrı sütunlara koy.',
        'Her çıkışı tanımından kontrol et. Sonra ikinci kişinin aynı tabloyu bağımsız hazırlamasını iste.',
        'Basit bir kapı koşulu yaz ve her girişle beklenen sonucu kaydet.',
      ], 'Dört giriş çifti için çıkışlar tekrar hesaplanınca aynı sonuç elde ediliyor.', 'VEYA ve XOR karıştıysa iki girişin de 1 olduğu satırı karşılaştır.', 'Eğitim mantığı gerçek bir güvenlik kilidini tasarlamak ve test etmek için yeterli değildir.'),
      history: note('Standart mantık devresi aileleri 1960’larda yaygınlaşmaya başladı. Benzer arayüzlere sahip parçalar daha büyük devreleri kurmayı kolaylaştırdı.', logic.label, logic.url),
      diagrams: [{ image: 'levha-5.png', caption: 'Röle, vakum triyodu ve transistör işlev karşılaştırması.' }],
      example: 'VE kapısı iki giriş de 1 olduğunda 1 üretir. Birinci giriş 1 ve ikinci giriş 0 ise çıkış 0 olur.',
      lab: 'logic',
    },
    {
      id: 'toplayici-bellek', title: 'Toplam, elde ve bellek', theme: 'digital',
      story: 'İki bit topluyorsun. İki adet 1’in sonucu tek bit kutusuna sığmıyor.',
      lesson: 'Yarım toplayıcı iki bit alır. XOR toplam bitini, VE eldeyi üretir. Bellek bir durumu saklar. Saat sinyali, sıralı bir sistemin durumu hangi adımda güncellediğini belirleyebilir.',
      card: card('Dört satırlık doğruluk tablosu, toplam ve elde için iki kart veya devre simülatörü.', [
        'İki girişi ve beklenen onluk toplamı dört olası çift için yaz.',
        'XOR çıkışını toplam, VE çıkışını elde olarak işaretle.',
        'Elde kartını üst haneye taşı. 1 + 1 için ikili 10 yaz.',
        'Bir bellek kartı ekle. Her saat adımında eski durumu oku ve yeni toplamı yalnız seçilen adımda yaz.',
      ], 'Tüm girişlerde toplam ile elde doğru. Yazma yapılmadığında bellek kartındaki eski değer kalıyor.', 'İki adet 1 toplandığında sonuç 00 çıkıyorsa elde hattını kontrol et.', 'Öğretim kartı fiziksel saat zamanlaması veya bağlantı güvenliğini doğrulamaz.'),
      history: note('Manchester’da 1948’de çalıştırılan Baby bilgisayarı, bitleri katot ışınlı bir tüpte saklıyordu. Bellek deneyinin amacı seçilen biti elektronik hızda yazıp yeniden okumaktı. Burada da girişi değiştirdikten sonra saklanan biti ayrıca okuyabilirsin.', 'Manchester Üniversitesi · Baby ve Williams tüpü', 'https://www.curation.cs.manchester.ac.uk/digital60/www.digital60.org/birth/how/index.html'),
      sources: [logic],
      example: 'İki 1 toplanınca toplam biti 0 ve elde biti 1 olur. Bellek, yazma sinyali geldiğinde yeni biti alır ve sonraki yazmaya kadar tutar.',
      lab: 'memory',
    },
    {
      id: 'program', title: 'Talimatı al, çöz ve yürüt', theme: 'digital',
      story: 'Bir kartta talimatlar, ötekinde sayılar var. İşlemciyi adım adım çalıştır.',
      lesson: 'En basit öğretim işlemcisinde talimat adresini tutarsın. Talimatı alır, ne yaptığını çözer ve yürütürsün. Program, hangi işlemlerin hangi sırayla yapılacağını belirtir.',
      card: card('Talimat kartı, bir sayı saklayan yazmaç kutusu ve adım tablosu.', [
        'Üç talimat yaz: YÜKLE 2, EKLE 3, DUR. İlk satır adresini işaretle.',
        'İlk talimatı çıkar. YÜKLE için yazmaca 2 koy.',
        'Bir sonraki talimatı oku. Yazmaca 3 ekle, sonucu kaydet.',
        'DUR okunduğunda yeni işlem yapma. Başka biri aynı adımları bağımsız çalıştırsın.',
      ], 'İki çalıştırmada yazmaç 5 olur ve DUR adımında sabit kalır.', 'İlk adım doğru, ikinci yanlışsa yazmacın eski değeri ve okunan talimatı ayrı kontrol et.', 'Modeli gerçek donanımın hız veya zamanlama sınırı olarak kullanma.'),
      history: note('Intel 4004, 1971’de bir işlemcinin işlevlerini tek yongada toplayan erken ticari örneklerden biriydi.', 'Computer History Museum · Mikroişlemci', 'https://www.computerhistory.org/siliconengine/microprocessor-integrates-cpu-function-onto-a-single-chip/'),
      diagrams: [{ image: 'levha-4.png', caption: 'ENIAC üzerinde kartlı giriş, ayar, hesap birimleri ve çıkış.' }],
      example: 'Örnek işlemci sıradaki talimatı alır, anlamını çözer ve uygular. Başlangıç 0, ardından +2 ve +3 işlemleriyle yazmaç 5 olur. DUR geldiğinde 5 korunur.',
      lab: 'program',
    },
    {
      id: 'arsiv', title: 'Arşivi başka bir cihazda geri getir', theme: 'digital',
      story: 'Ana stok kaydı açılmıyor. İkinci bir kopya ve son güncelleme zamanı gerekiyor.',
      lesson: 'İşletim sistemi aygıtları ve dosyaları yönetir. Ağ cihazları birbirine bağlar. Çevrimdışı arşiv ağ kesildiğinde çalışabilir. Bir yedek, geri yüklenebildiği gösterildiğinde işe yarar.',
      card: card('Örnek stok dosyası, iki ayrı saklama yeri ve kayıt çizelgesi.', [
        'Yapay örnek veriyi açık bir dosya biçiminde kaydet. Tarih ve sürümü ekle.',
        'Ayrı bir konuma kopyala. Yedeği oluşturan ve kontrol eden kişiyi kaydet.',
        'Asıl veriye dokunmadan yedeği test klasörüne geri getir.',
        'Dosyayı açıp son kaydı doğrula. İkinci kişi aynı kurtarma işlemini yapabilsin.',
      ], 'Örnek dosya çevrimdışı ve başka bir cihazda açılabiliyor. Son kayıt beklenen sürümle eşleşiyor.', 'Yedek açılmıyorsa dosya biçimini, izinleri ve kopya tarihini kontrol et.', 'Gerçek kişisel dosyalarla silme veya kurtarma deneyi yapma.'),
      history: note('ABD Kongre Kütüphanesi kişisel belgeler için farklı yerlerde birden fazla kopya saklamayı ve dosyaların hâlâ okunabildiğini düzenli kontrol etmeyi önerir. Bu sayfadaki ikinci cihaz da ilk cihaz kullanılamadığında neyin geri getirilebildiğini görmene yarar.', 'Kongre Kütüphanesi · Kişisel dijital belgelerin saklanması', 'https://www.digitalpreservation.gov/personalarchiving/records.html'),
      sources: [web],
      example: 'Yedek arşiv başka bir cihazda açılır. Örnek dosyanın içeriği okunup sürümü kayıtla karşılaştırılır. Böylece geri yükleme yolu sınanmış olur.',
      lab: 'archive',
    },
  ],
} satisfies Chapter
