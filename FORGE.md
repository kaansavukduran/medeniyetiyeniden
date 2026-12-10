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

## v1.7.0 · Kıvrılan sayfa, görevler ve resimli sahneler

Bu sürüm iki çalışma kolunu birleştirir. Biri yayımlanmış v1.6.0 ile v1.6.2 arasındaki resimli keşif atlasıdır. Diğeri aynı v1.5.1 tabanından ilerleyen, kıvrılan sayfa ve görevler üzerine kurulu yayımlanmamış koldur. İskelet ikinci koldan, sahnenin görünüşü ve rehber çizimleri atlastan gelir.

- Sayfa gerçek kağıt gibi kıvrılır. Dış kenar veya köşe sürüklenebilir, köşeye dokunulabilir, köşe bağlantıları ve ok tuşları aynı çevirmeyi oynatır. Kıvrılan yaprağın arkasında ve altında komşu sayfanın gerçek bir kopyası, resimli sahnesi ve düzeneğinin ilk karesiyle görünür. Uzak sayfaya atlama tek kıvrılmayla hedefe iner. Bu kısım görev kolundan gelir, atlasın menteşe gibi dönen geçişinin yerini alır.
- Geniş ekranda açık kitap ekrana sığar ve belge kaymaz. Sol yaprak kılavuzdur. Sağ yaprakta sahne şeridi, görev, model, ayarlar ve Dene sırayla durur. Model artık rehberin üstüne binmez. Uzun yaprak kendi içinde kayar ve alt kenarı solarak devamını gösterir. Dar ekranda görev ilk ekranda başlar.
- Sahne şeridi her sayfada atlasın mekân resmini kullanır. Tema ile resim eşlemesi v1.6.0 ile aynıdır. Resim 768×469 boyutundan yalnızca tam sayı katlarla kırpılır ve büyütülür. Rehber aynı ölçekte, resmin zeminine basacak biçimde çizilir. Dar şeritte kırpma rehberi bütünüyle görünür tutar. Açık sayfanın resmi ilk ekranla, komşu sayfalarınki önceden yüklenir. Resim yüklenemezse görev kolunun çizilmiş piksel sahnesi aynı rehberle gösterilir.
- Rehber atlasın 192 piksellik çizimleriyle oynar. Bekleme varsayılandır. Model değişirken gösterir, elle kullanılan düzeneklerde alet tutar. Yanlış denemede not alır, Aion ardından deftere yazar. Başarıda iki kez sekerek işaret eder. Paftada zıplama karesi olmadığından sekme tam piksellik kaydırmadır. Hareket azaltıldığında her an için tek sabit poz gösterilir, konfeti çizilmez. Adımları göster paneli 256 piksellik portreyi kullanır.
- 39 düzenek ve 2 kamp sayfasının her birinde görev, ipucu, Dene, konfeti ve içindekilerde ilerleme vardır. Bu kısım görev kolundan gelir.
- Atlasın etkileşimleri görevin yolu oldu. Dere gözleminde iki dal modelde düğmedir. Dal yakın planı ve saha kaydını açar. İkinci dalı incelemek görevin ikinci izidir, ayrı onay kutusu kalktı. Su çarkı ve mil aynı modelde döner. Kavrama modelde Bağla ve Ayır düğmesidir, lamba görevi bu kavramayla çözülür. Optikte ekran ışınlar boyunca sürüklenir ve görev bu sürüklemeyle çözülür. Kamp krokisi atlasın taşkın koşullarına eşlenen çizimini kullanır. Görev kimlikleri ve çözümleri değişmedi.
- Tek bir `src/atlas.ts` yayınlanan iki paftayı tanımlar: Aion 14, Ömer 10 kare, 192 piksellik hücre, ayak çizgisi 179. Görev kolunun 128 piksellik paftaları ve kaynakları kaldırıldı. `scripts/sprites.py` her hücre boyutunu işler. 64 renkli temizlik denendi. 3 kat büyütülmüş karşılaştırmada Aion’un iris çizgisi ve Ömer’in dili kayboldu. Bu yüzden çizimler olduğu gibi yayınlanır: Aion 51 636, Ömer 11 060 renk, yumuşak kenar yok, ayak çizgisi bütün karelerde aynı. Sınama bu gerçekleri doğrular, bir palet sınırı iddia etmez. Kaynaklar `art-src/atlas` altında durur. `?atlas=1` yayınlanan paftaları, portreleri ve animasyonları gösterir.
- Başlıklar atlasın Source Serif yazı tipiyle dizilir, `font-display: swap` kullanılır. Yazı tipi, mekân resimleri, portreler ve paftalar web sürümünün sürüme bağlı çevrimdışı önbelleğindedir.
- v1.6.2’nin Android 11 WebView 83 kuralları korunur. Kodda `inset`, esnek `gap`, `:has()` ve yeni dizi yöntemleri yoktur, `dvh` öncesinde `vh` satırı vardır. APK denetimi birinci dalı inceler, saha kaydını okur, sonra içindekilerden gece nöbetine geçer. Gece görevi dere planıyla açıldığı için devir notundaki çıkış Güney sahanlığıdır.

