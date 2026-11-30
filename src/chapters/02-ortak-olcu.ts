import type { Chapter } from '../content.ts'
import { calculate, card, choose, note, order } from '../lessons.ts'

export default {
  id: 'ortak-olcu', title: 'İlk Araçlar ve Ortak Ölçü',
  description: 'Eldeki malzemeyle basit bir araç seç ve okunabilir, tekrar edilebilir bir ölçü kur.',
  pages: [
    {
      id: 'malzeme', title: 'İşe göre malzeme seç', theme: 'workshop',
      story: 'Aion aynı uzunlukta iki dal buldu. Birinde çatlak, ötekinde belirgin bir kıvrım vardı.',
      lesson: 'Bir araç için önce işi tarif et. İşaretleme çubuğunda düz kenar, bir bağda esneklik, bir kapta ise kullanım amacına uygun malzeme gerekir.',
      card: card('Düz kâğıt şeritler veya incelenebilir kuru dallar, bir düz kenar ve kalem.', [
        'Bağlama, işaretleme veya taşıma işinden birini seç ve parçaya uygulanacak kuvveti düşün.',
        'Numuneleri çatlak, eğrilik ve yüzey düzensizliği açısından karşılaştır.',
        'Aynı boyuttaki iki parçayı aynı hafif yük altında karşılaştır. Esneme ve biçim değişimini ayrı kaydet.',
        'Kullanım sınırını etikete yaz. Uygun aracı seçtiğinde karşılaştırma numunelerinden birini sakla.',
      ], 'Bir başkası aynı numuneyi seçip hangi özelliği ölçtüğünü açıklayabiliyor.', 'Sonuç farklıysa parçaların boyutu, lif yönü ve yük koşullarını karşılaştır.', 'Kırık, zehirli veya tanınmayan malzemeyi gıda, yük taşıma ya da insan güvenliği için kullanma.'),
      history: note('Kenya’daki Lomekwi buluntuları yaklaşık 3,3 milyon yıl öncesine tarihlenir. Taş alet, gövdenin tek başına yapamadığı işi uygun biçimde seçilen malzemeye devreder.', 'Harmand ve diğerleri · Lomekwi 3', 'https://pubmed.ncbi.nlm.nih.gov/25993961/'),
      challenge: choose('Düz işaret çizgisi için hangi seçim daha güvenilir?', 1, [
        ['En ağır olanı seçmek.', 'Ağırlık düz kenarı garanti etmez.'],
        ['Kenarları aynı referans yüzeyde karşılaştırmak.', 'Kullanım için önemli ölçütü doğrudan kontrol ettin.'],
        ['Daha parlak yüzeyi seçmek.', 'Görünüş, kenarın eğriliğini ölçmez.'],
      ]),
    },
    {
      id: 'cetvel', title: 'Herkesin kullanabileceği bir cetvel yap', theme: 'workshop',
      story: 'Aion ve ekip arkadaşı aynı ipi kendi karışlarıyla ölçünce iki farklı sonuç çıktı.',
      lesson: 'Ortak birim, ölçülerin başka atölyelerde anlaşılmasını sağlar. Yerel bir referans eşit parçalara bölünebilir. Santimetre diye etiketlemek için güvenilir bir santimetre referansı gerekir.',
      card: card('Düz şerit, kalem, kâğıt ve varsa güvenilir bir cetvel.', [
        'Şeride bir sıfır çizgisi koy ve ölçümün hangi kenardan başlayacağını belirt.',
        'Düz bir kâğıt şeridi eşit parçalara katlayıp aralıkları referansa aktar.',
        'Aynı işaretleri ikinci şeride kopyala. Kopyaları sıfır çizgisinden başlayarak karşılaştır.',
        'İki kişi aynı nesneyi okuyup birimiyle yazsın. Referansı sakla ve kenar hasarını kontrol et.',
      ], 'Kopyalar sıfırdan hizalandığında çizgiler çakışıyor, iki kişi aynı sonucu birimiyle okuyabiliyor.', 'Fark düzenli büyüyorsa aralıkları, sabit fark varsa sıfır konumunu kontrol et.', 'Yerel birimi doğrulanmış SI ölçümü gibi etiketleme.'),
      sources: [{ label: 'NIST · Ölçüm izlenebilirliği', url: 'https://www.nist.gov/metrology/metrological-traceability' }],
      challenge: order('Ortak çalışma cetvelini hangi sırayla hazırlarsın?', ['Ortak sıfır ve referans seç.', 'Eşit aralıkları referansa çiz.', 'Bir çalışma kopyası çıkar.', 'Kopyayı referansla ve ikinci ölçümle doğrula.'], 'Önce ortak referans, sonra kopya ve bağımsız kontrol.', 'Çalışma kopyası ölçüyü ana referanstan alır.'),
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
      history: note('Eski Mezopotamya ve Mısır’da yazılı hesaplar tarla, hacim ve paylaşım gibi sorunları çözmek için kullanılıyordu.', 'Metropolitan Museum · Ürün dağıtım tableti', 'https://www.metmuseum.org/art/collection/search/327384'),
      challenge: calculate('4 m uzunluğunda ve 3 m genişliğindeki dikdörtgenin alanı kaç metrekaredir?', 12, 'm²', '4 × 3 = 12 m². İki kenar da metre olduğu için sonuç metrekaredir.', 'Dikdörtgenin uzunluğunu genişliğiyle çarp.'),
    },
    {
      id: 'mastarla-kopyala', title: 'Aynı bağlantıya iki parça yap', theme: 'workshop',
      story: 'Aion bir karton yuvaya giren ilk parçayı gösterdi. Şimdi ikinci bir okur, yeni parçayı yalnız çizimle yapacak.',
      lesson: 'Bir parçayı tekrarlayabilmek için referans, ölçü ve kabul aralığı gerekir. Mastar, parçanın uygunluğunu aynı sınırlarla kontrol etmeye yarar.',
      card: card('Karton, cetvel, kalem, kullanıcıya uygun kesme aracı, bir örnek yuva.', [
        'Yuvanın iç genişliğini aynı cetvelle iki noktadan ölç.',
        'İlk karton parçayı yuvaya uygun çiz. Ana ölçüyü ve hangi kenardan okunacağını yaz.',
        'Kenarları işaretlenen çizime göre hazırla. Parçayı zorlamadan yuvaya dene.',
        'Çizimi başka birine ver. O kişinin ürettiği parçayı aynı yuvada karşılaştır.',
      ], 'Her iki parça da aynı yuvaya zorlamadan giriyor ve hedeflenen sıkılıkta duruyor.', 'Kopya uymuyorsa çizim birimini, sıfırı ve okuma yönünü kontrol et. Hizalamayı her ölçümde aynı taraftan yap.', 'Karton uyum testi gerçek makinede yük taşıma ve güvenliğin kanıtı değildir.'),
      challenge: choose('İkinci parça yuvaya girmedi. Önce ne yaparsın?', 2, [
        ['Yuvayı zorlayarak genişletirim.', 'Bu, ortak ana ölçüyü değiştirir ve sorunu gizler.'],
        ['Çizimdeki tüm ölçüleri değiştiririm.', 'Hangi farkın soruna neden olduğunu göremezsin.'],
        ['İki parçayı ve yuvayı aynı referanstan tekrar ölçerim.', 'Farkın çizim, ölçüm veya imalatta nerede başladığını bulabilirsin.'],
      ]),
    },
  ],
} satisfies Chapter
