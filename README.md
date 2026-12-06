# Medeniyeti Yeniden İnşa Etme El Kitabı

[İnteraktif kitabı aç](https://kaansavukduran.github.io/medeniyetiyeniden/) · [Sürümler](https://github.com/kaansavukduran/medeniyetiyeniden/releases)

Türkçe Fragaria Interactive uygulama kılavuzu. İlk 72 saatten ileri üretime kadar her sayfada işlem adımları, kurulmuş bir örnek ve değiştirilebilir bir düzenek bulunur. Aion ve Baykuş Ömer adımları gösterir. Teknik metin ve kısa tarih notları aynı kitapta okunabilir.

Sayfayı çevirmek için alt köşeyi sayfanın içine sürükleyip bırakın, alt köşeye dokunun veya `←` ve `→` tuşlarını kullanın. Geniş ekranda anlatım ve uygulama karşılıklı yapraklarda açılır. Cihazda hareket azaltma tercih edildiğinde yaprak animasyonu atlanır. Düzeneği dilediğiniz gibi değiştirin ve başlangıç ayarları için **Örneğe dön** düğmesini kullanın.

## Geliştirme

Node 24 ile `npm ci`, `npm run dev`, `npm run check` ve `npm run build`.
Teknik kitap için Python 3, ReportLab ve DejaVu yazı tipleri kurulu olduğunda `node scripts/book.mjs`.
Bölümler numara sırasıyla `src/chapters` altında yer alır. Bölüm ve sayfa kimlikleri kalıcıdır.
Bölüm önkoşulları, beklenen sonuç ve bakım bilgisi `src/curriculum.ts` dosyasındadır. Kaynak eşlemesi ve sonraki Forge işi için [FORGE.md](FORGE.md).
Dere gözlemi, su çarkı ve mercek sahneleri 720×440 pikselde çizilir. Diğer 720×220 modeller resimli levhanın içine yerleşir. Kamp krokisi ayrı bir 720×440 tuval kullanır. Piksel hizasını kontrol etmek için geliştirme sunucusunu `?izgara=1` ile açın.

`public/art/atlas` 8 mekân görselini, Aion’un 14 ve Baykuş Ömer’in 10 karelik 192×192 hücreli paftalarını ve 256×256 rehber portrelerini içerir. Sahne paftalarında ayak tabanı 179. piksel sınırına hizalanır. Aion’un önden ve yandan görünüşü, eğilerek işaret etmesi ve deftere yazması ayrı çizilmiştir. Özgün kimlik için [Aion Endless Run atlas kaydı](https://github.com/kaansavukduran/aion_endless_run/blob/dd3ea4fa674fe808b85d090969373f32311f7e13/assets/PIXEL-HEROES-PROVENANCE.json) kullanıldı.

**Teknik levha** bütün sayfalarda izometrik SVG’yi açar. **Saha sahnesi** aynı örneği piksel sanat görünümünde gösterir. İki görünüm, `src/labs.ts` içindeki eğitim değerlerini ve kampın kayıtlı durumunu paylaşır. Geometri, yüze göre ışıklandırma ve örtüşen yüzlerin çizim sırası `src/anatomy/geometry.ts` içindedir.

## Yayın

GitHub Pages kaynağı GitHub Actions olarak seçildiğinde `pages.yml` varsayılan daldaki kitabı yayınlar.
Sürüm etiketleri teknik PDF, Markdown ve statik web ZIP’ini GitHub Releases’a ekler.
Web ZIP’ini açıp bir HTTP sunucusuyla sunun. İndirilebilir yerel paketler kitabı ve görsellerini içerir.