### Doğrulama

`npm run check` 35 sınamayı, `npm run build` WebView 83 hedefli derlemeyi kontrol eder. Derlemeyi `npx vite preview --port 4177` ile sun ve `node scripts/smoke.mjs http://localhost:4177/` çalıştır. Betik 16 denetim yapar: 1440×900 sığma, şeritte dere resmi, ikinci dalın yakın planı ve saha kaydı, sürüklenen köşede kıvrılma katmanı, ok tuşu ve geri düğmesi, dişli görevinde önce ipucu sonra başarı, yeniden açılışta içindekiler işareti, 390×844 ilk ekranda görev, yatay kaydırma yokluğu, gece devir notu, `?atlas=1` ve konsol hataları. Elle `gozlem`, `atolye-su-gucu/devir`, `bilim-optik/odak` ve `ilk-gece` sayfalarını, hareket azaltmayı ve yalnızca klavyeyle kullanımı dene.

### Sınırlar

Belge 1440×900 ve 1366×768 boyutunda kaymaz, ama kamp sayfalarında, mantık düzeneğinde ve saha kaydı açık gözlemde sağ yaprak kendi içinde kayar. Dene düğmesine yaprak kaydırılmışken basılırsa rehberin tepkisi görünmez. Rehberin yürüme karesi yoktur, görev kolundaki dere yürüyüşü kaldırıldı. Ömer’in yazma karesi yoktur, not alma pozunda kalır. Kamp krokisindeki küçük rehber 192 piksellik karenin yarı boyutlu, yumuşatılmış kopyasıdır. Katmanlar arası geçişte, örneğin tablet döndürülünce, açık düzeneğin kaydedilmemiş ayarları sıfırlanır. Android WebView 83 üzerindeki gerçek cihaz çalıştırması CI sonucunu bekliyor.

### v1.7.1

v1.7.1 Aion karakterini kitaptan çıkarır. Paftası, portresi ve kaynak çizimi silindi, `src/atlas.ts` yalnız Ömer’i tanımlar, çevrimdışı önbellekte de Aion yok. Aion’un geçtiği 30 sahne cümlesi ve bir kurulmuş örnek, karakter olmadan ikinci tekil kişiyle veya yansız olarak yeniden yazıldı. Baykuş Ömer yalnız eskiden olduğu iki optik sayfasında, aynı pozlarla kalır. Rehbersiz sayfalarda sahne resmi kendi konusuna göre kırpılır, boş bir duruş yeri kalmaz. Başarıda modelde konfeti, sahnede kısa bir sıcak ışık ve piksel parıltısı belirir, yanlış denemede yalnız ipucu çıkar. Hareket azaltıldığında ikisi de çizilmez. Kamp krokisindeki küçük rehberin yerini piksel bir flama aldı. Adımları göster paneli kaldırıldı.

Açılır bölümlerin yerini sekmeler alır. Sol yaprakta durma koşulunun altında Adımlar, Kontroller, notu varsa Tarih, kaynağı varsa Kaynaklar, bölümün ilk sayfasında Yol haritası sekmesi durur. Sekmeler `role="tablist"` ile kurulur, ok tuşları, Home ve End çalışır, sekme şeridindeki ok tuşu sayfa çevirmez. Geniş ekranda panel yaprağın kalanını doldurur ve gerekirse kendi içinde kayar. Dar ekranda panel en uzun sekme kadar yer tutar, sekme değişince sayfa kaymaz. İçindekiler artık bir düğme ve üste açılan paneldir, odak içeri girer, Esc kapatır, bütün bölümlerin sayfaları açık listelenir. Gece nöbeti notu her zaman görünür. Dere gözlemindeki saha kaydı baştan yerindedir, dal seçilince içi dolar. Kitapta `details` öğesi kalmadı.

Doğrulama: `npm run check` 31 sınama (Aion paftasının 4 sınaması kalktı), `node scripts/smoke.mjs http://localhost:4179/` 26 denetim. Belge 1440×900, 1366×768 ve 1280×720 boyutunda 41 sayfanın hiçbirinde kaymaz. APK denetimi gece notunu açmadan okur.

