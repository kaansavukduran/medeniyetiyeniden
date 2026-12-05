# Medeniyeti Yeniden İnşa Etme El Kitabı

[İnteraktif kitabı aç](https://kaansavukduran.github.io/medeniyetiyeniden/) · [Sürümler](https://github.com/kaansavukduran/medeniyetiyeniden/releases)

Türkçe Fragaria Interactive uygulama kılavuzu. İlk 72 saatten ileri üretime kadar 41 sayfanın her birinde işlem adımları, kurulmuş bir örnek ve bir görevli düzenek bulunur. Aion ve Baykuş Ömer her sayfanın sahnesinde durur ve görevin sonucuna tepki verir. Teknik metin ve kısa tarih notları aynı kitapta okunabilir.

Geniş ekranda (940 piksel ve üstü) kitap ekrana sığar. Sol yaprak kılavuzdur: başlık, durma koşulu, gerekenler, adımlar, kurulmuş örnek ve katlanmış ayrıntılar. Sağ yaprakta sahne, görev, model, ayarlar ve **Dene** düğmesi sırayla durur. Uzun yaprak kendi içinde kayar. Dar ekranda tek sayfa açılır ve görev ilk ekranda başlar.

Sayfayı çevirmek için sayfanın dış kenarını veya köşesini tutup sürükleyin, köşeye dokunun, köşedeki **Önceki sayfa** ve **Sonraki sayfa** bağlantılarını kullanın veya `←` ve `→` tuşlarına basın. Kağıt parmağı izleyerek kıvrılır, arkasında ve altında gerçek komşu sayfalar görünür. İçindekilerden uzak bir sayfaya atlamak tek bir kıvrılmayla hedefe iner. Cihazda hareket azaltma tercih edildiğinde kıvrılma ve sahne döngüsü atlanır.

Her düzenekte bir görev vardır. Yanlış denemede ipucu çıkar ve karakter konuşur. Görev tamamlanınca karakter kutlar, sayfa içindekilerde işaretlenir ve bölüm sayacı ilerler. Tamamlanan görev serbest denemeye açılır. Başlangıç ayarları için **Örneğe dön** düğmesini kullanın.

Web sürümü ilk açılıştan sonra çevrimdışı da açılır. Hizmet çalışanı yalnızca http(s) üzerinden sunulan üretim derlemesinde kaydolur. Tauri paketlerinde ve geliştirme sunucusunda kullanılmaz.

## Geliştirme

Node 24 ile `npm ci`, `npm run dev`, `npm run check` ve `npm run build`.
Teknik kitap için Python 3, ReportLab ve DejaVu yazı tipleri kurulu olduğunda `node scripts/book.mjs`.
Bölümler numara sırasıyla `src/chapters` altında yer alır. Bölüm ve sayfa kimlikleri kalıcıdır.
Bölüm önkoşulları, beklenen sonuç ve bakım bilgisi `src/curriculum.ts` dosyasındadır. Kaynak eşlemesi ve sonraki Forge işi için [FORGE.md](FORGE.md).
Sahneler 720×440, etkileşimli modeller 720×220 pikselde çizilir. Sahne nesnelerinin katmanları ve sprite kareleri en az 128×128 pikseldir. Piksel hizasını kontrol etmek için geliştirme sunucusunu `?izgara=1` ile açın.
Aion’un 13 karesi ve Baykuş Ömer’in 9 karesi Aion Endless Run’ın [kayıtlı piksel atlaslarından](https://github.com/kaansavukduran/aion_endless_run/blob/dd3ea4fa674fe808b85d090969373f32311f7e13/assets/PIXEL-HEROES-PROVENANCE.json) gelen çizimlerin temizlenmiş halidir. Her hücre 128×128 pikseldir. Ayak hizası Aion için 112, Ömer için 124. satırdadır. Temizlenmiş palet Aion için 48, Ömer için 32 renktir. Bekleme, yürüme, konuşma, kutlama ve çalışma animasyonları `src/atlas.ts` dosyasındadır.
`python3 scripts/sprites.py` sayfaları `art-src/` altındaki kaynaklardan yeniden üretir ve `src/atlas.ts` dosyasını yazar. Atlası kare kare incelemek için kitabı `?atlas=1` ile açın (örneğin `http://localhost:5173/?atlas=1`). Bu sayfa geliştirmede ve yayında çalışır.
Tarayıcı denetimi için `npm run build`, `npx vite preview --port 4175` ve `node scripts/smoke.mjs http://localhost:4175/`. Betik makinede kurulu Playwright’ı kullanır, projeye bağımlılık eklemez.

## Yayın

GitHub Pages kaynağı GitHub Actions olarak seçildiğinde `pages.yml` varsayılan daldaki kitabı yayınlar.
Sürüm etiketleri teknik PDF, Markdown ve statik web ZIP’ini GitHub Releases’a ekler.
Web ZIP’ini açıp bir HTTP sunucusuyla sunun. İndirilebilir yerel paketler kitabı ve görsellerini içerir.
