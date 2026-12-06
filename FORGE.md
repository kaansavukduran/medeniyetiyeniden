# Medeniyeti Yeniden · Forge

Kaynak depo `kaansavukduran/medeniyetiyeniden`, dal `main`. İlk Forge öncesi doğrulanmış sürüm v1.2.0, commit `09577fd`. Bölüm ve sayfa kimlikleri bağlantılarda ve kayıtlı ilerlemede kullanılır.

## v1.3.0 · İlk 72 Saat

- Dokuz bölüm için önkoşullar, uygulama çıktısı ve bakım `src/curriculum.ts` dosyasındadır. Oyun ve teknik edisyon aynı kayıtları kullanır.
- Kamp tatbikatı sağanakta yerleşimi sınar. Oyuncu planı değiştirip yeniden deneyebilir. Uygulama sonundaki farklı arazi aynı bilgiyi yeni bir geometriye taşır.
- Su defterinde doğrulanan stok, gece nöbetinin devir kaydına aktarılır. Krokiler sayfa değişiminde ve yeniden açılışta saklanır. Doğrudan son etkinliğe gelen okuyucu açıkça belirtilen tatbikat stokuyla oynayabilir.

### Kaynak eşlemesi

| Kaynak bölümü | Hedef | Uyarlanan fikir |
|---|---|---|
| Medeniyeti Yeniden İnşa Etme El Kitabı v0.46.0, s. 11–14 | `gozlem`, `stok`, `ilk-gece` | Gözlem, stok sayımı ve başka birinin devralabileceği kayıt |
| Aynı kaynak, s. 16–17 ve 25–27 | `su`, `barinak`, `ilk-gece` | Temiz kapları ayırma ve yüzey akışına göre atıkla suyu ayrı konumlandırma |
| Aynı kaynak, s. 22–24 | `barinak`, `ilk-gece` | Taşkın izi, sağlam zemin, çıkış ve değişen hava koşullarında yeniden değerlendirme |
| Görsel İnsanlık Teknoloji Atlası, dişli ve optik levhaları | `cark-makine`, `bilim-optik` | Sonraki Forge için parça haritası ve doğrulanabilir düzenek görselleri |

Kamp geometrileri hayalî eğitim krokileridir. Oyun içi işaretler kaynaklardaki yer seçimi ve gözlem ilkelerini temsil eder. Teknik uygulama kartları ilgili kurum kaynaklarını içerir.

### Doğrulama

Sınama yaygın hataları ve kayıt bütünlüğünü kapsar. `npm run check` ile senaryo kuralları ve eski kayıtlar, `npm run build` ile web derlemesi kontrol edilir. Chromium’da klavye ve emüle dokunmatik ile eksik plan, yanlış plan, yağmur sonrası düzeltme, su hesabı, devir, sayfa çevirme, yeniden açılış ve yön değişimi oynandı.

v1.3.1, Android 11’in WebView 83'ünde açılışı durduran sözdizimini uyumlu hale getirir. Üretim derlemesi WebView 83 hedefini içerir. [Tanı çalıştırması](https://github.com/kaansavukduran/medeniyetiyeniden/actions/runs/47064240784)

## v1.4.0 · Uygulama kılavuzu ve İlk 72 Saat

Kurulmuş örnek, açık adımlar ve isteğe bağlı karakter gösterimi kullanılır. Eski sayfa bağlantıları ve kamp kayıtları korunur. Alt sayfa köşesi fareyle veya dokunarak çekilebilir. Kampta arazi koşulları değiştirilebilir ve parçalar kroki üzerinde yeniden yerleştirilebilir.

## v1.5.0 · Dokuz bölümde uygulama

41 sayfanın her biri bir çalışır örnek ve değiştirilebilir düzenek içerir. Parçanın konumu önemli olduğunda kamp ekipmanı, cetvel, mil yatağı, odak ekranı veya çip katmanı doğrudan taşınabilir. Ayarları değiştirmek sonucu anında gösterir. Örneğe dönme eylemi her düzeneği başlangıç durumuna getirir.

