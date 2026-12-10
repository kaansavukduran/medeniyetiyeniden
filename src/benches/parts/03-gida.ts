// Learnable parts of the chapter 3 benches. Contract: README.md, "Kendin dene sahneleri".
import { hue, type BenchPart } from '../../exhibits/parts.ts'

const tahta = (detail: string): BenchPart => ({
  id: 'tahta', name: 'Deney tahtası', mass: 6, group: 'Gövde', color: hue.sand[0], explode: [0, 0, 0], stage: 0, carrier: true,
  plain: 'Bütün düzeneğin üstünde durduğu ayaklı tahta.',
  like: 'Bir maketin durduğu taban gibidir.',
  without: 'Parçaların birbirine göre yeri kalmaz.',
  detail,
})

export default {
  'gida-depo/toprak': [
    tahta('İki parsel aynı tahtada yan yana durur, böylece aynı gün aynı ışıkta bakılır. Parçalara ayırınca tahta yerinde kalır.'),
    {
      id: 'parsel-a', name: 'Parsel A', mass: 15, group: 'Parseller', color: hue.green[0], explode: [-.9, 0, -.6], stage: 1,
      plain: 'Karşılaştırma için koşulları değiştirilmeyen deneme alanı.',
      like: 'Bir deneyde hiçbir şey yapılmayan kontrol bardağı gibidir.',
      without: 'Değişikliğin neye göre ölçüleceği kalmaz.',
      detail: 'İngiltere’deki Broadbalk buğday deneyi 1843’te başladı; ayrı parsellerin uygulamaları ve hasatları kayda alındı.',
    },
    {
      id: 'parsel-b', name: 'Parsel B', mass: 15, group: 'Parseller', color: hue.green[1], explode: [.9, 0, -.6], stage: 1,
      plain: 'Koşullarından biri değiştirilen ikinci deneme alanı.',
      like: 'Deneyde tek bir şeyin değiştirildiği ikinci bardak gibidir.',
      without: 'Bir koşulun etkisi sınanamaz.',
      detail: 'Görevde örtü ve başka tohum partisi kaldırılır, iki parsel arasında yalnız su farklı kalır.',
    },
    {
      id: 'ortu', name: 'Örtü', mass: .4, group: 'Örtü', color: hue.yellow[0], explode: [0, 1.3, 0], stage: 0,
      plain: 'Parsel B’nin üstüne kemerlerle gerilen saydam örtü.',
      like: 'Küçük bir sera gibidir.',
      without: 'Parsel güneşe, yağmura ve rüzgâra öbürüyle aynı açıktır.',
      detail: 'Örtü de farklıysa değişimi suya bağlayamazsın. Su sınanırken örtü kaldırılır.',
    },
    {
      id: 'kova', name: 'Sulama kabı', mass: 1.5, group: 'Su', color: hue.blue[0], explode: [0, .95, -1.4], stage: 0,
      plain: 'Parsel B’ye farklı miktarda su veren kap.',
      like: 'Saksı sulayan bir emzikli kova gibidir.',
      without: 'İki parsel aynı suyu alır, suyun etkisi görülmez.',
      detail: 'Tohum, su ve gözlem zamanı aynı tutulur; tek bir koşul değiştirilir. Kap, parselin arkasındaki bir dikmenin kolunda asılı durur.',
    },
    {
      id: 'nem', name: 'Nem şeritleri', mass: .05, group: 'Su', color: hue.blue[1], explode: [0, .6, .7], stage: 0,
      plain: 'Her parselin önünde toprağın nemini gösteren mavi şerit.',
      like: 'Bir bardaktaki su seviyesi gibidir.',
      without: 'Suyun toprağa geçip geçmediği görülmez.',
      detail: 'Parsel B daha çok su alınca onun şeridi uzar.',
    },
  ],
  'gida-depo/cikis-orani': [
    tahta('Fide tepsisi bu tahtanın üstüne konur. Parçalara ayırınca tahta ve tepsi yerinde kalır.'),
    {
      id: 'tepsi', name: 'Fide tepsisi', mass: 1.2, group: 'Gövde', color: hue.sand[1], explode: [0, 0, 0], stage: 0, carrier: true,
      plain: 'Otuz gözün dizildiği metal tepsi.',
      like: 'Yumurta kolisi gibidir.',
      without: 'Gözler dağılır, hangi tohumun nerede olduğu karışır.',
      detail: 'Aynı tepsideki tohumlar aynı partiden, aynı gün ekilir. Oran bu partinin bu koşullardaki sonucudur.',
    },
    {
      id: 'gozler', name: 'Ekim gözleri', mass: .05, group: 'Ekim', color: hue.orange[0], explode: [0, .25, 0], stage: 2,
      plain: 'Her tohum için bir göz; dolu göz sayısı ekilen tohum sayısıdır.',
      like: 'Sınıftaki sıralar gibi, her öğrenciye bir yer.',
      without: 'Ekilen tohum sayılamaz, oranın paydası kaybolur.',
      detail: 'Çıkış oranı = çıkan fide ÷ ekilen tohum × 100. Pay ve payda ayrı kaydedilir.',
    },
    {
      id: 'tohumlar', name: 'Tohumlar', mass: .03, group: 'Ekim', color: hue.yellow[0], explode: [0, .5, 0], stage: 1,
      plain: 'Gözlere ekilen tohumlar.',
      like: 'Toprağa gömülen küçük kumbaralar gibidir.',
      without: 'Tohum ekilmezse sayılacak fide de olmaz, oran hesaplanamaz.',
      detail: 'Friedrich Nobbe 1869’da Tharandt’ta tohum inceleme istasyonu kurdu; tohum kalitesini karşılaştırmak için ortak deneme yöntemleri gelişti.',
    },
    {
      id: 'fideler', name: 'Fideler', mass: .05, group: 'Çıkış', color: hue.green[0], explode: [0, 1, 0], stage: 0,
      plain: 'Tohumlardan çıkan filizler; sayıları oranın payıdır.',
      like: 'Yoklamada “burada” diyen öğrenciler gibidir.',
      without: 'Oranın payı sıfır olur.',
      detail: '20 tohumdan 14 fide %70, 20 tohumdan 8 fide %40 çıkış eder.',
    },
    {
      id: 'fazla', name: 'Fazla sayım', mass: .01, group: 'Hata', color: hue.red[0], explode: [.9, 0, 0], stage: 0,
      plain: 'Ekilen tohumdan fazla sayılan fideler; tepsinin dışında kırmızı görünür.',
      like: 'Sınıf mevcudundan fazla çıkan yoklama gibidir.',
      without: 'Sayım hatası gözden kaçabilir.',
      detail: 'Çıkan fide ekilen tohumdan fazla olamaz. Böyle bir sayımda sayım ya da parti sınırı yeniden gözden geçirilir.',
    },
  ],
  'gida-depo/parti': [
    tahta('Raf ve tezgâh aynı tahtada, birbirinden ayrı durur. Parçalara ayırınca tahta yerinde kalır.'),
    {
      id: 'raf', name: 'Tohumluk rafı', mass: 3, group: 'Depolama', color: hue.teal[0], explode: [.9, 0, -.4], stage: 2,
      plain: 'Tohumluğun tüketimden ayrı saklandığı raf.',
      like: 'Buzdolabında yalnız bebeğin mamasına ayrılmış raf gibidir.',
      without: 'Tohumluk tüketim kabının yanında kalır, karışabilir.',
      detail: 'Tüketime ayrılan parti ile kuru tohumluk fiziksel olarak ayrı tutulur.',
    },
    {
      id: 'tezgah', name: 'Tüketim tezgâhı', mass: 4, group: 'Depolama', color: hue.teal[1], explode: [-.6, 0, -.8], stage: 2,
      plain: 'Tüketilecek partinin durduğu tezgâh.',
      like: 'Mutfakta her gün kullanılan dolap gibidir.',
      without: 'Tüketim partisinin belli bir yeri olmaz.',
      detail: 'Gıda, tohumluk ve şüpheli ürünler ayrı izlenir.',
    },
    {
      id: 'sol-kap', name: 'Sol kap', mass: 2.5, group: 'Partiler', color: hue.orange[0], explode: [0, .9, 0], stage: 1,
      plain: '12 Ağustos hasadının tüketim partisi.',
      like: 'Üstünde son kullanma tarihi olan bir paket gibidir.',
      without: 'Tüketilecek parti kalmaz.',
      detail: 'Bir parti aynı işlemi görmüş, kaynağı belli bir grup üründür. Ekim için açılırsa yanlış parti açılmış olur.',
    },
    {
      id: 'sag-kap', name: 'Sağ kap', mass: 2.5, group: 'Partiler', color: hue.green[0], explode: [0, .9, 0], stage: 1,
      plain: '15 Ağustos hasadının tohumluk partisi.',
      like: 'Gelecek yıl için ayrılmış bir kumbara gibidir.',
      without: 'Gelecek ekim için tohum kalmaz.',
      detail: 'Görevde ekim için bu kap açılır. Etiket partiyi tanıtır, ayrı raf karışmayı önler.',
    },
    {
      id: 'kapaklar', name: 'Kapaklar', mass: .2, group: 'Kayıt', color: hue.violet[0], explode: [0, 1.4, -.3], stage: 0,
      plain: 'Kapların ağzını kapatan ve ekim günü açılan kapaklar.',
      like: 'Kavanoz kapağı gibidir.',
      without: 'Partiler açıkta kalır, hangisinin açıldığı izlenemez.',
      detail: 'Gen bankalarında tohum örneğinin geldiği ülke ve toplayıcı numarası örnekle birlikte saklanır. Torba değişse de kayıt numarası kalırsa geçmiş bulunur.',
    },
  ],
  'gida-depo/stok-ve-tohum': [
    tahta('Üç terazi aynı tahtada yan yana durur; toplam hasat üçüne bölünür. Parçalara ayırınca tahta yerinde kalır.'),
    {
      id: 'tohumluk', name: 'Tohumluk terazisi', mass: 2.5, group: 'Paylar', color: hue.yellow[0], explode: [-.8, 0, -.9], stage: 1,
      plain: 'Gelecek ekim için ayrılan tohumluğu tartan terazi.',
      like: 'Gelecek yıl için kenara konan birikim gibidir.',
      without: 'Gelecek ekime tohum kalmaz.',
      detail: 'ICARDA, Suriye’deki gen bankasını işletmek güçleşince 2015’ten itibaren Svalbard’da ayırdığı örnekleri geri çekti ve Lübnan ile Fas’ta koleksiyonu yeniden kurdu.',
    },
    {
      id: 'kayip', name: 'Kayıp terazisi', mass: 2.5, group: 'Paylar', color: hue.red[0], explode: [0, 0, -1.1], stage: 1,
      plain: 'Bozulan ya da kaybolan miktarı tartan terazi.',
      like: 'Çürüyen meyvelerin ayrıldığı kova gibidir.',
      without: 'Kayıp tüketimin içinde kalır, güvenli miktar fazla görünür.',
      detail: 'Kayıp, gelecek ay için güvenli kullanılabilir miktardan düşülür. Görevde kayıp 5 kg olarak verilir.',
    },
    {
      id: 'tuketim', name: 'Tüketim terazisi', mass: 2.5, group: 'Paylar', color: hue.green[0], explode: [.8, 0, -.9], stage: 1,
      plain: 'Tüketime kalan miktarı tartan terazi.',
      like: 'Ay sonuna kadar harcanacak bütçe gibidir.',
      without: 'Ne kadar yiyecek kaldığı bilinmez.',
      detail: 'Toplam − tohumluk − kayıp = tüketim. 45 − 10 − 5 = 30 kg.',
    },
    {
      id: 'esik', name: '30 kg çizgisi', mass: .3, group: 'Sınır', color: hue.blue[0], explode: [0, .8, .5], stage: 0,
      plain: 'Tüketime en az kalması gereken 30 kg’ı gösteren çizgi.',
      like: 'Depodaki “en az bu kadar kalsın” çizgisi gibidir.',
      without: 'Tohumluğa ne kadar ayrılabileceği bilinmez.',
      detail: 'Tüketim 30 kg’ın altına düşerse tohumluk azaltılır. En çok tohumluk, tüketimi tam 30 kg’da bırakır. Çizgi iki ince dikmeye takılı bir çıtadır.',
    },
  ],
} satisfies Record<string, BenchPart[]>
