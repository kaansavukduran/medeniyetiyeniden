# Medeniyeti Yeniden İnşa Etme El Kitabı

[İnteraktif kitabı aç](https://kaansavukduran.github.io/medeniyetiyeniden/) · [Sürümler](https://github.com/kaansavukduran/medeniyetiyeniden/releases)

Türkçe Fragaria Interactive uygulama kılavuzu. İlk 72 saatten ileri üretime kadar 41 sayfanın her birinde işlem adımları, kurulmuş bir örnek ve bir görevli düzenek bulunur. Her sayfanın sağ yaprağı resimli bir sahneyle açılır. Optik masasının iki sayfasında Baykuş Ömer sahnede durur. Model değişirken gösterir veya alet tutar, yanlış denemede not alır, başarıda sevinir. Görev tamamlanınca sahne kısa bir sıcak ışık ve piksel parıltılarıyla aydınlanır. Teknik metin ve kısa tarih notları aynı kitapta okunabilir.

Geniş ekranda (940 piksel ve üstü) kitap ekrana sığar. Sol yaprak kılavuzdur: başlık, açıklama ve her zaman görünen durma koşulu, altında sekmeler. **Adımlar** gerekenleri, numaralı adımları ve kurulmuş örneği, **Kontroller** gözlenecek sonucu, sorun çözümünü ve varsa teknik çizimi gösterir. Notu olan sayfada **Tarih**, kaynağı olanda **Kaynaklar**, bölümün ilk sayfasında **Yol haritası** sekmesi vardır. Sekme değişince çevresindeki hiçbir şey yer değiştirmez. Sekmeler arasında ok tuşları, `Home` ve `End` ile de geçilir. Kitapta tıklayınca açılıp içeriği aşağı iten bölüm yoktur. Sağ yaprakta sahne, görev, model, ayarlar ve **Dene** düğmesi sırayla durur. Uzun yaprak kendi içinde kayar. Dar ekranda tek sayfa açılır ve görev ilk ekranda başlar.

Sayfayı çevirmek için sayfanın dış kenarını veya köşesini tutup sürükleyin, köşeye dokunun, köşedeki **Önceki sayfa** ve **Sonraki sayfa** bağlantılarını kullanın veya `←` ve `→` tuşlarına basın. Kağıt parmağı izleyerek kıvrılır, arkasında ve altında gerçek komşu sayfalar görünür. İçindekilerden uzak bir sayfaya atlamak tek bir kıvrılmayla hedefe iner. İçindekiler kitabın üstüne açılan bir paneldir, bütün bölümlerin sayfaları açık listelenir, `Esc` ile kapanır. Cihazda hareket azaltma tercih edildiğinde kıvrılma, konfeti ve sahne parıltısı atlanır, Ömer tek bir sabit pozda kalır.

Her düzenekte bir görev vardır. Yanlış denemede ipucu çıkar. Görev tamamlanınca modelde konfeti, sahnede kısa bir ışık belirir, sayfa içindekilerde işaretlenir ve bölüm sayacı ilerler. Tamamlanan görev serbest denemeye açılır. Başlangıç ayarları için **Örneğe dön** düğmesini kullanın.

İlk 72 Saat bölümünün yedi sayfasında sahne şeridi ve düz model yerine döndürülebilir bir 3B düzenek durur: saha gözlem istasyonu, su istasyonu, iki kamp maketi, ateş güvenliği standı, köz tezgâhı ve su defteri sehpası. Nesneyi sürükleyerek veya düzeneğe odaklanıp `←` ve `→` ile çevirin, `Home` başa döndürür. Bu tuşlar düzenekteyken sayfa çevirmez. Görev ayarları nesnenin parçalarını hareket ettirir, kartın sağ altındaki satır durumu yazar. Kamp maketinde düzlüklere, gözlemde ölçüm direklerine dokunmak ilgili düğmeye basar. Başarıda nesne bir kez yavaşça döner, yanlış denemede kısaca sarsılır. Hareket azaltıldığında nesne kendiliğinden dönmez ve değişiklikler anında görünür.

Dere gözleminde dallara dokunulur ve saha kaydı yerinde dolar. Su çarkında mil kavramasına doğrudan modelde dokunulur. Optikte ekran ve bazı modellerde parçalar sürüklenir. Web sürümü ilk açılıştan sonra mekân resimleri ve yazı tipiyle birlikte çevrimdışı da açılır. Hizmet çalışanı yalnızca http(s) üzerinden sunulan üretim derlemesinde kaydolur. Tauri paketlerinde ve geliştirme sunucusunda kullanılmaz.

## Geliştirme

Node 24 ile `npm ci`, `npm run dev`, `npm run check` ve `npm run build`.
Teknik kitap için Python 3, ReportLab ve DejaVu yazı tipleri kurulu olduğunda `node --experimental-strip-types scripts/book.mjs`.
Bölümler numara sırasıyla `src/chapters` altında yer alır. Bölüm ve sayfa kimlikleri kalıcıdır.
Bölüm önkoşulları, beklenen sonuç ve bakım bilgisi `src/curriculum.ts` dosyasındadır. Kaynak eşlemesi ve sonraki Forge işi için [FORGE.md](FORGE.md).
Her sayfanın sağ yaprağı bir sahne şeridiyle başlar: `public/art/atlas` altındaki 8 mekân resminden biri (768×469, WebP). Rehbersiz sayfada kırpma resmin kendi konusuna ortalanır, Ömer’in sayfalarında onu bütünüyle görünür tutar. Resim yalnızca tam sayı katlarla kırpılıp büyütülür. Açık sayfanın resmi hemen, komşu sayfalarınki önceden yüklenir. Resim yüklenemezse 720×440 piksellik çizilmiş yedek sahne gösterilir. Etkileşimli modeller 720×220 pikselde, kamp krokisi 720×440 pikselde çizilir. Yedek sahnenin piksel hizasını kontrol etmek için geliştirme sunucusunu `?izgara=1` ile açın.
`public/art/atlas` ayrıca Baykuş Ömer’in 10 karelik paftasını (192×192 hücre, ayak çizgisi 179. satır) ve atlas önizlemesinde gösterilen 256×256 portresini içerir. Kareler bekleme, gösterme, not alma ve alet tutmadır. Pafta çizildiği gibi yayınlanır. Renk sayıları, ayak çizgisi ve animasyonlar `src/atlas.ts` dosyasındadır.
`python3 scripts/sprites.py` paftayı `art-src/atlas/` altındaki kaynaklardan ölçer, yayınlar ve `src/atlas.ts` dosyasını yazar. Betik her hücre boyutunu işler. `--preview KLASÖR` 64 renkli temizlik denemesinin önce ve sonra karşılaştırmasını 3 kat büyüklükte yazar. Atlası kare kare incelemek için kitabı `?atlas=1` ile açın (örneğin `http://localhost:5173/?atlas=1`). Bu sayfa geliştirmede ve yayında çalışır.
Başlıklar Source Serif ile dizilir. Yazı tipi ve SIL OFL lisansı `public/fonts` altındadır.
3B düzenekler `figures/<bölüm>/<sayfa>.mjs` dosyalarında derleme anında kurulur. `npm run figures` hepsini `public/figures/*.json`, `src/figures-index.ts` ve `src/figure-kit.css` dosyalarına yazar, çıktı her çalıştırmada aynıdır. Yeni düzenek ekleme, sözleşme ve denetimler için [figures/README.md](figures/README.md). Motor ve kit `vendor/anatomy` altındadır (MIT).
Tarayıcı denetimi için `npm run build`, `npx vite preview --port 4179` ve `node scripts/smoke.mjs http://localhost:4179/`. Betik makinede kurulu Playwright’ı kullanır, projeye bağımlılık eklemez.

## Yayın

GitHub Pages kaynağı GitHub Actions olarak seçildiğinde `pages.yml` varsayılan daldaki kitabı yayınlar.
Sürüm etiketleri teknik PDF, Markdown ve statik web ZIP’ini GitHub Releases’a ekler.
Web ZIP’ini açıp bir HTTP sunucusuyla sunun. İndirilebilir yerel paketler kitabı ve görsellerini içerir.