Doğrulama `npm run check` ve `npm run build` ile başlar. Web akışında bütün sayfaları aç, bir adım göster ve düzenek değişikliğini geri al. Kamp, su defteri ve nöbet devrini aynı kayıtta doğrula. Sayfa çekme eşiğini ve klavyeyle sayfa çevirmeyi ayrı dene. Yayın kapıları ilgili sürümün GitHub Actions sonuçları ve Releases dosyalarıdır.

v1.5.1 gece nöbeti notunun Android 11 WebView 83 üzerinde de oluşmasını sağlar. Android kurulum denetimi kitabı çevrimdışı açar, içindekilerden gece nöbetine geçer ve çıkış kaydını okur.

## v1.6.0 · Resimli keşif atlası

Dizgi telefonda başlıktan canlı levhaya, geniş ekranda okuma yaprağından uygulama yaprağına geçer. Dere gözleminde iki dalın her biri yakın plan ve saha kaydı açar. Su çarkı ile mil aynı modelde çalışır. Optikte ekran, ışınların kesiştiği düzleme sürüklenir. Diğer sayfalar mekân resmini değiştirilebilir teknik model ve rehberle aynı levhada birleştirir. Kampın alan çizimi taşkın koşulları ve yerleşim kayıtlarıyla eşleşir.

Yeni paftaların kaynak çizimleri Aion Endless Run’daki karakter kimliğini referans alır. 192×192 sahne karelerinin 0. karesi bekleme, 1–3 gösterme, 4–6 not alma, 7–9 alet tutma içindir. 256×256 portreler rehber panelinde yer alır. Ayak sınırı 179. pikselde kalır. Arka planlar kullanım anında ilgili sayfayla birlikte yüklenir. Source Serif yazı tipi ve OFL lisansı `public/fonts` altındadır.

Doğrulamaya `gozlem`, `atolye-su-gucu/devir` ve `bilim-optik/odak` ile başla. Telefon görünümünde dal seçimini ve yakın planı, fareyle mercek ekranını, hareket azaltıldığında sabit rehber pozunu kontrol et. Ardından bölüm adreslerini, kamp kaydını ve ekran yönlerine göre sayfa çevirmeyi dene.

v1.6.1 Aion paftasına dört çizilmiş poz ekler. 10–13. kareler sırasıyla önden görünüş, sağ profil, eğilerek işaret etme ve açık deftere yazmadır. Eğilme ve yazma dere sahnesinde kullanılır. Sahne kılavuzu ilk adımda ilgili dalı yakın plana alır. Yeni gözlem veya var olan gözlem kaydı, seçilen dala göre gösterilir.

v1.6.2 sahne katmanları ve sayfa geçişlerinde Android 11 WebView 83’ün desteklediği konumlandırma özelliklerini kullanır. APK doğrulamasında ilk dalın gözlem kaydı da açılır.

## v1.7.0 · Teknik levhalar

Dokuz bölümde 39 düzenek ve iki kamp kesiti, orijinal saha sahneleriyle aynı kontrolleri ve kayıtları paylaşır. Mil yatağı, mercek ve su çarkı teknik görünümde başlar. Mil yatağının komparatörü ve mercek ekranı kendi ölçülerine göre hareket eder. Su çarkı ve mil, kaplin konumuna göre birlikte ya da ayrı döner. Devir, debi ve diğer ölçümler kitapta tanımlandıkları eğitim modellerinin kapsamıyla sunulur.

Anatomy yönergeleri kullanıldı. Erişilemeyen kaynak kitin yerine kullanılan yerel SVG altyapısı, katıları bir kamera ile izdüşürür, yüzleri ışık yönüne göre gölgelendirir ve örtüşen yüzleri örneklenen derinliğe göre sıralar. Proje denetimi varsayılan ve uç ayarlarda sahnelerin farklı, koordinatların sonlu ve levha içinde olduğunu doğrular. `npm run check` geometri, kamp ve kayıt denetimlerini çalıştırır. Android kurulumu, dal gözlemini hem saha sahnesinde hem teknik levhada ve gece nöbeti kaydını çevrimdışı doğrular.
