import type { Chapter } from '../content.ts'
import { card, note } from '../lessons.ts'

export default {
  id: 'ortak-olcu', title: 'İlk Araçlar ve Ortak Ölçü',
  description: 'Eldeki malzemeyle basit bir araç seç ve okunabilir, tekrar edilebilir bir ölçü kur.',
  pages: [
    {
      id: 'malzeme', title: 'İşe göre malzeme seç', theme: 'workshop',
      story: 'Aynı uzunlukta iki dal buldun. Birinde çatlak, ötekinde belirgin bir kıvrım var.',
      lesson: 'Bir araç için önce işi tarif et. İşaretleme çubuğunda düz kenar, bir bağda esneklik, bir kapta ise kullanım amacına uygun malzeme gerekir.',
      card: card('Düz kâğıt şeritler veya incelenebilir kuru dallar, bir düz kenar ve kalem.', [
        'Bağlama, işaretleme veya taşıma işinden birini seç ve parçaya uygulanacak kuvveti düşün.',
        'Numuneleri çatlak, eğrilik ve yüzey düzensizliği açısından karşılaştır.',
        'Aynı boyuttaki iki parçayı aynı hafif yük altında karşılaştır. Esneme ve biçim değişimini ayrı kaydet.',
        'Kullanım sınırını etikete yaz. Uygun aracı seçtiğinde karşılaştırma numunelerinden birini sakla.',
      ], 'Bir başkası aynı numuneyi seçip hangi özelliği ölçtüğünü açıklayabiliyor.', 'Sonuç farklıysa parçaların boyutu, lif yönü ve yük koşullarını karşılaştır.', 'Kırık, zehirli veya tanınmayan malzemeyi gıda, yük taşıma ya da insan güvenliği için kullanma.'),
      history: note('Kenya’daki Lomekwi buluntuları yaklaşık 3,3 milyon yıl öncesine tarihlenir. Taş alet, gövdenin tek başına yapamadığı işi uygun biçimde seçilen malzemeye devreder.', 'Harmand ve diğerleri · Lomekwi 3', 'https://pubmed.ncbi.nlm.nih.gov/25993961/'),
      example: 'Düz işaret çizgisi için kenarı sağlam bir çıta kullan. Çıtayı ters çevirip aynı iki uçtan ikinci çizgiyi çek. Aradaki açıklık kenarın eğriliğini gösterir.',
      lab: 'straightedge',
    },
    {
      id: 'cetvel', title: 'Herkesin kullanabileceği bir cetvel yap', theme: 'workshop',
      story: 'Sen ve ekip arkadaşın aynı ipi kendi karışınızla ölçünce iki farklı sonuç çıktı.',
      lesson: 'Ortak birim, ölçülerin başka atölyelerde anlaşılmasını sağlar. Yerel bir referans eşit parçalara bölünebilir. Santimetre diye etiketlemek için güvenilir bir santimetre referansı gerekir.',
      card: card('Düz şerit, kalem, kâğıt ve varsa güvenilir bir cetvel.', [
        'Şeride bir sıfır çizgisi koy ve ölçümün hangi kenardan başlayacağını belirt.',
        'Düz bir kâğıt şeridi eşit parçalara katlayıp aralıkları referansa aktar.',
        'Aynı işaretleri ikinci şeride kopyala. Kopyaları sıfır çizgisinden başlayarak karşılaştır.',
        'İki kişi aynı nesneyi okuyup birimiyle yazsın. Referansı sakla ve kenar hasarını kontrol et.',
      ], 'Kopyalar sıfırdan hizalandığında çizgiler çakışıyor, iki kişi aynı sonucu birimiyle okuyabiliyor.', 'Fark düzenli büyüyorsa aralıkları, sabit fark varsa sıfır konumunu kontrol et.', 'Yerel birimi doğrulanmış SI ölçümü gibi etiketleme.'),
      history: note('ABD’ye gönderilen 27 numaralı metre çubuğu 1890’da teslim alındı. Çubuğun görevi ülke içindeki ölçülere ortak bir dayanak sağlamaktı. İki cetvel kopyalanırken bunun küçük bir örneğini görürsün.', 'NIST · 27 numaralı metre çubuğu', 'https://www.nist.gov/image/meter-bar-27'),
      sources: [{ label: 'NIST · Ölçüm izlenebilirliği', url: 'https://www.nist.gov/metrology/metrological-traceability' }],
      example: 'Referans çizgiyi ve kopyanın sıfırını aynı hizaya getir. Aralıkları ortak referanstan aktar. Kopyayı bitirince sıfırı ve sondaki çizgiyi yeniden çakıştır.',
      lab: 'ruler',
    },
    {
      id: 'gonye', title: 'Açıyı ve alanı ölç', theme: 'workshop',
      story: 'Çizimde iki kenar düz görünüyordu. Parçaları birleştirince köşenin açık kaldığı görüldü.',
      lesson: '3, 4 ve 5 eşit birimlik kenarlara sahip üçgende 3 ve 4 arasındaki açı diktir. Dikdörtgen alanında uzunluk ve genişlik aynı birime çevrilir.',
      card: card('Kâğıt şerit veya ip, işaretleyici ve çalışma cetveli.', [
        'Aynı birimle 3, 4 ve 5 uzunlukları işaretle.',
        'Kısa iki uzunluğu uçlarından aç. Serbest uçları arasındaki mesafe 5 olunca köşeyi işaretle.',
        'Bu açıyı kâğıt üzerindeki köşelere aktar ve iki yönden karşılaştır.',
        'Kenarları aynı birime getirip dikdörtgen alanını hesapla. Sonucun birimini kare olarak yaz.',
      ], 'Çizilen köşe referansa uyuyor ve başka bir ölçen aynı alanı buluyor.', 'Köşe açık kaldıysa ipi sarkıtmadan ve başlangıç işaretini atlamadan ölç.', 'Geometri deneyi taşıyıcı yapı güvenliğini doğrulamaz.'),
      history: note('Eski Mısır’dan Rhind Matematik Papirüsü, alan ve hacim hesabını örnek problemlerle öğretiyordu. Hesaplama yöntemi kırmızı, işlemler siyah yazılmıştı. Bu sayfadaki 12 birim karenin her biri de hesaplanan alanı gözle kontrol etmeye yarar.', 'British Museum · Rhind Matematik Papirüsü, s. 73', 'https://www.britishmuseum.org/sites/default/files/2022-10/Hieroglyphs_unlocking_ancient_Egypt_large_print_guide_The_British_Museum.pdf#page=73'),
      example: 'Gönye iki kenarın dik olduğunu gösterir. 4 m × 3 m dikdörtgen 12 m² alan kaplar. Çizimde her kare 1 m²’yi temsil eder.',
      lab: 'area',
    },
    {
      id: 'mastarla-kopyala', title: 'Aynı bağlantıya iki parça yap', theme: 'workshop',
      story: 'İlk parça karton yuvaya oturdu. Şimdi ikinci bir okur, yeni parçayı yalnız çizimle yapacak.',
      lesson: 'Bir parçayı tekrarlayabilmek için referans, ölçü ve kabul aralığı gerekir. Mastar, parçanın uygunluğunu aynı sınırlarla kontrol etmeye yarar.',
      card: card('Karton, cetvel, kalem, kullanıcıya uygun kesme aracı, bir örnek yuva.', [
        'Yuvanın iç genişliğini aynı cetvelle iki noktadan ölç.',
        'İlk karton parçayı yuvaya uygun çiz. Ana ölçüyü ve hangi kenardan okunacağını yaz.',
        'Kenarları işaretlenen çizime göre hazırla. Parçayı zorlamadan yuvaya dene.',
        'Çizimi başka birine ver. O kişinin ürettiği parçayı aynı yuvada karşılaştır.',
      ], 'Her iki parça da aynı yuvaya zorlamadan giriyor ve hedeflenen sıkılıkta duruyor.', 'Kopya uymuyorsa çizim birimini, sıfırı ve okuma yönünü kontrol et. Hizalamayı her ölçümde aynı taraftan yap.', 'Karton uyum testi gerçek makinede yük taşıma ve güvenliğin kanıtı değildir.'),
      history: note('Joseph Whitworth’un 1855 tarihli karşılaştırma makinesinde bir parçanın boyutu standart inç çubuklarına göre sınanıyordu. Buradaki mastar daha basit bir soruyu yanıtlar. İkinci parça da aynı yuvaya girebiliyor mu?', 'Science Museum Group · Whitworth’un karşılaştırma makinesi', 'https://collection.sciencemuseumgroup.org.uk/objects/co59326/micrometer-type-mechanical-comparator-comparator'),
      example: 'Aynı mastardan yapılan iki parçada önce genişliği ve köşeyi karşılaştır. İlk parçanın oturması, ikinci parçanın da hedef ölçüde olduğunu göstermez.',
      lab: 'fit',
    },
  ],
} satisfies Chapter
