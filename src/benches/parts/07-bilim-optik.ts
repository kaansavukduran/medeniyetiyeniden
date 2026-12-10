// Learnable parts of the chapter 7 benches. Contract: README.md, "Kendin dene sahneleri".
import { hue, type BenchPart } from '../../exhibits/parts.ts'

const masa = (detail: string): BenchPart => ({
  id: 'masa', name: 'Deney masası', mass: 20, group: 'Gövde', color: hue.sand[0], explode: [0, 0, 0], stage: 0, carrier: true,
  plain: 'Bütün düzeneğin kurulduğu düz ve sabit masa.',
  like: 'Laboratuvar tezgâhının üstü gibidir.',
  without: 'Parçalar kayar, aynı ölçüm iki kez aynı yerde yapılamaz.',
  detail,
})
const ray = (detail: string): BenchPart => ({
  id: 'ray', name: 'Optik ray', mass: 1, group: 'Gövde', color: hue.sand[1], explode: [0, 0, 0], stage: 0, carrier: true,
  plain: 'Parçaların aynı düz çizgide kaydığı iki çubuk ve üstündeki cetvel.',
  like: 'Perde rayı gibi, üstündeki her şeyi bir çizgide tutar.',
  without: 'Nesne, mercek ve ekran aynı eksende kalmaz, ölçüm şaşar.',
  detail,
})

