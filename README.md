# Medeniyeti Yeniden İnşa Etme El Kitabı

[İnteraktif kitabı aç](https://kaansavukduran.github.io/medeniyetiyeniden/) · [Sürümler](https://github.com/kaansavukduran/medeniyetiyeniden/releases)

Türkçe Fragaria Interactive oyun kitabı. Aion ile ilk 72 saatten ileri üretime doğru ilerle. Teknik metin ve tarih notları aynı uygulamadan okunabilir.

Sayfaları alt köşelerdeki düğmelerle veya `←` ve `→` tuşlarıyla çevirin. Geniş ekranda anlatım ve uygulama karşılıklı yapraklarda açılır. Cihazda hareket azaltma tercih edildiğinde yaprak animasyonu atlanır.

## Geliştirme

Node 24 ile `npm ci`, `npm run dev`, `npm run check` ve `npm run build`.
Teknik kitap için Python 3, ReportLab ve DejaVu yazı tipleri kurulu olduğunda `node scripts/book.mjs`.
Bölümler numara sırasıyla `src/chapters` altında yer alır. Bölüm ve sayfa kimlikleri kalıcıdır.
Piksel hizasını kontrol etmek için geliştirme sunucusunu `?izgara=1` ile açın.
Aion’un dokuz karesi, Aion Endless Run’ın [kayıtlı piksel atlasından](https://github.com/kaansavukduran/aion_endless_run/blob/dd3ea4fa674fe808b85d090969373f32311f7e13/assets/PIXEL-HEROES-PROVENANCE.json) alınır. Kitap şeridinde her hücre 128×128 piksel ve ayak çizgisi 112. satırdadır.

## Yayın

GitHub Pages kaynağı GitHub Actions olarak seçildiğinde `pages.yml` varsayılan daldaki kitabı yayınlar.
Sürüm etiketleri teknik PDF, Markdown ve statik web ZIP’ini GitHub Releases’a ekler.
Web ZIP’ini açıp bir HTTP sunucusuyla sunun. İndirilebilir yerel paketler kitabı ve görsellerini içerir.