## v1.8.0 · Döndürülebilir 3B düzenekler

İlk 72 Saat bölümünün yedi sayfasında sahne şeridi ve düz model kalktı. Yerlerinde döner bir tabla üstünde tek bir gerçek nesne durur. Okur nesneyi sürükleyerek veya odaklayıp `←`, `→` ve `Home` ile çevirir. Bu tuşlar ve sürükleme düzenekteyken sayfa çevirmez. Görev kontrolleri nesnenin parçalarını kaydırır, kartın sağ altındaki satır durumu yazar. Başarıda nesne bir kez yavaşça döner, yanlış denemede kısa sarsılır. Hareket azaltıldığında kendiliğinden dönme, sarsılma ve geçiş yoktur.

- `gozlem` saha gözlem istasyonu: üç ayaklı yatay kayıt tahtası, iki satırda pirinç sürgüler, kıyıda iki taşkın direği. İkinci dal incelenince pirinç işaret direğin birikinti hizasına çıkar. Direklere dokunmak dal düğmesine basar.
- `su` su istasyonu: raylı kapaklı içme suyu kabı, ayrı işlem kabı, üç duraklı kova rayı, yakıt izinde yükselen uyarı bayrağı.
- `barinak` ve `ilk-gece` kamp maketleri: altı düzlük sitelerin yüksekliğinde. Parçalar tepsiden kalkar, maketin üstünden geçip seçilen düzlüğe iner. Yağmurda ölçer yükselir, alçak düzlükler su rengine döner. Düzlüklere dokunmak yer düğmesine basar.
- `ates` ateş güvenliği standı: kayar söndürme kapağı, sedire kayan kuru minder, raylı rüzgâr siperi, kuvvetli rüzgârda direğe çıkan bayrak.
- `surtnme` köz tezgâhı: yay matkabı, merceğin altına örnek kaydıran tepsi (A toz, B alev, C köz), döner ibreli defter.
- `stok` su defteri masası: başlangıç, eklenen, kullanılan ve kalan için dört çubukta pirinç sürgüler, kalan çubuğunda 10 L çentiği.

Şekiller derleme anında `figures/` altında kurulur (Anatomy kiti, `vendor/anatomy`, MIT). `npm run figures` JSON dosyalarını, `src/figures-index.ts` dizinini ve Chrome 83 yedekli kit CSS'ini yazar, ikinci çalıştırma bayt bayt aynıdır. Sözleşme ve yeni şekil ekleme `figures/README.md` içindedir. Diğer bölümler 2B plaka ve modelle aynen kalır. Sayfa kıvrılırken komşu yüzde şeklin dinlenme karesi görünür, canlı şekil durur. Servis çalışanı şekilleri `public/figures/manifest.json` listesinden çevrimdışı önbelleğe alır.

### Doğrulama

`npm run check` 36 sınama (5 yeni: şekil arayüzü, her sayfanın şekli, `follow` aralıkların uçlarında ve ortasında sonlu, kamp yükseklikleri `camp.ts` ile aynı, dosya bütçesi ve belirlenimcilik). `node scripts/smoke.mjs` 33 denetim: gözlem şekli yüklenir ve 2B plaka ile model yoktur, sürükleme nesneyi çevirir sayfayı çevirmez, odaktaki şekilde `→` nesneyi çevirir, görev önce ipucu sonra başarı verir ve şekil tezgâhı izler, kıvrılma, 390×844 ilk ekranda görev ve yatay kaydırma yok, hareket azaltmada şekil durur, şekilsiz sayfada plaka ve model durur.

Her şekil için kit denetimi ve hızlı tur denetimi (`--audit --quick`) sorunsuz biter. Tam tur denetimi (`--audit`) `su` (751 s) ve `barinak` (674 s) için geçti. Bu çalıştırmadan sonra yalnız tabla çentiklerine `free` işareti eklendi, geometri aynı. Diğer beş şekilde yalnız hızlı tur denetimi vardır. `turn-check --order` ile `su` ve `barinak` 360 durumda sırası bozuk çift vermez, `--lines` ile boşta uç yoktur.

### Sınırlar

3B motor Anatomy kitinin beta motorudur. Dönüş yalnız dikey eksen etrafındadır, yükseklik açısı sabittir. Bölüm 2 ile 9 hâlâ 2B'dir. Kamp maketinin kıvrılma karesinde parçalar tepside görünür, canlı şekil yerleşimi açılınca gösterir. 390 piksel ve 4 kat yavaşlatılmış işlemcide bir kare görevi yaklaşık 21 ms sürer, 16 ms hedefinin üstündedir.
