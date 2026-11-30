import type { Chapter } from '../content.ts'

const water = { label: 'CDC · Acil durumda su güvenliği', url: 'https://www.cdc.gov/water-emergency/about/' }
const sanitation = { label: 'DSÖ · Acil durumda su ve sanitasyon', url: 'https://www.who.int/teams/environment-climate-change-and-health/water-sanitation-and-health/environmental-health-in-emergencies/technical-notes-on-wash-in-emergencies' }
const flood = { label: 'Ready.gov · Sel güvenliği', url: 'https://www.ready.gov/floods' }
const fire = { label: 'NPS · Açık alanda ateş güvenliği', url: 'https://www.nps.gov/glac/learn/nature/fire-safety.htm' }

export default {
  id: 'ilk-72-saat',
  title: 'İlk 72 Saat',
  description: 'Su, barınak ve ilk gece için güvenli bir başlangıç kur.',
  pages: [
    {
      id: 'gozlem', title: 'Önce gözle, sonra yorumla', theme: 'river',
      story: 'Aion dere kıyısında durdu. “Yukarı dallarda kuru ot var. Deftere önce gördüğümüzü yazalım.”',
      lesson: 'Gözlem, gördüğün veya ölçtüğün bilgidir. Yorum, buna getirdiğin açıklamadır. İkisini ayrı yazarsan bir başkası aynı yeri bulup senin açıklamanı kontrol edebilir.',
      card: {
        materials: 'Bir defter ve kalem. Yoksa kuru bir yüzey, çizilebilir bir parça ve ortak bir yer işareti.',
        steps: [
          'Yakın tehlikeyi fark edersen önce güvenli bir konuma geç. Ulaşılabilir acil yardımı kullan.',
          'Tarih ve yeri yaz. Yeri bir başkasının bulabileceği iki işaretle tarif et.',
          'Gördüğün şeyi bir cümleye, olası açıklamayı ikinci cümleye yaz.',
          'Güvenli bir noktadan hangi ek gözlemin açıklamanı sınayacağını belirle.',
        ],
        measure: 'Başka bir kişi kayıttan doğru yeri buluyor, hangi ifadenin gözlem olduğunu ve neyin kontrol edileceğini açıklıyor.',
        troubleshoot: '“Burası güvenli” gibi bir sonuç yazdıysan onu destekleyen görülebilir işareti ayrı alana taşı.',
        stop: 'Taşkın suyuna girme. Kıyıya yaklaşmak tehlikeliyse güvenli görüş noktasından kaydet.',
      },
      history: { text: 'Mezopotamya’da kil tabletler, tahıl dağıtımı gibi gündelik işlerin kaydını taşıdı. Bir bilgiyi bir yüzeye aktarmak, onu başkasına devretmeyi mümkün kıldı.', source: { label: 'Metropolitan Museum · Tahıl dağıtım tableti', url: 'https://www.metmuseum.org/art/collection/search/327384' } },
      sources: [flood],
      challenge: { kind: 'choice', prompt: 'Hangisini defterin gözlem sütununa yazarsın?', options: [
        { text: 'Derenin suyu dün taştı.', correct: false, feedback: 'Taşkın, gördüğün izin bir açıklaması. Önce izin kendisini tarif et.' },
        { text: 'Bir dalda çamurla kuru ot birikmiş.', correct: true, feedback: 'Bu bir gözlem. Taşkın açıklamasını ayrı yazıp güvenli bir noktadan benzer izleri kontrol edebilirsin.' },
        { text: 'Kampı burada kurmak güvenli.', correct: false, feedback: 'Bu bir karar. Önce konum, akış ve çıkış yoluyla ilgili gözlemleri kaydet.' },
      ] },
    },
    {
      id: 'su', title: 'Suyu kaynaktan kaba kadar koru', theme: 'river',
      story: 'Kampta iki kap var. Biri kapalı içme suyu, diğerinde dere suyu. Aion kapların yanına iki farklı etiket koydu.',
      lesson: 'Suyun görünüşünden güvenli olup olmadığını anlayamazsın. Temiz su da kirli el, kepçe veya kapla yeniden kirlenebilir. Kaynak, işlem ve saklama kararlarını ayrı takip et.',
      card: {
        materials: 'Güvenilir su, temiz kapaklı gıda kabı ve yazılı etiket. Arıtma gerekiyorsa uygun yöntem ve güvenli bir ısı kaynağı.',
        steps: [
          'Önce açılmamış güvenli şişe suyu veya yerel yetkililerin güvenli bildirdiği kaynağı değerlendir.',
          'İşlem bekleyen ve içilebilir su kaplarını ayrı tut. Kaynağı ve saati yaz.',
          'Yerel talimatı uygula. Yalnız mikrobiyolojik risk varsa CDC berrak suyun kuvvetli kaynamaya ulaştıktan sonra 1 dakika, yaklaşık 2.000 m üzerinde 3 dakika kaynatılmasını önerir. Bulanık suyu önce durultma ve süzme rehberini izle.',
          'Suyu soğutup temiz kapaklı kaba aktar. Temiz kabın içine el veya ortak bardak sokma.',
        ],
        measure: 'Her kap için kaynak, işlem ve karar açıklanabiliyor. Güvenli su, işlem bekleyen suyla karışmıyor.',
        troubleshoot: 'Etiket düştüyse suyun durumunu tahmin etme. Kabı ayır, kaydı kontrol et ve gerekirse yeniden değerlendir.',
        stop: 'Yakıt, toksik kimyasal veya radyoaktif kirlenme şüphesinde alternatif su kullan. Kaynatma bu kirleticileri gidermez.',
      },
      sources: [water, sanitation],
      challenge: { kind: 'choice', prompt: 'Eski bir yakıt varilinin yanındaki dere için ne yaparsın?', options: [
        { text: 'Berraksa güvenli su olarak işaretlerim.', correct: false, feedback: 'Berraklık, yakıt veya diğer kirleticilerin olmadığını göstermez.' },
        { text: 'Daha uzun kaynatıp depolarım.', correct: false, feedback: 'Kaynatma mikrobiyolojik risk için kullanılır. Yakıt ve toksik kimyasallar için güvenli kaynak gerekir.' },
        { text: 'Kabı ayırır, güvenilir alternatif kaynak ararım.', correct: true, feedback: 'Kimyasal kirlenme şüphesinde güvenilir alternatif kaynak seçilir.' },
      ] },
    },
    {
      id: 'barinak', title: 'Barınağı su yolunun dışına kur', theme: 'shelter',
      story: 'Aion alçak düzlük ile yukarıdaki sağlam zemini gösterdi. Yağmurdan sonra bu iki yer aynı kalmayacak.',
      lesson: 'Barınak kuru kalma, rüzgârı azaltma ve güvenli çıkış içindir. Taşkın çizgisi, dik yamaç, ölü dallar ve tek çıkış yolu yer seçimini değiştirir.',
      card: {
        materials: 'Basit kroki. Kuru katman, örtü ve varsa uygun bir mat.',
        steps: [
          'Taşkın izlerini ve suyun akabileceği çukurları güvenli bir konumdan işaretle.',
          'Düşebilecek dalları ve dik yamaç diplerini ele. Aday yerde güvenli çıkış yolu göster.',
          'Rüzgârı kes ve kuru katmanı zeminden ayır. Geçici örtüyü kullanmadan önce bağlantılarını kontrol et.',
          'Su alma, atık, el yıkama ve gıda hazırlama yerlerini krokide göster. Yerleşimi yerel sanitasyon rehberine göre düzenle.',
        ],
        measure: 'Bir ekip arkadaşı krokiden kampı ve çıkışı buluyor. Yağmurda suyun nereye gideceğini tarif edebiliyor.',
        troubleshoot: 'Eğim suyu barınağa taşıyorsa zemini zorlamak yerine daha uygun yer seç.',
        stop: 'Sel suyu veya düşme tehlikesi olan bölgeye girme. Zemin ya da yapı güvenliğinden emin değilsen güvenli alternatifi kullan.',
      },
      sources: [flood, sanitation],
      challenge: { kind: 'choice', prompt: 'Gece sağanak bekleniyor. Hangi aday ilk incelemeyi geçer?', options: [
        { text: 'Kuru dere yatağındaki düzlük.', correct: false, feedback: 'Düz görünmesi su yolunun dışında olduğu anlamına gelmez.' },
        { text: 'Yüksek, sağlam zemin ve açık çıkış yolu.', correct: true, feedback: 'Yüksek zemin ve güvenli çıkış iyi başlangıç koşulları. Üstteki dal ve yamaç riskini de kontrol et.' },
        { text: 'Dik yamacın hemen dibi.', correct: false, feedback: 'Yamaç dibinde düşen taş, zemin hareketi ve su akışı riskini ayrıca değerlendirmek gerekir.' },
      ] },
    },
    {
      id: 'ates', title: 'Isıyı hazırla ve kontrol et', theme: 'fire',
      story: 'Aion kuru çıra aramadan önce söndürme suyunu gösterdi. “Isınmayı güvenle bitirebileceğimiz bir düzen kuruyoruz.”',
      lesson: 'Isı önce kuru katman ve rüzgâr korumasıyla tutulabilir. Ateş uygun açık alanda, izin varsa ve kontrol edilebiliyorsa değerlendirilebilir. Bir tutuşturucu olsa bile hazırlık ve söndürme gerekir.',
      card: {
        materials: 'İzinli ateş yeri, söndürme suyu, kuru çıra, ince ve daha kalın temiz yakacak, güvenilir tutuşturucu.',
        steps: [
          'Yerel yasağı, rüzgârı ve çevredeki yanıcı malzemeyi değerlendir. Söndürme suyunu hazır et.',
          'Kuru çıra, ince yakacak ve ana yakıtı ayrı hazırla. Güvenilir tutuşturucu varsa üretici talimatını izle.',
          'Küçük alevi gözetim altında tut. İnce yakacak tutuşunca daha kalın parçaya geç. Kapalı alanda kömür veya açık ateş kullanma.',
          'Bitirirken suyla söndür, külleri karıştır ve yeniden ıslat. Alan tamamen soğumadan ayrılma.',
        ],
        measure: 'Ateş bütün kullanım boyunca gözetimli kalıyor ve yer terk edilmeden önce köz ile kül tamamen soğuyor.',
        troubleshoot: 'Malzeme ıslak veya rüzgâr değişkense ateşi büyütmeye çalışma. Kuru yalıtım ve güvenli alternatif ısı düzenine dön.',
        stop: 'Ateş yasağı, kuvvetli rüzgâr, uygun yer ya da söndürme suyu eksikliği varsa yakma.',
      },
      history: { text: 'Güney Afrika’daki Wonderwerk Mağarası’nda yaklaşık bir milyon yıllık yanma kalıntıları bulunmuştur. İngiltere’deki Barnham bulguları yaklaşık 400 bin yıl önce bilinçli ateş yakımına ilişkin ayrı kanıt sunar.', source: { label: 'Davis ve diğerleri · Barnham araştırması', url: 'https://pubmed.ncbi.nlm.nih.gov/41372405/' } },
      sources: [fire, { label: 'Berna ve diğerleri · Wonderwerk araştırması', url: 'https://pubmed.ncbi.nlm.nih.gov/22474385/' }, { label: 'CDC · Karbonmonoksitten korunma', url: 'https://www.cdc.gov/natural-disasters/psa-toolkit/avoiding-carbon-monoxide-poisoning.html' }],
      challenge: { kind: 'order', prompt: 'Kontrollü açık alan ateşi için adımları sırala.', items: ['İzin, yer ve rüzgârı kontrol et.', 'Söndürme suyunu ve kuru yakacağı hazırla.', 'Küçük alevi sürekli gözet.', 'Söndür ve alanın soğuduğunu kontrol et.'], feedback: 'Yer ve malzeme hazırlığı tutuşturmadan önce gelir. Son adım alanın tamamen soğuduğunu doğrulamaktır.', hint: 'Ateşi başlatmadan önce güvenli yeri ve söndürme yolunu belirle.' },
    },
    {
      id: 'surtnme', title: 'Hazır tutuşturucu yoksa közü tanı', theme: 'fire',
      story: 'Aion kuru odun ve bir çıra yuvası hazırladı. “Sürtünme önce bir köz oluşturur. Alevi ayrı yönetiriz.”',
      lesson: 'Yaylı sürtünme düzeninde kuru mil, ateş tahtasında sıcak odun tozu oluşturur. Soğuk ve ıslak koşullarda zorlanıyorsan güvenli barınak ve kuru yalıtım önce gelir. Yetişkin gözetiminde, izinli açık alan eğitimi için kaynak el kitabının ateş bölümündeki sırayı izle.',
      card: {
        materials: 'Kuru ateş tahtası ve mil, sabit yay ipi, üst baskı parçası, kuru çıra yuvası, izinli ateş yeri ve söndürme suyu.',
        steps: [
          'Tahtanın çalışacağın kenarında milin oturacağı sığ bir yuva ve kömürleşen odun tozunun birikeceği açıklık hazırla.',
          'Mili yay ipine bir kez sar. Üst baskı parçasıyla mili dik tut. Yayı ileri geri oynatarak kuru tahtada kontrollü sürtünme oluştur.',
          'Koyu odun tozu birikip kendi kendine kızardığında durmuş mili güvenle ayır. Közü açık ateş alanındaki kuru çıra yuvasına aktar ve hafif hava ver.',
          'Küçük alevi gözeterek ince yakacağa geçir. Kullanım sonunda suyla söndür, karıştır, yeniden ıslat ve tam soğumayı kontrol et.',
        ],
        measure: 'Köz sürtünme durduktan sonra kendi kendine kısa süre kızarıyor. Kullanım sonunda ateş alanı tamamen soğumuş.',
        troubleshoot: 'Yalnız açık renk odun tozu oluşuyorsa malzemenin kuruluğunu, milin temasını ve düzenin sabitliğini kontrol et. Koşullar uygun değilse bırak.',
        stop: 'Yerel yasak, rüzgâr, yanıcı çevre, uygun gözetim veya söndürme suyu eksikliğinde ateş yakma. Kapalı alanda deneme.',
      },
      sources: [fire],
      challenge: { kind: 'choice', prompt: 'Sürtünme durunca odun tozu kızarmaya devam ediyor. Bir sonraki adım ne?', options: [
        { text: 'Islak ve kalın oduna gömerim.', correct: false, feedback: 'Kalın veya ıslak malzeme küçük közü söndürebilir.' },
        { text: 'Közü kuru çıra yuvasına aktarır ve gözeterek hafif hava veririm.', correct: true, feedback: 'Küçük közden kontrollü aleve geçiş için kuru, ince malzeme kullanılır.' },
        { text: 'Kapalı barınağa taşırım.', correct: false, feedback: 'Açık ateşi kapalı alana taşıma. İzinli ve gözetimli dış alanı kullan.' },
      ] },
    },
    {
      id: 'stok', title: 'Stoku say ve görevi devret', theme: 'supplies',
      story: 'Akşam sayımında Aion güvenli su kaplarını ayırdı. Sabah görevlisi kalan miktarı yalnız bu kayıttan öğrenecek.',
      lesson: 'Stok hesabı başlangıç + giriş − çıkıştır. Ölçülen miktar hesapla uyuşmuyorsa farkı yaz ve sebebi kontrol et. Su durumu, miktar, sorumlu ve sonraki kontrol ayrı alanlardır.',
      card: {
        materials: 'Defter, aynı hacim birimi ve güvenli stok durumunu gösteren etiket.',
        steps: [
          'Başlangıç miktarını ve birimini yaz.',
          'Her girişi ve her çıkışı aynı birimle kaydet.',
          'Kalanı hesapla ve fiziksel ölçümle karşılaştır.',
          'Sonraki kontrol saatini ve işi devralacak kişiyi yaz.',
        ],
        measure: 'İkinci görevli kayıttan beklenen miktarı hesaplıyor ve ayrı sayımla karşılaştırıyor.',
        troubleshoot: 'Fark varsa saat, birim, eksik giriş veya sızıntı gibi olasılıkları kontrol et. Sebebi doğrulanmadan kesin yazma.',
        stop: 'İçilebilirliği belirsiz kapları güvenli stok sayımına katma.',
      },
      challenge: { kind: 'number', prompt: 'Başta 12 litre güvenli su vardı. 4 litre eklendi, 3 litre kullanıldı. Kaç litre kaldı?', answer: 13, unit: 'L', feedback: '12 + 4 − 3 = 13 litre. Gerçek sayım farklıysa farkı kaydedip nedeni kontrol et.', hint: 'İlk miktara geleni ekle, kullanılanı çıkar.' },
    },
    {
      id: 'ilk-gece', title: 'Yağmur gelmeden planı değiştir', theme: 'shelter',
      story: 'Akşam rüzgârı arttı. Dere yükseliyor. Su kabı, barınak yeri ve ısı kaynağı hakkında yeniden karar vermek gerekiyor.',
      lesson: 'Bir plan koşul değiştiğinde yeniden sınanır. Acil riski azalt, güvenli kaynağı ayır ve ısıyı bulunduğun ortama göre düzenle. Sonraki görevli kararın nedenini bilsin.',
      card: {
        materials: 'Kamp krokisi, temiz su kaydı ve görev tahtası.',
        steps: [
          'Yeni gözlemi yaz ve etkilediği önceki kararları işaretle.',
          'Tehlike altındaki kişileri güvenli konuma al ve çıkış yolunu doğrula.',
          'Güvenli su, kuru barınak ve yalıtım için görev sırasını güncelle.',
          'Sorumluyu, yedeğini ve sonraki kontrol saatini yaz.',
        ],
        measure: 'İkinci kişi yeni planla kamp yerini, güvenli suyu ve kontrol saatini buluyor.',
        troubleshoot: 'Plan değiştiği halde eski iş tahtası duruyorsa üzerindeki geçersiz kararları işaretle ve ekibe güncel kaydı göster.',
        stop: 'Yükselen suya, kuvvetli rüzgârda ateşe veya güvenliği belirsiz bir barınağa dönme.',
      },
      sources: [flood, water, fire],
      challenge: { kind: 'choice', prompt: 'Bu gece için hangi plan güvenli gözlemlere dayanıyor?', options: [
        { text: 'Yüksek zemine geç, kapalı güvenli suyu ayır, kuru yalıtımı kur.', correct: true, feedback: 'Taşkın riskini, güvenli suyu ve kuvvetli rüzgârda ısı ihtiyacını birlikte ele aldın.' },
        { text: 'Dere yatağında kal, su berraksa kullan, ateşi büyüt.', correct: false, feedback: 'Bu düzen yükselen suyu, görünmeyen kirleticileri ve rüzgârın etkisini hesaba katmıyor.' },
        { text: 'Dik yamaç dibine geç, kapalı barınakta kömür yak.', correct: false, feedback: 'Kaya düşmesi ile kapalı alanda karbonmonoksit riskini azaltan bir yer ve ısı planı seç.' },
      ] },
    },
  ],
} satisfies Chapter
