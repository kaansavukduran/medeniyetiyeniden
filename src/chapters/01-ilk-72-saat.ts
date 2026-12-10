import type { Chapter } from '../content.ts'
import { note } from '../lessons.ts'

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
      story: 'Dere kıyısındasın. Yukarı dallarda kuru ot var. Deftere önce gördüğünü yaz.',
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
      history: note('Mısır’da Kahire’nin Ravda Adası’ndaki Nil ölçeği 861’de inşa edildi. Taşkın seviyesi bu sabit noktadan okunuyordu. Dallardaki izleri karşılaştırırken sen de iki yüksekliği aynı yer çizgisinden ölçebilirsin.', 'Mısır Turizm ve Eski Eserler Bakanlığı · Ravda Nil ölçeği', 'https://egymonuments.gov.eg/en/monuments/rawda-island-nilometer/'),
      sources: [flood],
      example: 'Defterde iki satır var. Gözlem · Dalda çamur ve kuru ot birikmiş. Yorum · Su bu yüksekliğe ulaşmış olabilir. Başka dalda benzer bir iz aramak yorumu sınamaya yardım eder.',
      lab: 'observation',
    },
    {
      id: 'su', title: 'Suyu kaynaktan kaba kadar koru', theme: 'river',
      story: 'Kampta iki kap var. Biri kapalı içme suyu, diğerinde dere suyu. Kapların yanında iki farklı etiket duruyor.',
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
      history: note('1854’te Londra’da John Snow, koleraya yakalanan kişilerin suyu nereden aldığını araştırdı. Broad Street pompası birçok kayıtta ortaktı. Bir kaba kaynağını yazmak, sonradan aynı suyu kullananları bulmayı sağlar.', 'CDC · John Snow ve Broad Street pompası', 'https://www.cdc.gov/mmwr/preview/mmwrhtml/mm5334a1.htm'),
      sources: [water, sanitation],
      example: 'Kapalı içme suyu ile dere suyu farklı kaplara konur. İkisinin de kaynak ve saat etiketi vardır. Dere kıyısında yakıt izi görülürse su ayrı tutulur ve güvenilir kaynak kullanılır.',
      lab: 'water',
    },
    {
      id: 'barinak', title: 'Barınağı su yolunun dışına kur', theme: 'shelter',
      story: 'Aşağıda alçak bir düzlük, yukarıda sağlam bir zemin var. Yağmurdan sonra bu iki yer aynı kalmayacak.',
      lesson: 'Barınak kuru kalma, rüzgârı azaltma ve güvenli çıkış içindir. Taşkın çizgisi, dik yamaç, ölü dallar ve tek çıkış yolu yer seçimini değiştirir.',
      card: {
        materials: 'Basit kroki. Kuru katman, örtü ve varsa uygun bir mat.',
        steps: [
          'Taşkın izlerini ve suyun akabileceği çukurları güvenli bir konumdan işaretle.',
          'Düşebilecek dalları ve dik yamaç diplerini ele. Aday yerde güvenli çıkış yolu göster.',
          'Rüzgârı kes ve kuru katmanı zeminden ayır. Geçici örtüyü kullanmadan önce bağlantılarını kontrol et.',
          'Kapalı temiz suyu ve atık noktasını krokide ayrı göster. Akışın atığı suya ve gıda alanına taşıyabileceği yolu incele.',
          'Kroki üzerinde bir sağanak senaryosu dene. Islanabilecek noktaları işaretle ve dereyi geçmeden kullanabileceğin çıkış yolunu tarif et.',
        ],
        measure: 'Bir ekip arkadaşı krokiden kampı ve çıkışı buluyor. Yağmurda suyun nereye gideceğini tarif edebiliyor.',
        troubleshoot: 'Eğim suyu barınağa taşıyorsa zemini zorlamak yerine daha uygun yer seç.',
        stop: 'Sel suyu veya düşme tehlikesi olan bölgeye girme. Zemin ya da yapı güvenliğinden emin değilsen güvenli alternatifi kullan.',
      },
      history: note('ABD’deki Grand Canyon Ulusal Parkı, kampçılara kuru dere yataklarının dışında konaklamalarını söyler. Uzakta yağan yağmur kampın üzerinde hiç bulut görünmeden yatağı doldurabilir.', 'ABD Ulusal Park Servisi · Grand Canyon’da hava tehlikeleri', 'https://www.nps.gov/grca/planyourvisit/weather-dangers.htm'),
      sources: [flood, sanitation],
      example: 'Üst düzlükteki barınak ve taş terastaki su kabı taşkın hattının dışında. Atık aşağıdaki ayrı sekide, çıkış kuru sırt yolunda.',
      lab: 'camp',
    },
    {
      id: 'ates', title: 'Isıyı hazırla ve kontrol et', theme: 'fire',
      story: 'Kuru çıra aramadan önce söndürme suyunu hazırla. Isınmayı güvenle bitirebileceğin bir düzen kuruyorsun.',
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
      example: 'Önce izin, yer ve rüzgâr gözden geçirilir. Hazırlık uygunsa kontrollü küçük alev gözetilir. Kullanım, alan tamamen soğuyunca biter.',
      lab: 'fire',
    },
    {
      id: 'surtnme', title: 'Hazır tutuşturucu yoksa közü tanı', theme: 'fire',
      story: 'Kuru odun ve bir çıra yuvası hazır. Sürtünme önce bir köz oluşturur. Alevi ayrı yönetirsin.',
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
      history: note('Tutankhamun’un mezarında bulunan ahşap düzeneğin oyuklarına küçük bir mil oturuyordu. Harry Burton’ın 1927 ile 1930 arasında çektiği fotoğrafta oyuklar hâlâ seçiliyor. Modelde parlayan odun tozunu o temas noktasında izle.', 'Metropolitan Museum · Ateş yakma düzeneğinin arşiv fotoğrafı', 'https://www.metmuseum.org/art/collection/search/893199'),
      sources: [fire],
      example: 'Sürtünme durduktan sonra kızarmaya devam eden küçük bölge közdür. Alevden önce görülen bu aşamayı renk ve süreyle ayırt edebilirsin.',
      lab: 'ember',
    },
    {
      id: 'stok', title: 'Stoku say ve görevi devret', theme: 'supplies',
      story: 'Akşam sayımında güvenli su kapları ayrıldı. Sabah görevlisi kalan miktarı yalnız bu kayıttan öğrenecek.',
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
      history: note('Mezopotamya’dan kalan bir kil tablette arpa ve bir buğday türünün dağıtımı ayrı kaydedilmiş. Bugün su nöbetini devrederken de aynı ilke işe yarar. Hangi maldan ne kadar çıktığını yazan ikinci kişi kalanı yeniden hesaplayabilir.', 'Metropolitan Museum · Tahıl dağıtım tableti', 'https://www.metmuseum.org/art/collection/search/327384'),
      example: 'Deftere başlangıç, eklenen ve kullanılan su aynı birimle girilir. Kalan miktar otomatik hesaplanır ve fiziksel sayımla karşılaştırılır.',
      lab: 'stock',
    },
    {
      id: 'ilk-gece', title: 'Yağmur gelmeden planı değiştir', theme: 'shelter',
      story: 'Akşam ekibi taş sırta ulaştı. Gece sağanağından önce buraya uygun bir plan hazırla ve nöbete devret.',
      lesson: 'Bir plan koşul değiştiğinde yeniden sınanır. Acil riski azalt, güvenli kaynağı ayır ve ısıyı bulunduğun ortama göre düzenle. Sonraki görevli kararın nedenini bilsin.',
      card: {
        materials: 'Kamp krokisi, temiz su kaydı ve görev tahtası.',
        steps: [
          'Yeni gözlemi yaz ve etkilediği önceki kararları işaretle.',
          'Tehlike altındaki kişileri güvenli konuma al ve çıkış yolunu doğrula.',
          'Güvenli su, kuru barınak ve yalıtım için görev sırasını güncelle.',
          'Kamp yeri, çıkış, temiz su ve atık noktasını güncel krokiye geçir. Stok miktarını, sorumluyu ve sonraki kontrol zamanını yaz.',
          'Kaydı bir başkasına ver. Önceki planı görmeden güncel konumları ve yapacağı ilk kontrolü tarif etmesini iste.',
        ],
        measure: 'İkinci kişi yeni planla kamp yerini, güvenli suyu ve kontrol saatini buluyor.',
        troubleshoot: 'Plan değiştiği halde eski iş tahtası duruyorsa üzerindeki geçersiz kararları işaretle ve ekibe güncel kaydı göster.',
        stop: 'Yükselen suya, kuvvetli rüzgârda ateşe veya güvenliği belirsiz bir barınağa dönme.',
      },
      history: note('ABD’de Zion Ulusal Parkı, dar kanyonlara gireceklerin taşkın tahminini kontrol etmesini ister. Debinin aniden yükselmesi veya yukarıdan gelen uğultu, yüksek yere çıkma işaretlerindendir. Nöbet notunda kuru çıkışın yerini önceden tarif et.', 'ABD Ulusal Park Servisi · Zion’da ani taşkınlar', 'https://www.nps.gov/zion/planyourvisit/flash-flood.htm'),
      sources: [flood, water, fire],
      example: 'Taş sırttaki yerleşimin çıkışı kuzey patikasına alınır. Nöbet kaydına yeni kroki, içme suyu miktarı ve yağmur sonrası kontrol girilir.',
      lab: 'night',
    },
  ],
} satisfies Chapter
