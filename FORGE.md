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

## Sıradaki bölüm

İlk Araçlar ve Ortak Ölçü. Aynı bağlantıya uyan iki parça yapma etkinliğini ölçü, hata payı ve ortak referansla çalışan bir sahneye dönüştür. Sonra malzeme, gıda, makine ve enerji bölümlerini sırayla Forge et. Mevcut plan sonraki işlerde ilerleme kaydı olarak bu dosyadan sürdürülür.