export default {
  'bilim-optik/deney': [
    masa('İki kap aynı masada, aynı ortamda durur; ortam da sabit tutulan koşullardandır.'),
    {
      id: 'kap', name: 'İki eşit kap', mass: 2.4, group: 'Deney', color: hue.teal[0], explode: [0, 0, -1.1], stage: 1,
      plain: 'Aynı miktar suyla doldurulan iki özdeş kap; biri karşılaştırma için açık kalır.',
      like: 'Aynı tarifi iki tencerede pişirip tek bir şeyi değiştirmek gibidir.',
      without: 'Fark neye göre ölçülecek belli olmaz.',
      detail: 'Su oda sıcaklığına yakın olmalıdır; kaynar su kullanılmaz. Kaplar, su miktarı ve ortam iki tarafta aynıdır.',
    },
    {
      id: 'yalitim', name: 'Yalıtım katmanı', mass: .1, group: 'Deney', color: hue.orange[0], explode: [0, 1.5, 0], stage: 0,
      plain: 'İkinci kaba sarılabilen ve çıkarılabilen sargı: sınanan değişken olabilir.',
      like: 'Çaydanlığa geçirilen örgü kılıf gibidir.',
      without: 'Yalıtımın etkisi sınanamaz; bu görevde ise yalıtım iki kapta da aynı kalmalıdır.',
      detail: 'Yalıtım ısı geçişini yavaşlatır. Görevde değişen tek şey başlangıç sıcaklığıdır, yalıtım değişirse fark ona da bağlanır.',
    },
    {
      id: 'termometre', name: 'Termometreler', mass: .1, group: 'Ölçüm', color: hue.red[0], explode: [.9, 0, 0], stage: 0,
      plain: 'Her kabın yanında sıcaklığı gösteren ölçek; pirinç çizgi başlangıcı işaretler.',
      like: 'Ateş ölçerken kullanılan derece gibidir.',
      without: 'Sıcaklık yalnız elle tahmin edilir, fark kaydedilemez.',
      detail: 'Termometrenin güvenli aralığına uyulur. Sistematik bir fark varsa önce aletin referansı kontrol edilir.',
    },
    {
      id: 'saat', name: 'Kronometreler', mass: .2, group: 'Ölçüm', color: hue.yellow[0], explode: [0, 0, 1.1], stage: 0,
      plain: 'Her kabın ölçüm süresini tutan saat.',
      like: 'Yumurta haşlarken kurulan zamanlayıcı gibidir.',
      without: 'Ölçümlerin aynı anda yapıldığı bilinmez.',
      detail: 'İki kap aynı aralıkla ölçülür. Ölçüm süresi kısalırsa o da ikinci bir değişken olur.',
    },
    {
      id: 'ekran', name: 'Kayıt ekranı', mass: .3, group: 'Ölçüm', color: hue.blue[0], explode: [1.2, 0, 0], stage: 1,
      plain: 'İkinci kap ile ilk kap arasındaki son ölçüm farkını yazan ekran.',
      like: 'Maç sonundaki skor tabelası gibidir.',
      without: 'Gözlem ile açıklama ayrı kaydedilemez.',
      detail: 'İkinci kişi kayıttan tek değişkeni söyleyip aynı ölçümü tekrarlayabilmelidir.',
    },
  ],
  'bilim-optik/odak': [
    masa('Optik ray masaya sabittir. Parçalara ayırınca masa ile ray yerinde kalır.'),
    ray('Raydaki cetvel nesnenin ve ekranın merceğe uzaklığını santimetre olarak okutur.'),
    {
      id: 'mercek', name: 'Dışbükey mercek', mass: .05, group: 'Optik', color: hue.teal[0], explode: [0, 1.2, 0], stage: 1,
      plain: 'Ortası kalın, kenarı ince cam: ışınları bir noktada toplar.',
      like: 'Büyüteç gibidir.',
      without: 'Işınlar toplanmaz, ekranda görüntü oluşmaz.',
      detail: 'Bu merceğin odak uzaklığı 15 cm’dir. Nesne 30 cm öndeyse görüntü öbür tarafta 30 cm’de oluşur.',
    },
    {
      id: 'nesne', name: 'Aydınlık nesne', mass: .2, group: 'Optik', color: hue.orange[0], explode: [-1.2, 0, 0], stage: 1,
      plain: 'Görüntüsü ekrana düşürülen ok biçimli aydınlık hedef.',
      like: 'Duvara yansıtılan slaytın resmi gibidir.',
      without: 'Ekrana düşecek görüntü kalmaz.',
      detail: 'Görevde nesne 60 cm uzağa taşınır; görüntü düzlemi de yer değiştirir.',
    },
    {
      id: 'ekran', name: 'Ekran', mass: .1, group: 'Optik', color: hue.blue[0], explode: [1.2, 0, 0], stage: 1,
      plain: 'Görüntünün düştüğü beyaz yüzey; net yer bulunana kadar ileri geri kaydırılır.',
      like: 'Sinema perdesi gibidir.',
      without: 'Gerçek görüntü havada kalır, görülmez.',
      detail: 'Ekranda oluşan görüntü ters döner. Kenarların en net olduğu yer görüntü düzlemidir.',
    },
    {
      id: 'isinlar', name: 'Işın yolları', mass: .001, group: 'Işık', color: hue.yellow[0], explode: [0, 0, 1], stage: 0,
      plain: 'Okun ucundan çıkan iki ışın; yalnız net görüntü düzleminde ekranda buluşur.',
      like: 'İki fenerin ışığının duvarda aynı noktaya düşmesi gibidir.',
      without: 'Görüntünün neden bir yerde net, başka yerde bulanık olduğu görülmez.',
      detail: 'Güneş’e mercekle bakılmaz, ışık ele veya yanıcı bir yüzeye odaklanmaz.',
    },
  ],
  'bilim-optik/mercek-uretimi': [
    masa('Hedef, mercek ve ekran aynı rayda durur. Parçalara ayırınca masa ile ray yerinde kalır.'),
    ray('Parçalar aynı eksende kalır, böylece görüntüdeki fark yüzeyden mi odaktan mı geliyor ayrılabilir.'),
    {
      id: 'mercek', name: 'Eğitim merceği', mass: .05, group: 'Optik', color: hue.teal[0], explode: [0, 1.3, 0], stage: 1,
      plain: 'Ön ve arka yüzeyi kavisli, çizik olup olmadığı incelenen mercek.',
      like: 'Gözlük camı gibidir.',
      without: 'Görüntü oluşmaz, ölçülecek kalite kalmaz.',
      detail: 'Malzeme, iki yüzeyin biçimi, merkezleme, parlatma ve ölçüm ayrı aşamalardır. Yüzeydeki çizik ışığı dağıtır.',
    },
    {
      id: 'hedef', name: 'Çizgili hedef', mass: .1, group: 'Optik', color: hue.orange[0], explode: [0, 1.2, 0], stage: 1,
      plain: 'Netliği okumayı kolaylaştıran siyah çizgili levha.',
      like: 'Göz doktorunun harf tablosu gibidir.',
      without: 'Bulanıklığı karşılaştıracak bir desen kalmaz.',
      detail: 'Aynı hedef ve aynı ışıkla iki mercek ayrı ayrı ölçülür; merkezde ve kenarda netlik ayrı kaydedilir.',
    },
    {
      id: 'ekran', name: 'Ekran', mass: .1, group: 'Optik', color: hue.blue[0], explode: [0, 1.2, 0], stage: 1,
      plain: 'Hedefin görüntüsünün düştüğü yüzey; odaktan çıkınca çizgiler yayılır.',
      like: 'Projeksiyon perdesi gibidir.',
      without: 'Görüntünün niteliği görülmez.',
      detail: 'Odak bulanıklığı bütün çizgileri birlikte yayar; çizik ise bir yanda dağınık bir hale bırakır.',
    },
    {
      id: 'isik', name: 'Işık demeti', mass: .001, group: 'Işık', color: hue.yellow[0], explode: [0, 0, 1.1], stage: 0,
      plain: 'Hedeften merceğe, mercekten ekrana giden ışık; turuncu kollar çizikten dağılan ışıktır.',
      like: 'Tozlu odada görünen güneş ışığı gibidir.',
      without: 'Bulanıklığın kaynağı gözle izlenemez.',
      detail: 'Bir görüntü çıkması, yüzeyin bütün alanlarda aynı kalitede olduğu anlamına gelmez.',
    },
    {
      id: 'defter', name: 'Kayıt defteri', mass: .2, group: 'Kayıt', color: hue.green[0], explode: [0, .8, .8], stage: 0,
      plain: 'Bulanıklığın kaynağının yazıldığı defter: odaktan mı, yüzeyden mi.',
      like: 'Doktorun teşhisi yazdığı kart gibidir.',
      without: 'Biçim ile görüntü niteliği ayrı ayrı kaydedilmez.',
      detail: 'Evde cam taşlama yapılmaz. Profesyonel işlem toz kontrolü, eğitim ve koruyucu donanım ister.',
    },
  ],
  'bilim-optik/soguk-zincir': [
    masa('Dolap ile termometreler aynı masada durur. Parçalara ayırınca masa yerinde kalır.'),
    {
      id: 'dolap', name: 'Soğuk dolap', mass: 20, group: 'Gövde', color: hue.sand[1], explode: [0, 0, 0], stage: 0, carrier: true,
      plain: 'Ürünleri soğuk tutan, önü açık gösterilmiş dolap.',
      like: 'Evdeki buzdolabı gibidir.',
      without: 'Ürünler ortam sıcaklığına ısınır.',
      detail: 'Yalıtım ısı geçişini yavaşlatır, soğutucu ise ısıyı başka yere taşır.',
    },
    {
      id: 'raf', name: 'Raflar ve ürünler', mass: 2, group: 'Ürün', color: hue.teal[0], explode: [0, 0, 1.5], stage: 1,
      plain: 'Dolaptaki iki raf ve etiketli kutular; sıcaklık sıfırın altına inince buzlanır.',
      like: 'Buzdolabındaki süt ve ilaç kutuları gibidir.',
      without: 'Korunacak ürün kalmaz.',
      detail: 'Gıda, sağlık malzemesi ve ölçüm ekipmanı ayrı işaretlenir. Kesintide etkilenen ürün ayrılır ve yetkili değerlendirme istenir.',
    },
    {
      id: 'sensor', name: 'Ölçüm ucu', mass: .05, group: 'Ölçüm', color: hue.yellow[0], explode: [0, 0, 1.6], stage: 0,
      plain: 'Dolabın içindeki sıcaklığı ölçen ve kabloyla termometreye bağlı uç.',
      like: 'Fırının içine konan et termometresi gibidir.',
      without: 'Dolabın içi değil, dışarısı ölçülür.',
      detail: 'Ölçüm noktası ve kayıt sıklığı önceden yazılır.',
    },
    {
      id: 'termometre', name: 'İlk ve son kayıt', mass: .2, group: 'Ölçüm', color: hue.red[0], explode: [0, 0, -1.1], stage: 1,
      plain: '−5 °C ile 20 °C arasını gösteren iki termometre: soldaki ilk, sağdaki son kayıt.',
      like: 'Sabah ve akşam tartıldığında yazılan iki kilo gibidir.',
      without: 'Koşulun ne zaman değiştiği görülmez.',
      detail: 'Sıvı sıfırın altına inince maviye döner. Görevde son kayıt 0 °C’nin altında olmalıdır.',
    },
    {
      id: 'sifir', name: 'Sıfır çizgisi', mass: .001, group: 'İşaretler', color: hue.blue[0], explode: [0, 1.1, 0], stage: 0,
      plain: 'İki termometreyi kesen 0 °C çizgisi.',
      like: 'Denizde su seviyesini gösteren işaret gibidir.',
      without: 'Sıcaklığın donma noktasının altına inip inmediği hemen görülmez.',
      detail: 'Aynı çizgi iki termometrede aynı yükseklikte durur, karşılaştırma kolaylaşır.',
    },
    // Annotation: An arrow drawn from the first reading to the last on the record sheet: a drawing, not a thing on the table.
    {
      id: 'degisim', name: 'Değişim oku', mass: .001, group: 'İşaretler', color: hue.orange[0], explode: [0, 0, 1.1], stage: 0, annotation: true,
      plain: 'İlk kayıttan son kayda çizilen ok: değişim = son − ilk.',
      like: 'Haritada iki şehir arasındaki yol çizgisi gibidir.',
      without: 'Farkın yönü ve büyüklüğü ayrıca hesaplanır.',
      detail: 'Örnek kayıt 4 °C’den 7 °C’ye çıkarsa değişim +3 °C’dir. Tıbbi ve gıda ürünlerinde ürüne özel saklama talimatı kullanılır.',
    },
  ],
} satisfies Record<string, BenchPart[]>
