# Medeniyeti Yeniden İnşa Etme El Kitabı

[İnteraktif kitabı aç](https://kaansavukduran.github.io/medeniyetiyeniden/) · [Sürümler](https://github.com/kaansavukduran/medeniyetiyeniden/releases) · [Dere, dişli ve mercek sahnelerini izle](docs/sahneler-v1.9.1.webp)

İlk 72 saatten ileri üretime uzanan 9 bölümlük Türkçe uygulama kılavuzu. **Açıklamalı örnek** her sayfada hacimli, döndürülebilir bir sahne açar. Sahne görünür olduğunda örnek bir kez oynar. Durdurmak için **Duraklat** düğmesine basın ya da düzeneği tutun. Fareyle veya parmakla sürüklemek görüş açısını değiştirir. Klavyede sahneye odaklanıp okları kullanın, başlangıç açısına dönmek için Home tuşuna basın. Hareket azaltma açıkken evreleri ok düğmeleriyle seçin. Kitapta boyalı sahne resmi, karakter çizimi veya iki boyutlu teknik çizim yoktur. Görsel anlatımın tamamı döndürülebilir 3B sahnelerdir.

Optik dersinde ekranı ray üzerinde tutup taşıyabilir, iki ışın birleştiğinde ters görüntünün netleşmesini izleyebilirsiniz. **Büyüt** içinde **Yakınlaş** parçayı daha yakından gösterir. Üç boyutlu sahneler WebGL 2 kullanır. WebGL bulunmayan cihazlarda aynı geometri Canvas üzerinde yansıtılır. İkisi de yoksa sahnenin yerinde kısa bir not çıkar, evreler, ölçüm satırı ve açıklamalar çalışmaya devam eder.

Zaman çubuğunu geri aldığınızda düzenek ve altındaki ölçüm birlikte o ana döner.

**Kendin dene** ile doğrudan düzeneğe geçilir. Serbest denemede bir ayarı değiştirdiğinizde o sayfa içindekilerde işaretlenir. Her bölüm ve sayfa baştan açıktır. **Adımlar** sekmesinde malzeme ve işlem sırası, **Kontroller** sekmesinde ölçüm ve sorun giderme, **Tarih** sekmesinde kaynaklı kısa bir not bulunur. Geniş ekranda kılavuz ile sahne karşılıklı yapraklarda, telefonda aynı yaprakta açılır.

Sayfayı çevirmek için sayfanın dış kenarını veya köşesini tutup sürükleyin, köşeye dokunun, köşedeki **Önceki sayfa** ve **Sonraki sayfa** bağlantılarını kullanın veya `←` ve `→` tuşlarına basın. Kağıt parmağı izleyerek kıvrılır, arkasında ve altında gerçek komşu sayfalar görünür. Çevrilen yaprakta 3B sahnenin o anki karesi kalır, komşu sayfada henüz açılmamış sahnenin boş çerçevesi görünür. İçindekilerden uzak bir sayfaya atlamak tek bir kıvrılmayla hedefe iner. İçindekiler kitabın üstüne açılan bir paneldir, bütün bölümlerin sayfaları açık listelenir, `Esc` ile kapanır. Cihazda hareket azaltma tercih edildiğinde kıvrılma atlanır, anlatım sabit evreler halinde gösterilir.

**Kendin dene** her sayfada bir görev verir. Her sayfada, mil yatağı dışında, kumandaların üstünde döndürülebilir bir 3B düzenek vardır: kumandayı değiştirdiğinde düzenek de değişir, kap kapanır, parça seçilen yere gider, terazi iner. **Dene** görevi denetler. Görev tamamsa düzenek doğru durumu yeşil işaretle gösterir, değilse kısa bir sallanma ve bir ipucu çıkar. Düzeneği sürükleyerek veya ona odaklanıp oklarla çevirin, Home ilk açıya döndürür, oklar bu sırada sayfayı çevirmez. Kumandalar düğme, seçim kutusu ve kaydırıcılardan oluşur. Dere gözleminde **Birinci dalı incele** ve **İkinci dalı incele** düğmeleri saha kaydını yerinde doldurur. Su çarkında kaplin bir düğmeyle bağlanır. Kamp krokisi iki düğme sırasıdır: önce taşınacak nesneyi, sonra altı yerden birini seç. Yer düğmeleri orada duran nesneleri, yağmurda su altında kalan yerleri ve sorunlu noktayı gösterir. Optik ekranı 3B sahnede ray boyunca sürüklenir. Web sürümü ilk açılıştan sonra yazı tipiyle birlikte çevrimdışı da açılır. Hizmet çalışanı yalnızca http(s) üzerinden sunulan üretim derlemesinde kaydolur. Tauri paketlerinde ve geliştirme sunucusunda kullanılmaz.

[Mil yatağını hizala](https://kaansavukduran.github.io/medeniyetiyeniden/#/cark-makine/mil-yatak) sayfasında **3B modeli dene** ile gösterimdeki evrenin yatak yüksekliklerini üç boyutlu inceleyebilirsiniz. Modeli sürükleyin veya ok tuşlarıyla çevirin. **Parçaları ayır**, sağ rulmanın ön kapağını ve iç bilezikleri mil boyunca kaydırır. Kumandalardaki yükseklikler modeli doğrudan değiştirir. WebGL 2 kullanılamıyorsa model yerine bir not çıkar, kumandalar ve ölçüm çalışmaya devam eder.

## Geliştirme

Node 24 ile `npm ci`, `npm run dev`, `npm run check` ve `npm run build`.
Teknik kitap için Python 3, ReportLab ve DejaVu yazı tipleri kurulu olduğunda `node --experimental-strip-types scripts/book.mjs`.
Bölümler numara sırasıyla `src/chapters` altında yer alır. Bölüm ve sayfa kimlikleri kalıcıdır.
Bölüm önkoşulları, beklenen sonuç ve bakım bilgisi `src/curriculum.ts` dosyasındadır. Kaynak eşlemesi ve sonraki Forge işi için [FORGE.md](FORGE.md).
Sahneler `src/exhibits/` içinde derse göre tanımlıdır, anlatımın evreleri ve ölçüm satırları `src/guides/` içindedir. Ders modelleri `src/labs.ts`, kamp krokisi `src/camp.ts` içindedir. WebGL 2 olmayan cihazlar için yazılım çizicisi `src/exhibits/software.ts` dosyasındadır.
`public/art` yalnız stüdyo logosunu ve teknik PDF ile Markdown’daki karşılaştırma levhalarını (`diagrams/levha-*.png`) içerir. Etkileşimli kitap bu levhaları göstermez.
Başlıklar Source Serif ile dizilir. Yazı tipi ve SIL OFL lisansı `public/fonts` altındadır.
Tarayıcı denetimi için `npm run build`, `npx vite preview --port 4179`, `node scripts/smoke.mjs http://localhost:4179/` ve `node scripts/guides-smoke.mjs http://localhost:4179/`. Betikler makinede kurulu Playwright’ı kullanır, projeye bağımlılık eklemez.

## Kendin dene sahneleri

Kendin dene bölümündeki 3B düzenek, sayfanın görev değerleriyle sürülen ayrı bir sahnedir. 5–9. bölümler aynı sözleşmeyle, birbirine dokunmadan dönüştürülebilir.

- Her bölümün sahneleri tek dosyadadır: `src/benches/NN-bolum.ts` (ör. `src/benches/05-su-gucu.ts`). Dosya `{ 'bolum-id/sayfa-id': sahne }` nesnesini varsayılan olarak dışa aktarır. `src/exhibits/bench.ts` klasördeki bütün dosyaları kendiliğinden toplar, başka bir yere kayıt eklenmez.
- Sahne tipi `BenchExhibit = (kit) => (view) => void` (`src/exhibits/kit.ts`). Dış fonksiyon parçaları bir kez kurar, içteki her çizimde `view` ile pozu verir. Poz yeni geometri veya malzeme üretmez, yalnız konum, ölçek, görünürlük, renk ve yazı değiştirir.
- `view.values`: `src/labs.ts` içindeki kumandaların değerleri, tezgâhın belleği varsa sonuna eklenen bellek biti. Kamp krokisinde dört parçanın yeri (A=0 … F=5) ve yağmur. `view.extra`: kumanda olmayan sayfa durumu, örneğin gözlemde incelenen dal veya kampta seçili parça, incelenen yer, sorunlu parça ve nöbete devir.
- `view.shown`, `view.from` ve `view.progress` değişen değerin yaklaşık yarım saniyelik geçişini verir. Sürekli değerlerde `shown`, ayrık seçimlerde `blend(view, i, yer)` kullanılır.
- `view.solved`, **Dene** ile denetlenen görev hâlâ tutuyorsa 1 olur. `view.miss`, tutmayan bir denetimden sonra 1'den 0'a iner. Sahne doğru durumu açıkça göstermelidir. Sallanmayı ve "Görev tamam" ya da "Henüz değil" notunu sahne kabı kendisi ekler. Not modelin üstünde değil, sahnenin alt çubuğunda durur, bu yüzden sahne üst ortaya tabela koyabilir.
- Parçalar bölümün açıklamalı örnek sahnesinden gelir. `src/exhibits/field.ts` ve `src/exhibits/mechanical.ts` sonundaki `export { … }` satırı paylaşılan parçaları listeler. Başka bir sergi dosyasından parça gerekirse o dosyanın sonuna aynı biçimde tek bir dışa aktarma satırı eklenir.
- Değişen yazılar için `kit.sign(x, y, z, yükseklik)`, sabit yazılar için `kit.label` kullanılır. Sahne kabı her çizimde ikisini de en az 11,5 piksellik harfe büyütür, birbirini örtenleri ekranda yukarı veya aşağı kaydırır ve modelin önünde çizer. Cetvel sayısı gibi yerinden oynamaması gereken yazılar `kit.keep(...)` ile işaretlenir. Telefonda okunması zor bir ekran veya kadran değeri bir tabelada da yazılır. Rengi değişecek parçanın paylaşılan malzemesi `material.clone()` ile ayrılır.
- Sahne durgunken yeniden çizilmez, ekran dışındayken hiç çizilmez, hareket azaltma tercihinde geçişler atlanır. Bir sayfada aynı anda tek WebGL bağlamı açıktır: Kendin dene açılınca açıklamalı örneğin bağlamı kapanır, geri dönünce yeniden açılır. WebGL 2 yoksa aynı sahne Canvas 2D ile çizilir, ikisi de yoksa sahnenin yerinde kısa bir not çıkar, görev ve kumandalar çalışmaya devam eder.
- Sahnesi olmayan sayfada Kendin dene yalnız kumandalardan oluşur. `tests/benches.test.ts` her sahne anahtarının gerçek bir sayfaya ait olduğunu, dosyanın kendi bölümünde kaldığını ve dönüştürülen bölümlerin her sayfasının bir sahnesi olduğunu denetler. Bir bölüm bitince numarası oradaki `converted` listesine eklenir.
- Tarayıcı denetimi: `scripts/guides-smoke.mjs` dönüştürülen her sayfada sahnenin açıldığını, kumandayla değiştiğini ve sürüklemenin sayfayı çevirmediğini sınar.

## Yayın

GitHub Pages kaynağı GitHub Actions olarak seçildiğinde `pages.yml` varsayılan daldaki kitabı yayınlar.
Sürüm etiketleri teknik PDF, Markdown ve statik web ZIP’ini GitHub Releases’a ekler.
Web ZIP’ini açıp bir HTTP sunucusuyla sunun. İndirilebilir yerel paketler kitabı ve 3B sahnelerini içerir.
