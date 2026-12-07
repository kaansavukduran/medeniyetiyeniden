# Medeniyeti Yeniden İnşa Etme El Kitabı

[İnteraktif kitabı aç](https://kaansavukduran.github.io/medeniyetiyeniden/) · [Sürümler](https://github.com/kaansavukduran/medeniyetiyeniden/releases) · [Dere, dişli ve mercek sahnelerini izle](docs/sahneler-v1.9.1.webp)

İlk 72 saatten ileri üretime uzanan 9 bölümlük Türkçe uygulama kılavuzu. **Açıklamalı örnek** her sayfada hacimli, döndürülebilir bir sahne açar. Sahne görünür olduğunda örnek bir kez oynar. Durdurmak için **Duraklat** düğmesine basın ya da düzeneği tutun. Fareyle veya parmakla sürüklemek görüş açısını değiştirir. Klavyede sahneye odaklanıp okları kullanın, başlangıç açısına dönmek için Home tuşuna basın. Hareket azaltma açıkken evreleri ok düğmeleriyle seçin. **Teknik çizim** aynı anın açıklamalı kesitine geçer.

Optik dersinde ekranı ray üzerinde tutup taşıyabilir, iki ışın birleştiğinde ters görüntünün netleşmesini izleyebilirsiniz. **Büyüt** içinde **Yakınlaş** parçayı daha yakından gösterir. Üç boyutlu sahneler WebGL 2 kullanır. WebGL bulunmayan cihazlarda aynı geometri Canvas üzerinde yansıtılır.

Zaman çubuğunu geri aldığınızda düzenek ve altındaki ölçüm birlikte o ana döner.

**Kendin dene** ile doğrudan düzeneğe geçilir. Serbest denemede bir ayarı değiştirdiğinizde o sayfa içindekilerde işaretlenir. Her bölüm ve sayfa baştan açıktır. **Adımlar** sekmesinde malzeme ve işlem sırası, **Kontroller** sekmesinde ölçüm ve sorun giderme, **Tarih** sekmesinde kaynaklı kısa bir not bulunur. Geniş ekranda kılavuz ile sahne karşılıklı yapraklarda, telefonda aynı yaprakta açılır.

Sayfayı çevirmek için sayfanın dış kenarını veya köşesini tutup sürükleyin, köşeye dokunun, köşedeki **Önceki sayfa** ve **Sonraki sayfa** bağlantılarını kullanın veya `←` ve `→` tuşlarına basın. Kağıt parmağı izleyerek kıvrılır, arkasında ve altında gerçek komşu sayfalar görünür. İçindekilerden uzak bir sayfaya atlamak tek bir kıvrılmayla hedefe iner. İçindekiler kitabın üstüne açılan bir paneldir, bütün bölümlerin sayfaları açık listelenir, `Esc` ile kapanır. Cihazda hareket azaltma tercih edildiğinde kıvrılma atlanır, anlatım sabit evreler halinde gösterilir, Ömer tek bir sabit pozda kalır.

Dere gözleminde dallara dokunulur ve saha kaydı yerinde dolar. Su çarkında mil kavramasına doğrudan modelde dokunulur. Optikte ekran ve bazı modellerde parçalar sürüklenir. Web sürümü ilk açılıştan sonra mekân resimleri ve yazı tipiyle birlikte çevrimdışı da açılır. Hizmet çalışanı yalnızca http(s) üzerinden sunulan üretim derlemesinde kaydolur. Tauri paketlerinde ve geliştirme sunucusunda kullanılmaz.

Her sayfada **Teknik levha** aynı düzeneğin izometrik SVG görünümünü açar. **Saha sahnesi** piksel sanatına döner. Ayarlar, örnek sayılar ve kamp konumları iki görünüm arasında ortaktır. Mil yatağı ve optik ekran levhanın içinden de sürüklenebilir. Geometri ve gölgeleme `src/anatomy/geometry.ts` içinde, ders modelleri `src/labs.ts` içindedir.

[Mil yatağını hizala](https://kaansavukduran.github.io/medeniyetiyeniden/#/cark-makine/mil-yatak) sayfasında **3B modeli dene** ile gösterimdeki evrenin yatak yüksekliklerini üç boyutlu inceleyebilirsiniz. Modeli sürükleyin veya ok tuşlarıyla çevirin. **Parçaları ayır**, sağ rulmanın ön kapağını ve iç bilezikleri mil boyunca kaydırır. 3B model ve teknik levha aynı yükseklik değerlerini kullanır. WebGL 2 kullanılamıyorsa sayfa teknik levhayla açılır.

## Geliştirme

Node 24 ile `npm ci`, `npm run dev`, `npm run check` ve `npm run build`.
Teknik kitap için Python 3, ReportLab ve DejaVu yazı tipleri kurulu olduğunda `node --experimental-strip-types scripts/book.mjs`.
Bölümler numara sırasıyla `src/chapters` altında yer alır. Bölüm ve sayfa kimlikleri kalıcıdır.
Bölüm önkoşulları, beklenen sonuç ve bakım bilgisi `src/curriculum.ts` dosyasındadır. Kaynak eşlemesi ve sonraki Forge işi için [FORGE.md](FORGE.md).
Serbest denemenin altında resimli saha şeridi bulunur. `public/art/atlas` altındaki 8 mekân resminden biri (768×469, WebP). Rehbersiz sayfada kırpma resmin kendi konusuna ortalanır, Ömer’in sayfalarında onu bütünüyle görünür tutar. Resim yalnızca tam sayı katlarla kırpılıp büyütülür. Açık sayfanın resmi hemen, komşu sayfalarınki önceden yüklenir. Resim yüklenemezse 720×440 piksellik çizilmiş yedek sahne gösterilir. Etkileşimli modeller 720×220 pikselde, kamp krokisi 720×440 pikselde çizilir. Yedek sahnenin piksel hizasını kontrol etmek için geliştirme sunucusunu `?izgara=1` ile açın.
`public/art/atlas` ayrıca Baykuş Ömer’in 10 karelik paftasını (192×192 hücre, ayak çizgisi 179. satır) ve atlas önizlemesinde gösterilen 256×256 portresini içerir. Kareler bekleme, gösterme, not alma ve alet tutmadır. Pafta çizildiği gibi yayınlanır. Renk sayıları, ayak çizgisi ve animasyonlar `src/atlas.ts` dosyasındadır.
`python3 scripts/sprites.py` paftayı `art-src/atlas/` altındaki kaynaklardan ölçer, yayınlar ve `src/atlas.ts` dosyasını yazar. Betik her hücre boyutunu işler. `--preview KLASÖR` 64 renkli temizlik denemesinin önce ve sonra karşılaştırmasını 3 kat büyüklükte yazar. Atlası kare kare incelemek için kitabı `?atlas=1` ile açın (örneğin `http://localhost:5173/?atlas=1`). Bu sayfa geliştirmede ve yayında çalışır.
Başlıklar Source Serif ile dizilir. Yazı tipi ve SIL OFL lisansı `public/fonts` altındadır.
Tarayıcı denetimi için `npm run build`, `npx vite preview --port 4179` ve `node scripts/smoke.mjs http://localhost:4179/`. Betik makinede kurulu Playwright’ı kullanır, projeye bağımlılık eklemez.

## Yayın

GitHub Pages kaynağı GitHub Actions olarak seçildiğinde `pages.yml` varsayılan daldaki kitabı yayınlar.
Sürüm etiketleri teknik PDF, Markdown ve statik web ZIP’ini GitHub Releases’a ekler.
Web ZIP’ini açıp bir HTTP sunucusuyla sunun. İndirilebilir yerel paketler kitabı ve görsellerini içerir.
