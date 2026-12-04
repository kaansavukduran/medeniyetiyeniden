export interface Dial {
  label: string
  unit: string
  min: number
  max: number
  value: number
  step?: number
  options?: string[]
}

export interface Bench {
  title: string
  controls: Dial[]
  reading: (values: number[]) => string
  saveStock?: (values: number[]) => number
}

export const format = (value: number) => value.toLocaleString('tr-TR', { maximumFractionDigits: 2 })
const dial = (label: string, unit: string, min: number, max: number, value: number, step?: number) =>
  ({ label, unit, min, max, value, step })
const toggle = (label: string, value = 0) => dial(label, '', 0, 1, value)
const steps = (label: string, options: string[], value = 0): Dial =>
  ({ ...dial(label, '', 0, options.length - 1, value), options })
const amount = (value: number, unit: string) => format(value) + ' ' + unit
const remaining = ([start, added, used]: number[]) => start + added - used

export const benches = {
  observation: {
    title: 'Saha defteri', controls: [toggle('İkinci dalda da birikinti var')],
    reading: ([other]) => other ? 'İki ayrı dalda aynı hizada birikinti var. Bu gözlem taşkın ihtimalini güçlendirir. Tarihini yine bu izlerden belirleyemezsin.'
      : 'İlk daldaki çamur ve ot gözlemdir. Taşkın olası açıklamadır. İkinci işareti inceleyerek yorumu destekleyecek kanıt arayabilirsin.',
  },
  water: {
    title: 'Su kaplarını ayır', controls: [toggle('Kıyıda yakıt izi'), toggle('İçme suyu kabı kapalı', 1)],
    reading: ([fuel, lid]) => (fuel ? 'Yakıt izi varsa dere suyunu ayrı tut ve güvenilir başka kaynak kullan. ' : 'Dere suyunu işlem bekleyen su olarak ayrı tut. ') +
      (lid ? 'Kapalı içme suyu kabı taşıma sırasında korunur.' : 'Kap açıkken taşıma sırasında temiz su yeniden kirlenebilir.'),
  },
  fire: {
    title: 'Isınma koşullarını karşılaştır', controls: [toggle('Rüzgâr kuvvetli'), toggle('Kuru yalıtım hazır', 1)],
    reading: ([wind, dry]) => (wind ? 'Rüzgâr kıvılcımları taşıyabilir. Bu koşulda ateş yakma. ' : 'Ateş için izinli dış alan, gözetim ve söndürme hazırlığı gerekir. ') +
      (dry ? 'Kuru katman ve rüzgâr koruması ısı kaybını azaltır.' : 'Önce barınağı ve kuru katmanı hazırla.'),
  },
  ember: {
    title: 'Köz ile alevi ayırt et', controls: [dial('Gözlenen evre', '', 0, 2, 1)],
    reading: ([phase]) => ['Odun tozu kararmış olabilir. Kızaran bir bölge görünmüyorsa kendi kendine yanan bir köz gözlenmiş sayılmaz.',
      'Küçük kızıl bölge sürtünme durduktan sonra parlıyorsa köz oluşmuştur.', 'Alev, közden ayrı bir evredir. Bu gösterimde alevin şeklini ve yükselişini karşılaştır.'][phase],
  },
  stock: {
    title: 'Su defteri', controls: [dial('Başlangıç', 'L', 0, 30, 12), dial('Eklenen', 'L', 0, 20, 4), dial('Kullanılan', 'L', 0, 50, 3)],
    reading: (values) => values[0] + ' + ' + values[1] + ' − ' + values[2] + ' = ' + amount(remaining(values), 'L') +
      (remaining(values) < 0 ? '. Kullanım, kayıtlı miktarı aşmış. Giriş ve çıkış kayıtlarını yeniden say.' : ' güvenli su kaldı.'),
    saveStock: remaining,
  },
  area: {
    title: 'Dikdörtgeni ölç', controls: [dial('Uzunluk', 'm', 1, 8, 4), dial('Genişlik', 'm', 1, 8, 3)],
    reading: ([a, b]) => amount(a,'m') + ' × ' + amount(b,'m') + ' = ' + amount(a * b, 'm²') + '. Kareleri satır satır sayarak sonucu görebilirsin.',
  },
  fit: {
    title: 'Parçayı mastara oturt', controls: [dial('Parça genişliği', 'mm', 12, 32, 22)],
    reading: ([w]) => w > 22 ? amount(w - 22,'mm') + ' fazlalık yuvaya girmeyi engelliyor.' : w < 21 ? amount(22 - w,'mm') + ' boşluk parçanın oynamasına izin veriyor.' : 'Parça 22 mm’lik yuvaya giriyor. Bu modelde hedef açıklık 0–1 mm.',
  },
  field: {
    title: 'İki küçük parsel', controls: [toggle('İkinci parsele örtü ekle', 1), toggle('İkinci parsele farklı miktarda su ver')],
    reading: ([cover, water]) => cover && water ? 'İkinci parselin hem örtüsü hem suyu farklı. Gözlenen farkı tek bir nedene bağlayamazsın.'
      : cover ? 'Örtü tek fark. Aynı anda iki parselde toprağı gözlemleyip kayıt tutabilirsin.'
      : water ? 'Su miktarı tek fark. Bu düzen suyun etkisini karşılaştırır.' : 'Koşullar aynı. Bu düzen doğal farklılığı gözlemek için bir başlangıç sağlar.',
  },
  germination: {
    title: 'Çıkış oranını hesapla', controls: [dial('Ekilen tohum', 'adet', 1, 30, 20), dial('Çıkan fide', 'adet', 0, 30, 14)],
    reading: ([seed, emerged]) => emerged > seed ? 'Fide sayısı bu partideki tohum sayısını aşıyor. Sayımı veya parti sınırını yeniden gözden geçir.'
      : emerged + ' ÷ ' + seed + ' × 100 = %' + format(emerged / seed * 100) + ' çıkış.',
  },
  harvest: {
    title: 'Hasat defteri', controls: [dial('Toplam hasat', 'kg', 0, 80, 40), dial('Tohumluk', 'kg', 0, 30, 6), dial('Kayıp', 'kg', 0, 30, 4)],
    reading: ([total, seed, loss]) => total + ' − ' + seed + ' − ' + loss + ' = ' + amount(total - seed - loss,'kg') +
      (total < seed + loss ? '. Ayrılan miktar toplamı aşıyor.' : ' tüketime ayrılabilir.'),
  },
  lever: {
    title: 'Kaldıracın iki kolu', controls: [dial('Yük', 'N', 1, 12, 6), dial('Yükün kolu', 'cm', 1, 8, 2), dial('Kuvvet kolu', 'cm', 1, 8, 4)],
    reading: ([load, left, right]) => amount(load * left, 'N·cm') + ' momenti ' + amount(right,'cm') + ' kolda dengelemek için ' + amount(load * left / right,'N') + ' gerekir.',
  },
  alignment: {
    title: 'Yatak yüksekliğini değiştir', controls: [dial('İkinci yatak', 'mm', 12, 24, 18)],
    reading: ([height]) => height === 18 ? 'İki yatak 18 mm. Mil yatay ve iki destekle aynı hizada.'
      : 'İkinci yatak ' + amount(Math.abs(height - 18),'mm') + (height > 18 ? ' yüksek. Mil sağa doğru yükseliyor.' : ' alçak. Mil sağa doğru alçalıyor.'),
  },
  gears: {
    title: 'Dişli çiftini çevir', controls: [dial('Giriş çarkı', 'diş', 8, 24, 12, 2), dial('Çıkış çarkı', 'diş', 12, 32, 24, 2), dial('Giriş dönüşü', 'tur', 0, 12, 6, .25)],
    reading: ([input, output, turns]) => format(turns) + ' × ' + input + ' ÷ ' + output + ' = ' + amount(turns * input / output,'tur') + '. Çıkış çarkı ters yönde döner.',
  },
  flow: {
    title: 'Hacim ve süreyi değiştir', controls: [dial('Toplanan su', 'L', 0, 20, 6), dial('Süre', 's', 5, 60, 30, 5)],
    reading: ([litres, seconds]) => litres + ' ÷ ' + seconds + ' = ' + amount(litres / seconds,'L/s') + '. Düşü için yükseklik farkını ayrıca ölç.',
  },
  wheel: {
    title: 'Su çarkından mile', controls: [dial('Akış', 'L/s', 0, 8, 3), toggle('Mil bağlı', 1)],
    reading: ([flow, connected]) => !flow ? 'Akış durduğunda çark ve mil duruyor.' :
      amount(flow, 'L/s') + ' akışta çark dönüyor. ' + (connected ? 'Bağlı mil hareketi doğrudan taşıyor.' : 'Bağlantı açıkken hareket mile ulaşmıyor.'),
  },
  generator: {
    title: 'Krank hızını değiştir', controls: [dial('Krank hızı', 'devir/dk', 0, 100, 40, 5)],
    reading: ([speed]) => amount(speed, 'devir/dk') + (speed ? '. Bu eğitim modelinde daha hızlı hareket daha büyük gösterge sapması oluşturur.' : '. Hareket yokken gösterge sıfıra dönüyor.'),
  },
  energy: {
    title: 'Güç ve süreyi çarp', controls: [dial('Güç', 'W', 0, 50, 10), dial('Çalışma süresi', 'saat', 0, 10, 2, .5)],
    reading: ([power, hours]) => amount(power,'W') + ' × ' + amount(hours,'saat') + ' = ' + amount(power * hours,'Wh') + ' enerji.',
  },
  budget: {
    title: 'Enerji yüklerini seç', controls: [toggle('Haberleşme · 15 Wh',1), toggle('Işık · 10 Wh',1), toggle('Ek lamba · 8 Wh')],
    reading: ([radio, lamp, extra]) => {
      const balance = 25 - radio * 15 - lamp * 10 - extra * 8
      return balance >= 0 ? amount(balance,'Wh') + ' kullanılabilir enerji kaldı.' : 'Seçili yükler bütçeyi ' + amount(-balance,'Wh') + ' aşıyor.'
    },
  },
  focus: {
    title: 'Ekranı ışınlar boyunca taşı', controls: [dial('Mercekten ekrana', 'cm', 12, 54, 30)],
    reading: ([screen]) => screen === 30 ? 'Ekran ışınların kesiştiği 30 cm düzleminde. Görüntü burada net.'
      : 'Ekran birleşme düzleminin ' + amount(Math.abs(screen - 30),'cm') + (screen < 30 ? ' önünde. Işınlar ekranda henüz birleşmiyor.' : ' gerisinde. Işınlar tekrar ayrılmış.'),
  },
  temperature: {
    title: 'İki sıcaklık kaydı', controls: [dial('Başlangıç', '°C', -5, 20, 4), dial('Son kayıt', '°C', -5, 20, 7)],
    reading: ([start, end]) => format(end) + ' − (' + format(start) + ') = ' + amount(end - start,'°C') + ' değişim. Ürün ve bekleme süresi ayrıca kaydedilir.',
  },
  bits: {
    title: 'Basamakları aç ve kapa', controls: [toggle('8’ler',1), toggle('4’ler'), toggle('2’ler',1), toggle('1’ler',1)],
    reading: (values) => values.join('') + ' → ' + values.map((value, i) => value * 2 ** (3 - i)).join(' + ') + ' = ' + values.reduce((sum,v) => sum * 2 + v,0),
  },
  logic: {
    title: 'VE kapısının iki girişi', controls: [toggle('Giriş A',1), toggle('Giriş B')],
    reading: ([a,b]) => a + ' VE ' + b + ' = ' + (a & b) + '. İki giriş de 1 olduğu anda çıkış 1 olur.',
  },
  memory: {
    title: 'Toplam ve eldeyi izle', controls: [toggle('Bit A',1), toggle('Bit B',1), toggle('Yazma sinyali')],
    reading: ([a,b,write]) => a + ' + ' + b + ' → toplam ' + (a ^ b) + ', elde ' + (a & b) +
      (write ? '. Yazma açıkken toplam biti bellek girişine aktarılıyor.' : '. Yazma kapalıyken mevcut bellek değeri korunur.'),
  },
  program: {
    title: 'Talimatı adım adım yürüt', controls: [dial('Adım', '', 0, 3, 0)],
    reading: ([step]) => ['BAŞLA · Yazmaç 0.', 'EKLE 2 · Yazmaç 2.', 'EKLE 3 · Yazmaç 5.', 'DUR · Yazmaç 5 olarak kalır.'][step],
  },
  layers: {
    title: 'Bağlantı desenini kaydır', controls: [dial('Yatay kayma', 'öğretim birimi', -6, 6, 0), dial('Dikey kayma', 'öğretim birimi', -6, 6, 0)],
    reading: ([x,y]) => x === 0 && y === 0 ? 'İki referans da örtüşüyor. Dört bağlantının merkezi karşılığıyla aynı hizada.'
      : 'Üst desen kaydığında bağlantı merkezleri ayrılıyor. Yatay ve dikey sapmayı ayrı izleyebilirsin.',
  },
  straightedge: {
    title: 'Çıtayı çevirip ikinci izi çek',
    controls: [dial('Kenarın orta sapması', 'mm', 0, 6, 2), toggle('Çıtayı ters çevir', 1)],
    reading: ([bend, turned]) => turned ? 'Uçlar aynı kaldı. Ortadaki iki izin arası ' + amount(bend * 2, 'mm') + '. Kenar sapması bu aralığın yarısıdır.'
      : 'İlk çizgiyi kaydettin. Aynı iki ucu kullanarak çıtayı çevir ve ikinci izi gör.',
  },
  ruler: {
    title: 'Kopya cetveli referansın altına taşı',
    controls: [dial('Sıfırın kayması', 'mm', -8, 8, 0), dial('Çizgi aralığı', 'mm', 7, 13, 10)],
    reading: ([offset, spacing]) => 'Kopyanın sıfırı ' + amount(offset, 'mm') + ', beşinci çizgisi ' + amount(offset + 5 * spacing, 'mm') +
      '. Referansta bu iki çizgi 0 mm ve 50 mm. Sıfır kayması ile aralık hatası ayrı ölçülür.',
  },
  batches: {
    title: 'İki hasat partisini takip et',
    controls: [toggle('Hasat tarihlerini etiketle', 1), toggle('Tohumluğu ayrı rafa al', 1)],
    reading: ([labels, separate]) => (labels ? 'Tüketim kabı 12 Ağustos, tohumluk 15 Ağustos etiketiyle izleniyor. ' : 'Tarih etiketi yokken iki hasat gününü raftan ayırt edemezsin. ') +
      (separate ? 'Tohumluk kendi rafında. Sonraki kontrolde her parti ayrı açılır.' : 'Tohumluk tüketim kabının yanında. Ayrı bir raf yanlış kabın açılmasını önleyebilir.'),
  },
  maintenance: {
    title: 'Boştaki milde iki ölçümü karşılaştır',
    controls: [toggle('Sürtünen kapağı ayır', 1), toggle('Yatak yüksekliğini değiştir')],
    reading: ([cover, support]) => 'İlk ölçüm 10 saniyede 4 tur. Yeni ölçüm bu örnekte ' + (4 + cover * 4 + support) + ' tur. ' +
      (cover && support ? 'İki ayar değişti. Farkı tek bir parçaya bağlayamazsın.' : cover ? 'Yalnız kapak ayrıldı. Artış sürtünme gözlemini destekler.' : support ? 'Bu ölçüm yalnız yatak ayarının etkisini gösterir.' : 'Düzen değişmedi. Bu başlangıç ölçümünü tekrar ediyorsun.'),
  },
  jig: {
    title: 'Şablonun dayanma kenarını değiştir',
    controls: [toggle('Şablonu ters çevir'), dial('Kenar boşluğu', 'mm', 0, 8, 0)],
    reading: ([flipped, gap]) => 'İlk işaret soldan 12 mm. İkinci işaret soldan ' + amount((flipped ? 28 : 12) + gap, 'mm') +
      '. Aynı kenara dayamak, iki 40 mm parçadaki işaretin aynı yere düşmesini sağlar.',
  },
  fixture: {
    title: 'Sabitleme, hareket ve ölçümü izle',
    controls: [steps('Tezgâhta yapılan iş', ['Sabitle', 'İşle', 'Ölç'])],
    reading: ([stage]) => ['İş parçasının dayandığı yüzey ve kelepçenin basacağı nokta ayrıdır. Parçanın oynamadığını işlemden önce kontrol et.',
      'Bu kesit modelinde takım yalnız kızak boyunca hareket eder. Parça sabittir. Ölçüm için hareketin tamamen durmasını bekle.',
      'İşlem durmuşken çapı aynı doğrultudan yeniden ölç. Modelde 22 mm başlangıç ölçüsü 20 mm’ye indi.'][stage],
  },
  shutoff: {
    title: 'Krokide bakım için bir kolu ayır',
    controls: [toggle('Üst kol vanası açık'), toggle('Alt kol vanası açık', 1)],
    reading: ([upper, lower]) => (upper ? 'Üst kola su gidiyor. ' : 'Üst kol kapalı. Bakımdan önce o noktada akışın durduğunu doğrula. ') +
      (lower ? 'Alt kol hizmette kalıyor.' : 'Alt kolun beslemesi de kesildi.'),
  },
  message: {
    title: 'Mesajın eksik parçasını yeniden gönder',
    controls: [toggle('İkinci parça alıcıya ulaştı')],
    reading: ([received]) => received ? 'Alıcı geri okur. 1. kuzey patikası, 2. su kabı, 3. sabah. Gönderici sıra ve içeriği kendi kaydıyla karşılaştırır.'
      : 'Alıcı 1. kuzey patikası ile 3. sabahı duydu. İkinci parça eksik. Yalnızca 2. parçayı yeniden gönder.',
  },
  experiment: {
    title: 'Aynı süre boyunca iki kabı karşılaştır',
    controls: [toggle('İkinci kaba yalıtım sar', 1), toggle('İkinci kabı daha sıcak başlat')],
    reading: ([cover, hotter]) => 'İlk kap 40 °C’den 30 °C’ye, ikinci kap ' + (40 + hotter * 10) + ' °C’den ' + (30 + cover * 5 + hotter * 6) +
      ' °C’ye geldi. ' + (hotter ? 'Başlangıçlar farklı. Son sıcaklık farkı tek başına yalıtımı ölçmez.' : cover ? 'Başlangıçlar aynı. Bu örnekte yalıtılan kap 5 °C daha az soğudu.' : 'İki koşul da aynı. Bu ölçüm karşılaştırma kaydıdır.'),
  },
  lensQuality: {
    title: 'Yüzey çizgisini ve görüntüyü ayrı incele',
    controls: [toggle('Yüzeyde çizik var', 1), toggle('Ekran odakta', 1)],
    reading: ([scratch, focus]) => (scratch ? 'Yüzeyde ince bir çizik görülüyor. ' : 'Bu modelde görünür yüzey izi yok. ') +
      (focus ? 'Ekran odakta. ' : 'Ekran odaktan uzakta, görüntünün kenarları dağılıyor. ') +
      (scratch && focus ? 'Odak doğru olsa da çizik çevresinde ışık saçılıyor.' : 'Yüzey gözlemi ile görüntü kaydını ayrı satırlara yaz.'),
  },
  archive: {
    title: 'İkinci cihazdaki kopyayı aç',
    controls: [toggle('Yedek aktarılmış', 1), toggle('Kopya güncel')],
    reading: ([copied, fresh]) => !copied ? 'İkinci cihazda yedek bulunmuyor. Dosya listesinden geri yükleme yapılamaz.' :
      'Kopyadaki örnek kayıt açıldı · EL-KİTABI ' + (fresh ? '3. Kaynakla aynı sürüm.' : '2. Kaynak sürümü 3. Okunabilen yedek bile eski olabilir.'),
  },
  wafer: {
    title: 'Plakanın geçtiği istasyonları izle',
    controls: [steps('Üretim istasyonu', ['Malzeme', 'Plaka', 'Desen', 'Ölçüm'])],
    reading: ([stage]) => ['Malzeme hazırlanır. Bir sonraki istasyon girişte saflığı ve malzeme kaydını karşılaştırır.',
      'Düz plaka elde edilir. Kalınlık ve yüzey durumu desen aktarılmadan önce ölçülür.',
      'Katmanın deseni plakaya aktarılır. İşaretler desenin plaka üzerindeki konumunu gösterir.',
      'Bu ölçüm durağında çizgi ve bağlantı merkezleri referansla karşılaştırılır. Sonuç üretim kaydına girer.'][stage],
  },
  source: {
    title: 'Özetin kullandığı stok kaydını değiştir',
    controls: [toggle('Bugünkü kaydı kullan', 1), toggle('Ölçüm tarihini göster', 1)],
    reading: ([current, dated]) => 'Özet · ' + (current ? '26 adet' : '40 adet') + (dated ? (current ? ' · bugünkü ölçüm.' : ' · dünkü ölçüm. Bugünkü stok için eski veri.') : '. Tarih gösterilmediği için okur sayının ne zaman ölçüldüğünü göremiyor.'),
  },
  handover: {
    title: 'Yedekle başlangıç sırasını prova et',
    controls: [steps('Devir provası', ['Kayıt', 'Yedek', 'Başlangıç', 'Tekrar'])],
    reading: ([stage]) => ['Yeni ekip çalışır durumdaki örneğin kaydını açar ve hangi sürümü devraldığını okur.',
      'Yedeği ayrı cihaza geri yükler ve örnek kaydın okunabildiğini doğrular.',
      'Yazılı başlangıç sırasını izler. Beklenen güvenli durum her adımdan sonra kayıtla karşılaştırılır.',
      'Ekip başlangıcı eski sorumlu olmadan tekrar eder. Eksiği devir kaydına ekler ve aynı adımı yeniden dener.'][stage],
  },
} satisfies Record<string, Bench>

export type LabName = keyof typeof benches
