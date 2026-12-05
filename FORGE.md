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

## v1.6.0 · Kıvrılan sayfa, görevler ve temiz pikseller

- Sayfa artık gerçek kağıt gibi kıvrılır. Dış kenar veya köşe sürüklenebilir, köşeye dokunulabilir, köşe bağlantıları ve ok tuşları aynı çevirmeyi oynatır. Kıvrılan yaprağın arkasında ve altında komşu sayfanın gerçek bir kopyası, sahnesi ve düzeneğinin ilk karesiyle görünür. Uzak sayfaya atlama tek kıvrılmayla hedefe iner.
- Geniş ekranda açık kitap ekrana sığar ve belge kaymaz. Sol yaprak kılavuzdur, sağ yaprakta sahne, görev, model, ayarlar ve Dene sırayla durur. Durma koşulu her sayfada açık bir uyarı satırıdır. Uzun yaprak kendi içinde kayar ve alt kenarı solarak devamını gösterir. Sayfa numaraları dış alt köşelerdedir.
- 41 sayfanın hepsinde sahne sağ yaprağın başında, karakter içinde ve tam sayı ölçekte canlanır. Yanlış denemede karakter konuşur, başarıda kutlar. Kurulmuş örnek sol yaprağa, adım gösterimi görevin altındaki katlanır bölüme taşındı.
- Dar ekranda sıra başlık, sahne, görev, adımlar ve ayrıntılardır. Görev ilk ekranda başlar. Düzeneğe geç düğmesi kaldırıldı. Ayarlar kenardaki çevirme şeritlerinin dışında kalır.
- İçindekiler kitabı itmeyen bir panel olarak açılır. Bölüm sayaçları ve tamamlanan sayfa işaretleri buradadır.
- Aion 13, Ömer 9 kareyle beş animasyona sahiptir. Paletler 48 ve 32 renge temizlendi. `?atlas=1` atlas önizlemesini ayrı bir parça olarak açar.
- Yükleme çubuğu çözülen sprite sayısını gösterir. Web sürümü sürüme bağlı önbellekle çevrimdışı açılır.

### Doğrulama

`npm run check` 36 sınamayı, `npm run build` WebView 83 hedefli derlemeyi kontrol eder. Derlemeyi `npx vite preview --port 4175` ile sun ve `node scripts/smoke.mjs http://localhost:4175/` çalıştır. Betik 1440×900 sığmayı, sürüklenen köşede kıvrılma katmanını, ok tuşuyla çevirmeyi, geri düğmesini, dişli görevinde önce ipucu sonra başarıyı, yeniden açılışta içindekiler işaretini, 390×844 ilk ekranda görevi ve `?atlas=1` önizlemesini dener. Hareket azaltma açıkken ve yalnızca klavyeyle aynı akışı ayrıca dene.

### Sınırlar

Sprite’lar mevcut çizimlerin otomatik temizlenmiş halidir, elle yeniden çizim değildir. 1280×720 ve dar yüksekliklerde bazı düzeneklerin Dene düğmesi yaprak içinde kısa bir kaydırma ister. Kamp krokisi her ekranda yaprak içinde kayar. Katmanlar arası geçişte, örneğin tablet döndürülünce, açık düzeneğin kaydedilmemiş ayarları sıfırlanır. Android WebView 83 üzerindeki gerçek cihaz çalıştırması CI sonucunu bekliyor.
