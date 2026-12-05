# Medeniyeti Yeniden İnşa Etme El Kitabı

[İnteraktif kitabı aç](https://kaansavukduran.github.io/medeniyetiyeniden/) · [Sürümler](https://github.com/kaansavukduran/medeniyetiyeniden/releases)

Türkçe Fragaria Interactive uygulama kılavuzu. İlk 72 saatten ileri üretime kadar 41 sayfanın her birinde işlem adımları, kurulmuş bir örnek ve bir görevli düzenek bulunur. Aion ve Baykuş Ömer her sayfanın resimli sahnesinde durur. Model değişirken gösterir veya alet tutar, yanlış denemede not alır, başarıda sevinir. Teknik metin ve kısa tarih notları aynı kitapta okunabilir.

Geniş ekranda (940 piksel ve üstü) kitap ekrana sığar. Sol yaprak kılavuzdur: başlık, durma koşulu, gerekenler, adımlar, kurulmuş örnek ve katlanmış ayrıntılar. Sağ yaprakta sahne, görev, model, ayarlar ve **Dene** düğmesi sırayla durur. Uzun yaprak kendi içinde kayar. Dar ekranda tek sayfa açılır ve görev ilk ekranda başlar.

Sayfayı çevirmek için sayfanın dış kenarını veya köşesini tutup sürükleyin, köşeye dokunun, köşedeki **Önceki sayfa** ve **Sonraki sayfa** bağlantılarını kullanın veya `←` ve `→` tuşlarına basın. Kağıt parmağı izleyerek kıvrılır, arkasında ve altında gerçek komşu sayfalar görünür. İçindekilerden uzak bir sayfaya atlamak tek bir kıvrılmayla hedefe iner. Cihazda hareket azaltma tercih edildiğinde kıvrılma atlanır ve rehber tek bir sabit pozda kalır.

Her düzenekte bir görev vardır. Yanlış denemede ipucu çıkar ve rehber not alır. Görev tamamlanınca rehber sevinir, sayfa içindekilerde işaretlenir ve bölüm sayacı ilerler. Tamamlanan görev serbest denemeye açılır. Başlangıç ayarları için **Örneğe dön** düğmesini kullanın.

Dere gözleminde dallara, su çarkında mil kavramasına doğrudan modelde dokunulur. Optikte ekran ve bazı modellerde parçalar sürüklenir. Web sürümü ilk açılıştan sonra mekân resimleri ve yazı tipiyle birlikte çevrimdışı da açılır. Hizmet çalışanı yalnızca http(s) üzerinden sunulan üretim derlemesinde kaydolur. Tauri paketlerinde ve geliştirme sunucusunda kullanılmaz.

## Geliştirme

Node 24 ile `npm ci`, `npm run dev`, `npm run check` ve `npm run build`.
Teknik kitap için Python 3, ReportLab ve DejaVu yazı tipleri kurulu olduğunda `node scripts/book.mjs`.
Bölümler numara sırasıyla `src/chapters` altında yer alır. Bölüm ve sayfa kimlikleri kalıcıdır.
Bölüm önkoşulları, beklenen sonuç ve bakım bilgisi `src/curriculum.ts` dosyasındadır. Kaynak eşlemesi ve sonraki Forge işi için [FORGE.md](FORGE.md).
Her sayfanın sağ yaprağı bir sahne şeridiyle başlar: `public/art/atlas` altındaki 8 mekân resminden biri (768×469, WebP) ve içinde duran rehber. Resim yalnızca tam sayı katlarla kırpılıp büyütülür. Açık sayfanın resmi hemen, komşu sayfalarınki önceden yüklenir. Resim yüklenemezse 720×440 piksellik çizilmiş yedek sahne aynı rehberle gösterilir. Etkileşimli modeller 720×220 pikselde, kamp krokisi 720×440 pikselde çizilir. Yedek sahnenin piksel hizasını kontrol etmek için geliştirme sunucusunu `?izgara=1` ile açın.
`public/art/atlas` ayrıca Aion’un 14 ve Baykuş Ömer’in 10 karelik paftalarını (192×192 hücre, ayak çizgisi 179. satır) ve adım paneli için 256×256 portreleri içerir. Kareler bekleme, gösterme, not alma, alet tutma ile Aion için önden görünüş, profil, eğilerek işaret etme ve deftere yazmadır. Özgün kimlik için [Aion Endless Run atlas kaydı](https://github.com/kaansavukduran/aion_endless_run/blob/dd3ea4fa674fe808b85d090969373f32311f7e13/assets/PIXEL-HEROES-PROVENANCE.json) kullanıldı. Paftalar çizildikleri gibi yayınlanır. Renk sayıları, ayak çizgisi ve animasyonlar `src/atlas.ts` dosyasındadır.
`python3 scripts/sprites.py` paftaları `art-src/atlas/` altındaki kaynaklardan ölçer, yayınlar ve `src/atlas.ts` dosyasını yazar. Betik her hücre boyutunu işler. `--preview KLASÖR` 64 renkli temizlik denemesinin önce ve sonra karşılaştırmasını 3 kat büyüklükte yazar. Atlası kare kare incelemek için kitabı `?atlas=1` ile açın (örneğin `http://localhost:5173/?atlas=1`). Bu sayfa geliştirmede ve yayında çalışır.
Başlıklar Source Serif ile dizilir. Yazı tipi ve SIL OFL lisansı `public/fonts` altındadır.
Tarayıcı denetimi için `npm run build`, `npx vite preview --port 4177` ve `node scripts/smoke.mjs http://localhost:4177/`. Betik makinede kurulu Playwright’ı kullanır, projeye bağımlılık eklemez.

## Yayın

GitHub Pages kaynağı GitHub Actions olarak seçildiğinde `pages.yml` varsayılan daldaki kitabı yayınlar.
Sürüm etiketleri teknik PDF, Markdown ve statik web ZIP’ini GitHub Releases’a ekler.
Web ZIP’ini açıp bir HTTP sunucusuyla sunun. İndirilebilir yerel paketler kitabı ve görsellerini içerir.
