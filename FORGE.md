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

### v1.7.2 · İzometrik teknik levhalar

39 düzenek ve iki kamp kesiti, resimli sahneyle aynı sayfa durumundan çizilir. Mil yatağının komparatörü ölçülen yükseklik farkını gösterir. Optik rayda görüntü düzlemi hem mercekten nesneye uzaklığa hem de ekranın konumuna bağlıdır. Su çarkıyla çıkış mili kaplin ayrılınca birbirinden bağımsız davranır. Görev ayarları, serbest deneme, kayıt ve kılavuz sekmeleri v1.7.1 tabanından gelir.

Anatomy’nin çizim ve hareket ilkeleri, kitin kaynak dosyalarına erişilemediği için projedeki SVG motoruyla uygulanır. `tests/anatomy.test.ts` bütün katıların varsayılan, uç değer ve görev ayarlarında çizildiğini, sayısal koordinatların sonlu ve görünüm sınırları içinde olduğunu denetler. Proje Android duman testi teknik levhada dalı inceler, gece nöbeti kaydını çevrimdışı okur.

v1.7.3 komparatörün ibre ve taksimatını kadranın ön yüzüne taşır. Teknik levha aynı anda ikinci ve birinci yatak arasındaki işaretli yükseklik farkını milimetre olarak gösterir.

### v1.7.4 · Döndürülebilir mil hizalama düzeneği

Mil yatağı dersi doğrudan 3B modelle açılır. Kullanıcı modeli döndürebilir ve sağ rulmanın kapağıyla bileziklerini mil boyunca ayırabilir. Milin eğimi ve kadranın ibresi mevcut yükseklik kontrollerini izler. 3B çizici yalnızca ilgili derste başlatılır. Çizicinin modülleri web sürümünün çevrimdışı kopyasına dahildir. WebGL 2 bulunmuyorsa teknik levha açılır.

### v1.8.0 · İlk 72 Saat

İki dal üzerindeki taşkın izini karşılaştır, yağmurda kampın çıkışını takip et. Açıklamalı örnek 1 bölümde toplam 7 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/ilk-72-saat/gozlem) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/ilk-72-saat/ilk-gece)

### v1.8.1 · İlk Araçlar ve Ortak Ölçü

Bir çıtayı ters çevir ve kopya cetvelde sıfır kayması ile aralık hatasının izini gör. Açıklamalı örnek 2 bölümde toplam 11 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/ortak-olcu/malzeme) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/ortak-olcu/cetvel)

### v1.8.2 · Gıda Üretimi ve Depolama

Aynı tarlanın fidelerini say, tohumluk ve tüketim payının tartımdaki değişimini izle. Açıklamalı örnek 3 bölümde toplam 15 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/gida-depo/toprak) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/gida-depo/cikis-orani)

### v1.8.3 · Çark ve Makine Yapımı

Mil yataklarını 22 mm ve 15 mm ile karşılaştır. İkinci yatağı yükselt ve kesitteki merkezlerle kadranı birlikte izle. Açıklamalı örnek 4 bölümde toplam 19 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/cark-makine/kaldirac) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/cark-makine/mil-yatak)

### v1.8.4 · Atölye, Su Gücü ve Altyapı

Şablonu aynı referansa oturt. Su çarkında kaplini ayırınca çıkış milinin sayacı yerinde kalır. Açıklamalı örnek 5 bölümde toplam 24 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/atolye-su-gucu/delme-kilavuzu) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/atolye-su-gucu/devir)

### v1.8.5 · Elektrik ve Haberleşme

On watt gücündeki yükün iki saatte tükettiği 20 Wh enerjiyi güç-zaman grafiğinde izle. Açıklamalı örnek 6 bölümde toplam 28 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/elektrik-haberlesme/donusum) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/elektrik-haberlesme/watt-saat)

### v1.8.6 · Bilim, Optik, Sağlık ve Endüstri

Optik ray üzerinde nesneyi uzaklaştır. Gerçek görüntünün yönünü ve hangi konumda netleştiğini iki ışınla takip et. Açıklamalı örnek 7 bölümde toplam 32 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/bilim-optik/deney) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/bilim-optik/odak)

### v1.8.7 · Dijital Sistemler

Tek adımda talimatı yürüt. Zamanı geri aldığında yazmaç, sinyal ve program sayacı birlikte geri gelir. Açıklamalı örnek 8 bölümde toplam 37 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/dijital-sistemler/bit) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/dijital-sistemler/program)

### v1.8.8 · Çipler, Yapay Zekâ ve İleri Üretim

Aynı plaka üzerindeki iki işareti incele. Üst katmanı döndürdüğünde uzak bağlantının neden kaydığını gör. Açıklamalı örnek 9 bölümde toplam 41 sayfada açılır. [Bölüm](https://kaansavukduran.github.io/medeniyetiyeniden/#/ileri-uretim/malzeme-den-desene) · [Örnek](https://kaansavukduran.github.io/medeniyetiyeniden/#/ileri-uretim/katmanlar)

## v1.9.0 · Hareketli üç boyutlu sahneler

Dokuz bölümün 41 sayfasında açıklamalı örnek, sayfaya özgü bir üç boyutlu düzenekle açılır. İlk sayfada suyun yükselişi ile kıyıda bıraktığı izi aynı kesitte izle. Dişlileri yandan çevirip iki çarkın hareketini karşılaştır. Optik tezgâhta alıcı ekranı sürükleyerek ters görüntünün hangi uzaklıkta netleştiğini incele.

Sahne görünür olduğunda anlatım bir defa oynar. Sahneye dokunmak hareketi durdurur. Yüzeyi sürüklemek veya odaktayken ok tuşlarına basmak bakış açısını değiştirir. Zaman çubuğu, ileri ve geri düğmeleri ile teknik çizim aynı evreyi gösterir. Hareketi azaltma tercihiyle açılış sabittir ve evreler elle ilerletilebilir.

Modeller `src/exhibits/` içinde derse göre tanımlıdır. WebGL 2 desteği bulunmayan cihazlarda aynı parçalar yazılımla çizilir. `scripts/guides-smoke.mjs` dersleri, hareketi, kamera ve çizim geçişlerini tarayıcıda sınar. [Dere kıyısı](https://kaansavukduran.github.io/medeniyetiyeniden/#/ilk-72-saat/gozlem) · [Optik tezgâh](https://kaansavukduran.github.io/medeniyetiyeniden/#/bilim-optik/odak)

### v1.9.1 · Dere kesiti

Dere yatağının dört kenarında toprak katmanları görünür. Zeminin üzerinde duran su kesitinin yüksekliği, anlatımda su yükseldikçe değişir. Sahneyi döndürüp taşkın izleriyle suyun ulaştığı seviyeyi karşılaştırabilirsiniz.

### v1.9.2 · Teknik çizimde dokunarak seçim

Telefonda üç boyutlu sahneyi döndürdükten sonra teknik çizime geçip bir parçaya dokunarak ilgili evreyi açabilirsiniz. Sürükleyerek kaydırmak seçimi değiştirmez. 390 × 844 telefon görünümünde bit ağırlığına dokunma, evreyi ilerletme ve sayfayı köşeden çevirme birlikte sınandı.

### v1.9.3 · Sahne kumandaları

Kamerayı parmakla çevirdikten sonra ilk dokunuşla görünümü değiştirme, ileri ve geri alma aynı dokunma davranışını kullanır. Serbest kaydırma ile kontrol seçimi ayrı tutulur. Dar ekranda kumandaların kağıt kenarına uzaklığı eski Android WebView sürümlerinin de anlayabileceği CSS özellikleriyle belirlenir.

### v1.9.4 · Yalnız üç boyutlu görseller

Etkileşimli kitaptaki iki boyutlu görsel katman kaldırıldı. Sayfalarda artık yalnız döndürülebilir 3B sahneler var. Sağ yapraktaki boyalı mekân şeridi, sekiz mekân resmi, Baykuş Ömer'in paftası ve portresi, yedek piksel sahneleri, atlas önizlemesi ve `?atlas=1` adresi, `scripts/sprites.py` ile `art-src/` kaynakları kitaptan çıktı. Açıklamalı örnekteki teknik çizim düğmesi ve onunla eşlenen SVG kesitler de kaldırıldı. Anlatımın evreleri, zaman çubuğu, ölçüm satırı ve açıklamalar aynı kaldı, ölçüm satırı artık doğrudan ders verisinden hesaplanır. Telefonda kamerayı çevirdikten sonra ileri, geri ve büyüt düğmelerinin ilk dokunuşla çalışması korundu. Çizimdeki parçaya dokunarak evre seçme yalnız çizimde vardı ve onunla birlikte gitti. 3B sahnede bir parçaya dokunarak evre seçmek önceki gibi çalışır.

Kendin dene bölümünde resimli düzenek, sürüklenen tutamaklar ve izometrik teknik levhalar kaldırıldı. Kumandalar, ölçüm satırı, saha kaydı, su defteri ve ilerleme kaydı (`medeniyet-progress-v1`) değişmedi. Dere gözleminde iki dal ve su çarkında kaplin düğme sırasıyla seçilir. Kamp krokisi iki düğme sırasıdır: taşınacak nesne ve altı yer. Yer düğmeleri orada duran nesneleri, yağmurda su altında kalan yerleri ve sorunlu noktayı gösterir. Mil yatağında kumandalarla değişen 3B model kaldı. Diğer derslerin 3B sahneleri anlatım evresine göre kurulduğu için görev ayarlarıyla sürülmedi. Bu derslerde Kendin dene yalnız kumandalardan oluşur.

Sayfa çevrilirken yaprakta 3B sahnenin o anki karesi kalır. Komşu sayfanın sahne alanı boş sahne çerçevesiyle görünür, yerinde boşluk kalmaz. Ne WebGL 2 ne de Canvas çalışırsa sahnenin yerinde kısa bir not çıkar, evreler ve ölçümler metin olarak sürer. Kontroller sekmesindeki karşılaştırma levhaları etkileşimli kitaptan çıktı. Aynı levhalar teknik PDF ve Markdown edisyonunda kalır. Hizmet çalışanı artık resim önbelleğe almaz, derleme yaklaşık 3,6 MB'tan 1,9 MB'a indi.

`npm run check` 28 sınamayı çalıştırır. Yeni sınama `public/art` altında yalnız logo ile PDF levhalarının kaldığını, kaynak kodun resim yolu içermediğini ve her dersin bir 3B sahnesi olduğunu denetler. `scripts/smoke.mjs` sayfada boyalı resim, SVG veya ikinci bir tuval olmadığını, kıvrılan yaprakta 3B karenin taşındığını ve kamp krokisinin düğmelerle çalıştığını sınar. `scripts/guides-smoke.mjs` 41 sayfada çizim yokluğunu, 3B sahnenin evreler boyunca değiştiğini ve hiç çizim bağlamı olmayan cihazdaki metin yedeğini sınar.

### v1.9.5 · Kendin dene düzenekleri

Kendin dene bölümüne kumandalarla sürülen döndürülebilir 3B düzenekler geldi. İlk dört bölümün mil yatağı dışındaki on sekiz sayfasında kumandalar, görev başlangıcı ve seçilen dal doğrudan sahneye gider. Su defterinde kapak kapanır, dere suyu seçilen kaba akar ve yakıt izli su kullanılırsa kırmızı işaret çıkar. Kamp krokisinde barınak, su kabı, atık noktası ve çıkış seçilen yere taşınır, yağmur açılınca alçak yerler su altında kalır ve sorunlu yer işaretlenir. Dere gözleminde incelenen dal halkayla gösterilir ve iki satırlık defter sahnede de yazılır. Mil yatağı kendi hizalama modelini korur.

Görev yeniden kumandaların üstünde durur. Dene düğmesi görevi denetler. Yanlış denemede ipucu çıkar, düzenek kısa bir an yana sallanır ve üstünde küçük bir Henüz değil notu görünür. Görev tamamlanınca doğru durum yeşil işaretlerle kalır ve düzeneğin üstünde Görev tamam yazar. Görevin sabit tuttuğu kumandalar kilitlenir, gerek duymadığı kumandalar gizlenir. Örneğe dön kilitli değerleri görev başlangıcında bırakır. Görev mantığı, övgü ve ipucu metinleri, uygulama kaydı ve ilerleme deposu (`medeniyet-progress-v1`) değişmedi.

Düzenek sürüklenerek veya odaklıyken ok tuşlarıyla döner, Home başlangıç açısına döner. Odaklı düzenekteki ok tuşu ve düzenek üstündeki sürükleme sayfayı çevirmez. Boşta sahne durgun bir karedir, yalnız değer değişince yarım saniyelik geçiş çizilir. Azaltılmış hareket tercihinde geçiş ve sallanma olmaz. Ekran dışındaki düzenek çizilmez. Sayfada tek canlı 3B bağlam kalır: Kendin dene açılınca açıklamalı örneğin sahnesi kapanır, örneğe dönünce düzenek kapanır ve sahne yeniden açılır. WebGL 2 yoksa düzenek yazılım çizicisiyle çizilir, hiçbir çizici yoksa yerinde kısa bir not çıkar ve kumandalar, ölçüm ve görev metinle sürer.

Sahneler `src/benches/` altında bölüm başına bir dosyadadır ve `src/exhibits/bench.ts` onları aynı sahne parçasıyla açar. Sözleşme README'deki Kendin dene sahneleri bölümünde yazılıdır, beşinci bölümden dokuzuncu bölüme kadar her bölüm kendi dosyasıyla ayrı ayrı eklenebilir. Sahneler açıklamalı örneklerin parçalarını kullanır, yeni bir yük parçası açılmaz. Sahne parçası 89 kB'tan 117 kB'a çıktı.

`npm run check` 30 sınamayı çalıştırır. Yeni sınama her sahne dosyasının adını, anahtarlarının gerçek sayfalar olduğunu, kendi çizici açmadığını ve çevrilmiş bölümlerde her sayfanın bir sahnesi olduğunu denetler. `scripts/smoke.mjs` düzeneğin tek bağlam olarak açıldığını, kumandayla değiştiğini, sürükleme ve ok tuşunun sayfayı çevirmediğini, Dene düğmesinin ipucu verdiğini ve kamp krokisinin 3B modelle çizildiğini sınar. `scripts/guides-smoke.mjs` on sekiz sayfanın her birinde aynı denetimleri yapar, su defterinde doğru çözümün Görev tamam işaretini verdiğini, yazılım çizicisini ve çizicisiz cihazdaki metin yedeğini sınar.

### v1.9.6 · Bütün bölümlerde Kendin dene düzenekleri

Kendin dene düzenekleri beşinci bölümden dokuzuncu bölüme kadar bütün sayfalara geldi. Artık mil yatağı dışındaki her sayfada kumandaların üstünde döndürülebilir bir 3B düzenek durur. Delme kılavuzu seçilen kenara oturur, torna aynası kelepçe sıkılınca kapanır ve kalibre ölçülen çapı gösterir. Debi sayfasında akış kalınlaşır, kova dolar ve kronometre süreyi tutar. Su çarkı kaplinle değirmen taşını veya üreteci çevirir, hat bakımında açık vanaların arkasındaki evlerin pencereleri yanar. Elektrik sayfalarında sayaç ibresi, lamba parlaklığı ve 25 Wh'lik akü hücreleri kumandaları izler. Mesaj sayfasında alıcının tepsisi geri okuma açılınca görünür, eksik parça kırmızı boşlukla belirir.

Optik tezgâhta ışınlar yalnız görüntü düzleminde ekranda buluşur. Mercek üretiminde çizik dağınık ışın ve hale ekler, soğuk zincirde sıfırın altında dolap buzlanır. Dijital bölümde anahtarlar, lambalar, doğruluk tablosu kartları, yarı toplayıcı ve sırayla dışarı kayan komut kartları görevle birlikte değişir. İleri üretimde taşıyıcı kristali istasyonlar arasında taşır, üst katman X ve Y kumandalarıyla kayar ve hizalanınca temas noktaları yeşile döner. Görev mantığı, övgü ve ipucu metinleri ile ilerleme deposu değişmedi.

`npm run check` her bölümde her sayfanın bir sahnesi olduğunu denetler. `scripts/guides-smoke.mjs` artık bütün bölümlerdeki Kendin dene düzeneklerini tek tek açar, kumandayla değiştiğini, sürüklemenin ve ok tuşunun sayfayı çevirmediğini ve tek bağlam kaldığını sınar.

### v1.9.7 · Telefonda okunabilirlik

Telefonda Kendin dene düzeneği artık açıklamalı örnekle aynı genişlikte, kağıdın kenarına yakın açılır. 390 piksellik ekranda sahne 280 yerine 344 piksel genişliğindedir ve yüksekliği ekran genişliğiyle birlikte büyür. Mil yatağının modeli de aynı genişliğe çıktı. Sahnedeki tabela ve etiketler küçük ekranda en az 11,5 piksellik harfle çizilir, gerekirse büyür ve birbirinin üstüne gelirse kısa yoldan yukarı veya aşağı kayar. Tabelalar modelin önündeki parçaların arkasında kalmaz. Cetvelin sayıları çentiklerinin üstünde kendi boyunda kalır. Küçük ekranlarda okunması zor olan değerler bir tabelada da yazar: sıcaklık deneyinde son fark, yarı toplayıcıda toplam ve elde, plaka hattında plakanın istasyonu ve ölçüm sonucu, model doğrulamada kayıttaki adet.

Görev tamam ve Henüz değil işareti modelin üstünden kalkıp sahnenin alt çubuğuna geçti, böylece ortadaki tabelaları örtmez. İşaretin yeri boşken de ayrılmış kalır, işaret çıkınca hiçbir şey kaymaz. Dar ekranda çubuktaki ipucu kısalır. Mil yatağı modeli de aynı işareti başlık çubuğunda gösterir.

Kamp krokisinde aynı yere taşınan parçalar artık birbirinin içine girmez. İki parça yan yana durur, üç veya dört parça olunca barınak arkaya geçer ve diğerleri önünde sıralanır. Yeni gelen parça yerine inerken oradakiler yer açar.

Telefonda sayfa çevrilirken kıvrılan yaprak sayfanın ekranda görünen bölümüdür. Okurun baktığı 3B sahnenin karesi yaprakta kalır, alttaki sayfa başından görünür. Yaprağın gölgeleri sayfanın dışına taşmaz, bu yüzden çevirmeye başlarken sayfa kaymaz. Komşu sayfaların 3B sahnesinin ilk karesi sahne açıldıktan kısa süre sonra aynı çiziciyle bir kez çizilir. Kıvrılan yaprağın altında boş bir çerçeve yerine bu kare görünür. Görev mantığı, övgü ve ipucu metinleri ile ilerleme deposu değişmedi.

`scripts/smoke.mjs` 390 piksellik telefonda düzeneğin en az 340 piksel genişlikte olduğunu, tabelaların en az 11 piksellik harfle ve üst üste binmeden çizildiğini, görev işaretinin modelin dışında durduğunu, kıvrılan yaprağın okurun gördüğü yerde 3B kareyi taşıdığını ve alttaki sayfanın sahnesinin dolu olduğunu sınar. `scripts/guides-smoke.mjs` her düzenekte tabelaların harf boyunu ve çakışmasını, telefonda açıklamalı örneğin genişliğini ve mil yatağı modelindeki Görev tamam işaretini sınar.

### v1.9.8 · Canlı hareket

Kendin dene düzenekleri artık boşta da canlıdır. Hareketin asıl konu olduğu sahnelerde parçalar kumandaya dokunmadan döner ve akar: su çarkı akışla orantılı hızda döner, kaplin kapalıysa mil çarkla aynı yöne ve aynı hızda döner, taş da onunla döner. Dişli çifti yavaşça döner, çıkış çarkı ters yöne ve diş oranında döner, dişler birbirine geçmiş kalır. Torna aynası ve parça yalnız İşle adımında döner, bu adıma girerken hızlanır ve çıkarken durur. Debi sayfasında musluktan inen damlalar akışı gösterir, kovadaki su ise yalnız kumandadaki litreyi gösterir. Hat bakımında su yalnız açık bir koldan bir eve çıkabildiğinde borularda ilerler, kapalı hatta yerinde durur. Dinamoda krank ve rotor seçilen devirle orantılı döner. Mesaj sayfasında yeniden gönderilen her parça kendi renginde bir işaretle telsiz hattı boyunca alıcıya gider. DUR kartı olmayan programda işlemci son karttan sonra da al, çöz ve yürüt lambalarını sırayla yakar. Bakım tezgâhında rotor ölçülen hızla, on saniyede ölçülen tur kadar döner. Kamp krokisinde yağmur açıkken damlalar yağar, dere gözleminde dere akar, ateş sayfalarında alev titrer ve rüzgâr izleri ilerler. Dijital bölümde açık anahtarlardan lambalara akım işaretleri gider, arşivde açılan kopyanın sürücüsü döner. Toplam on dokuz sahne canlıdır. Hız bir değere bağlıysa değer değişince parça yerinden sıçramaz, yalnız hızı değişir. Değerlerin, görevlerin, övgü ve ipucu metinlerinin ve ilerleme deposunun hiçbiri değişmedi.

Canlı çizim sahne kabının işidir. Sahne o anki durumun hareketli olduğunu `view.live` ile bildirir. Sahne kabı ancak düzenek ekrandaysa, sekme görünürse, üstünden bir sayfa kıvrılmıyorsa ve okur azaltılmış hareket istememişse sürekli çizer. Telefonda ve yoğun ekranlarda saniyede en çok 30 kare, yazılım çizicisinde 20 kare çizer. Cihaz bu hıza yetişemezse önce saniyede 15 kareye iner, yine yetişemezse ya da bir kare çizim bütçesini aşarsa düzenek durgun kareye döner. Ekran dışındaki, gizli sekmedeki ve kapatılmış düzenek hiç çizilmez. Sayfada yine tek WebGL bağlamı vardır. Açıklamalı örnek sahneleri zaten oynatılırken zaman çubuğuyla birlikte hareket ediyordu, onlara dokunulmadı.

`npm run check` 34 sınamayı çalıştırır. Yeni sınamalar hızı değişen hareketin sıçramadığını, dişli çiftinin ters yöne ve diş oranında döndüğünü, kare sınırlarını ve canlı sahnelerin `view.live` bildirdiğini denetler. `scripts/smoke.mjs` dişli sahnesinin girdi olmadan değiştiğini, gizli sekmede, azaltılmış harekette ve kapatıldıktan sonra hiç kare çizmediğini, telefonda debi sahnesinin saniyede en çok yaklaşık 30 kare çizdiğini ve ekran dışına kaydırılınca durduğunu sınar.

### v1.9.9 · Parçalarına ayrılan ve yapımı öğretilen düzenekler

Kendin dene düzeneğinin alt çubuğunda artık üç görünüm vardır: Görev, Parçalar ve Nasıl yapılır. Görev görünümü önceki gibidir, kumandalar düzeneği değiştirir ve canlı hareket sürer. Görevler, övgü ve ipucu metinleri, değerler ve ilerleme deposu değişmedi.

Parçalar görünümünde kırk düzeneğin her biri 5 ile 15 arasında adı olan parçaya ayrılır, toplam 295 parça. "Parçalara ayır" düğmesi ya da E tuşu parçaları dıştan içe, kademe kademe ve yumuşak bir hareketle gerçek söküldükleri yönde uzaklaştırır. Masa, zemin veya gövde gibi diğerlerini taşıyan parça yerinde kalır. Kamera ayrılan parçaların hepsini, telefonda da, kadrajda tutacak kadar geri çekilir. "Renk kodu" düğmesi ya da C tuşu her parçayı düz bir renge boyar, aynı gruptaki parçalar aynı renk ailesindedir ve hiçbir renk koyu sahnede kaybolacak kadar koyu değildir. Bir parçaya dokunmak onu seçer, sürüklemek düzeneği döndürür. Seçilen parça vurgulanır, diğerleri soluklaşır ve altta parçanın kartı açılır: adı, rengi, ne olduğu, bir benzetme, olmasaydı ne olacağı ve açılabilen bir ayrıntı. Esc seçimi kaldırır. Masaüstünde fare bir parçanın üstüne gelince adı görünür. Parça listesi klavyeyle gezilebilir, telefonda yatay kayan tek bir satırdır. Parçalar yeterince ayrılınca ya da fare üstlerindeyken adları en az 11,5 piksellik harfle ve üst üste binmeden yazılır. Seçme WebGL ile de, yazılım çizicisiyle de çalışır. Parça metinleri bölüm dosyalarındaki bilgilere dayanır.

Nasıl yapılır görünümü düzeneğin gösterdiği aracın ya da kurulumun nasıl yapılacağını 3 ile 8 adımda anlatır, toplam 187 adım. Her adım sade tek bir cümledir, bir terim ilk geçtiği yerde parantez içinde açıklanır. Adımların üstünde Gerekenler, altında Kontrol ve sayfanın Durma koşulu vardır. Gerekenler sayfanın kendi listesinden gelir, Durma koşulu sayfadakiyle harfi harfine aynıdır. Rehber hiçbir yerde sayfanın izin vermediği bir işi tarif etmez. 3B sahnede N. adımda önceki adımların parçaları yerinde durur, o adımın parçaları vurgulu olarak yerine gelir, sonraki adımların parçaları görünmez. Önceki ve Sonraki düğmeleri ile "Adım 2 / 5" sayacı adımlar arasında gezer. Sol ve sağ ok tuşları yalnız adım denetimi odaktayken adım değiştirir ve sayfayı çevirmez. Azaltılmış hareket isteyen okur için parçalar yerine anında gelir.

Fizik denetimi için sahne kabı her parçanın kutusunu ölçer. Tam ayrılınca iç içe geçen, ayrılırken başka bir parçaya çarpan, zeminin altına inen ve takılıyken hiçbir şeye dayanmadan havada duran parça kalmadı. Bunun için bazı sahnelere küçük destekler eklendi: elektrik kesintisi sahnesine zemin tahtası, deney sahnesindeki ekrana ayak, işlemci sahnesinde her aşamaya bir dikme, su çarkı oluğunun ayakları yere indi, torna arabasının kızakta duran bir altlığı oldu ve mastar sahnesindeki parçalar artık tablaya oturuyor. Bir sahnede tek WebGL bağlamı kuralı ve ekran dışında çizmeme kuralı korundu.

`npm run check` 37 sınamayı çalıştırır. Yeni sınamalar her düzeneğin 5 ile 15 parçası olduğunu, her parçanın bütün metinlerinin dolu, renginin geçerli, açık ve diğerlerinden ayırt edilir olduğunu, kimliklerin benzersiz olduğunu ve taşıyıcı dışındaki her parçanın yerinden çıktığını denetler. Yapım rehberlerinde 3 ile 8 adım olduğunu, adımların yalnız var olan parçaları andığını, her parçanın tam bir adımda yerine konduğunu, sıranın ayırma sırasının tersi olduğunu ve Durma koşulunun sayfayla aynı olduğunu da denetler. `scripts/guides-smoke.mjs` kırk düzenekte fizik denetimini, parçalara ayırmanın görüntüyü değiştirip tuvalin içinde kaldığını, dokunmanın parçayı seçip kartı açtığını, sürüklemenin seçmeden döndürdüğünü, Esc tuşunu, renk kodunu, adımlar arasında ileri geri gidişi ve adım denetimindeki ok tuşunun sayfayı çevirmediğini sınar. Telefonda kartın ve adımların sahnenin altında, taşmadan durduğunu da sınar.

### v1.9.10 · Parçaların yapımı, malzeme listesi ve montaj sırası

Kendin dene düzeneğinin alt çubuğunda artık dört görünüm vardır: Görev, Parçalar, Malzeme listesi ve Montaj sırası. Telefonda son ikisinin adı kısalır: Malzeme ve Montaj. Görev görünümü, kumandalar, canlı hareket, övgü ve ipucu metinleri ve ilerleme deposu (`medeniyet-progress-v1`) değişmedi.

Kırk düzeneğin 295 parçasının her birine bir yapım bilgisi eklendi. Her parça üç yoldan birindedir: Kendin yap (200 parça), Uyarla (68 parça, hazır bir nesne değiştirilir, örneğin cetvel kaldıraç kolu olur, şişe oluk olur) ya da Hazır al (27 parça, örneğin termometre, kumpas, multimetre, eğitim jeneratörü kiti, mercek). Uyarlama satın almaya tercih edildi. Her parçanın zorluğu (1–5), süresi, montaj cümlesi ve bağlandığı parçalar vardır. Yapılan ve uyarlanan parçalarda malzeme, araç, en az üç adım ve "Doğru oldu mu" denetimi yazar. Alınan ve uyarlanan parçalarda Türkçe ve İngilizce piyasa adı, alırken nelere bakılacağı, kopyalanabilir arama terimleri, satıcı türleri ve bir alternatif yazar. Mağaza adı, fiyat ve bağlantı yoktur. Ateş, ısı, kesici alet, dönen parça, su, elektrik, pil, kimyasal ve mercek geçen her parçanın kırmızı bir Güvenlik kutusu vardır. Bobin sarmak, mercek taşlamak, soğutma düzeneği kurmak ve plaka kesmek gibi işler için parça hazır alınır ve "bu rehberin kapsamı dışında" diye yazılır.

Parça kartının bölümleri Ne işe yarar, Yapılabilir mi, Nasıl yapılır ya da Nasıl uyarlanır, Nereden temin edilir, Nasıl bağlanır, Güvenlik ve Önceki ya da Sonraki parçadır. Boş bölüm yazılmaz. Arama terimine dokunmak onu kopyalar; panonun kullanılamadığı eski WebView'da terim seçili kalır. Nasıl bağlanır bölümündeki düğmeler bağlanan parçayı seçer. Parça listesinde her parçanın yolu yazar, sol ve sağ ok önceki ve sonraki parçayı seçer ve sayfayı çevirmez. Malzeme listesi her parça için yolu, adedi ve piyasadaki adı ya da ana malzemeyi, altında bütün işin araçlarını verir; bir satır o parçanın kartını açar. Montaj sırasında her adımın altında o adımda yerleşen parçaların montaj cümlesi yazar ve 3B sahnede yalnız yerleşen parçalar görünür.

Her parçanın kilogram olarak tahmini bir kütlesi vardır. Fizik denetimine denge eklendi: kütle merkezi zemine ve taşıyıcıya değen yüzeylerin çevresinin içinde kalmalıdır, kırk düzenekte de kalır. Havada duran parça kaldırıldı: kamp kovası bir sehpaya ve kola asıldı, eşik çizgisi iki dikmeye oturdu, kumpas ölçmeyecekken tezgâhta yatar. Gerçek bir nesne olmayan üç çizim (soğuk zincirde değişim oku, model doğrulamada kaynak bağı, devirde devir yolu) çizim olarak işaretlendi; bunlar destek ve denge denetiminden çıkar, çarpışma denetiminden çıkmaz.

Öğrenme verisi bölüm bölüm ayrı dosyalara bölündü ve okur o bölümde ilk kez Görev dışında bir görünüm açınca yüklenir. Görev hiç beklemez. Sahne kodunun ilk yüklenen kısmı 331,70 kB'tan (gzip 119,56 kB) 193,3 kB'a (gzip 76,8 kB) indi. Hizmet çalışanı öğrenme dosyalarını da çevrimdışı kullanım için önbelleğe alır.

`npm run check` 38 sınamayı çalıştırır. Yeni sınama her parçanın yapım bilgisini denetler: yol, zorluk, süre, montaj cümlesi, var olan parçalara bağlantı; yapılan parçada malzeme, araç, en az üç adım ve denetim; alınan parçada piyasa adı ve satıcı türü; mağaza adı, fiyat ve `https` olmayan bağlantı olmaması; tehlikeli konularda güvenlik satırı. Kütlelerin pozitif olduğu ve hiçbir parçanın `floating` olmadığı da denetlenir. `scripts/guides-smoke.mjs` kırk düzenekte dört görünümü, öğrenme verisinin Görev açılırken yüklenmediğini, denge denetimini, kart bölümlerinin dolu olduğunu, bağlantı düğmelerini, parça listesindeki okları, malzeme satırlarının kartı açtığını ve montajda yalnız yerleşen parçaların çizildiğini sınar. Telefonda malzeme listesinin ve montajın sahnenin altında, taşmadan durduğunu ve kısa görünüm adlarını da sınar.

### v1.9.11 · Android WebView 83 uyumluluğu, bağlam kaybı ve temizlik

Android 11 sürüm testinin çalıştığı WebView 83 (Chrome 83) için kaynak ve derleme tarandı. Stillerde Chrome 83'ün bilmediği ya da yanlış okuduğu şeyler düzeltildi: esnek kutularda `gap` yerine kenar boşlukları (ders düğmeleri, ölçüm satırı, oynatma çubuğu, mil modelinin başlığı ve düğmeleri), `inset` yerine `top`, `right`, `bottom`, `left`, `:is()` yerine iki ayrı seçici, `mask-image` yanına `-webkit-mask-image`. Sayfa köşesindeki çevirme ipucu Chrome 83'te hiç görünmüyordu, çünkü kuralı `:focus-visible` ile aynı seçici listesindeydi ve tarayıcı bilmediği seçicide bütün kuralı atar; `:focus-visible` ayrı kurala alındı. Mil modelinin tuvali `aspect-ratio` bilmeyen tarayıcıda da aynı 1,51 oranını `width` ve `height` niteliklerinden alır.

Derleme hedefi `['es2019', 'chrome83']` oldu. Betikler ES2019'a indirilir (`?.`, `??`, sınıf alanları ve mantıksal atama kalmaz); yalnız `import()` ve `import.meta` kalır, Chrome 63 ve 64'ten beri vardır. TypeScript artık ES2020 kitaplığıyla denetler, böylece `.at()`, `replaceAll`, `Object.hasOwn` ve `findLast` derlenmez. Yeni `scripts/compat-scan.mjs` `npm run check` içinde kaynaktaki stilleri ve tarayıcı arayüzlerini, `npm run build` sonunda da `dist` içindeki her betiği `acorn` ile ES2019 (artı `import()`) olarak ayrıştırıp yasak sözdizimi ve arayüz arar; bir sorun bulursa çıkış kodu 1'dir. `acorn` geliştirme bağımlılığı olarak eklendi. Pano kopyalamanın eski WebView yedeği (terimi seçili bırakmak) zaten vardı; tarama onu da arar.

WebGL bağlamı kaybolunca (GPU sıfırlanması, belleğini geri alan bir WebView) sahne ve düzenek artık "açılamadı" durumuna düşmez. Kayıp tutulur ve tarayıcı bağlamı geri verirse three.js sahneyi yeniden kurar, sahne aynı evrede, düzenek aynı görünümde (Görev, Parçalar, Malzeme listesi, Montaj sırası) ve aynı adımda yeniden çizilir. Üç saniyede geri gelmezse aynı nitelik ve olaylarla yeni bir tuval eskisinin yerine geçer ve yazılım çizicisiyle (Canvas 2D) sürer. Mil modelinin yazılım çizicisi olmadığı için o, bağlam geri gelmezse önceki gibi kumandalarla sürer. `scripts/guides-smoke.mjs` bunu `WEBGL_lose_context` ile sınar: kaybedip geri verme ve hiç geri vermeme, açıklamalı sahnede, düzeneğin Parçalar ve Montaj görünümünde ve mil modelinde.

Montaj sırasında tamamlanan adımların altındaki montaj cümleleri artık gizlenmez; küçük ve soluk kalır, sonraki adımlarınki gizlidir. Malzeme listesinin "Piyasadaki adı ya da ana malzeme" sütunu kısa bir ad yazar: isteğe bağlı yeni `bomName` alanı, yoksa piyasa adı ya da ilk malzeme ölçü, adet, parantez ve uzunsa ikinci seçenek olmadan ("18 mm kontrplak, 60 × 30 cm" yerine "Kontrplak"). Kart tam metni vermeye devam eder. Yeni sınama 295 satırın her birinin 30 karakteri aşmadığını ve ölçü içermediğini denetler.

Sayfa, komşu sayfanın ilk karesi boşta çizilmeden çevrilirse kıvrılmanın altındaki sayfa boş sahne gösteriyordu. Artık çevirme başlarken o kare canlı sahneden o anda istenir. Sahnenin kendisi henüz açılmadıysa ya da cihazda WebGL 2 yoksa kare yine boş kalır. `scripts/smoke.mjs` boşta çizimin hiç gelmediği bir telefonda bunu sınar.

Kullanılmayan dışa aktarımlar kaldırıldı ya da modül içine alındı (`hasExhibit`, `manualTabs`, `stageMs`, `legibleFontPx`, sayfa geometrisindeki `clamp`, kitaptaki `escape`, sahne dosyalarının düzeneklerle paylaştığı listelerde kimsenin almadığı adlar), kullanılmayan bir değişken ve sayfa kopyasındaki eski SVG istisnası silindi. Kullanılmayan dosya, stil seçicisi ya da `public` içinde kullanılmayan varlık bulunmadı; levhalar, PDF ve Markdown kitap için yerinde kaldı. `dist` 2 322 011 bayttan 2 326 259 bayta çıktı (betiklerin gzip toplamı 391,0 kB'tan 392,4 kB'a): ES2019'a indirme ve bağlam kaybı kodu, silinen dışa aktarımların kazandırdığından fazladır, çünkü onlar derlemede zaten ağaçtan atılıyordu.

### v1.10.0 · Saha kılavuzu tasarım sistemi

Bütün kitap onaylanan tasarım sistemine geçti. Ton "sağlam, sıcak, el kitabı"dır; örnek alınan dönem 1950-70 saha kılavuzlarıdır: numaralı bölümler, bölüm başlığının üstünde kalın bir çizgi, iki renkli baskı (mürekkep ve yeşil). Renkler, yazı tipleri, boşluk, köşe, çizgi ve süre `src/tokens.css` içindeki değişkenlerdedir (`--color-*`, `--font-*`, `--space-*`, `--radius-*`, `--rule*`, `--dur-*`). Karanlık tema cihazın tercihine (`prefers-color-scheme`) uyar, düğme yoktur; `color-scheme` ve `theme-color` iki temaya göre verilir. 3B sahne iki temada da aynı koyu sahne rengindedir, böylece modeller ve tabelaları iki temada da aynı okunur. Azaltılmış hareket tercihinde `--dur-*` sıfırlanır.

Gövde metni Source Serif 4, etiketler, düğmeler, sekmeler ve tablolar IBM Plex Sans Condensed ile dizilir. İkisi de SIL OFL 1.1 lisanslıdır ve `public/fonts` altında, Fontsource paketlerinden alınan değiştirilmemiş woff2 dosyaları olarak, latin ve latin-ext alt kümelerine bölünmüş (`unicode-range`) ve `font-display: swap` ile sunulur. Türkçe için iki alt küme de gerekir: ı latin dosyasında, ğ ş İ latin-ext dosyasındadır; gövdenin 400 ağırlığı iki dosyasıyla önden yüklenir. On iki dosya toplam 227 752 bayttır. Eski `source-serif.woff` (153 kB) ve lisansı başka hiçbir yerde kullanılmadığı için silindi; teknik PDF DejaVu ile dizilmeye devam eder. Lisans metinleri dosyaların yanındadır (`OFL-source-serif-4.txt`, `OFL-ibm-plex-sans-condensed.txt`), varlık listesi kökteki `CREDITS.md` dosyasındadır ve kitabın son sayfasının sonunda iki lisansa bağlanan tek bir atıf satırı vardır. Hizmet çalışanı on iki yazı tipi dosyasını da önbelleğe alır, kitap çevrimdışı da aynı yazıyla açılır.

Sayfa başında bölüm satırı ("Bölüm 4 · Çark ve Makine Yapımı") kalın çizgiyle başlığı ayırır, başlığın önünde bölüm numarası yazar (4.3: dördüncü bölümün üçüncü sayfası). Numara CSS ile çizilir, başlığın metni sayfa adı olarak kalır. Gövde satırı masaüstünde 34 em ile sınırlıdır. Her alanda tek birincil düğme vardır (dolgu yeşil: Dene, Oynat); diğerleri mürekkep çizgili boş düğmedir, seçili bir aç-kapa düğmesi ters baskıyla (mürekkep zemin) gösterilir. Kılavuz ve ders sekmeleri alt çizgili metin sekmeleridir. Durma koşulu ve parça kartındaki Güvenlik kutusu yalnız uyarı renginde düz bir çizgiyle çevrilidir; dolgu ve gölge yoktur. Uyarı rengi yalnız güvenlik, durma koşulu ve hata içindir; pirinç rengi yalnız ikincil işaretlerde (odak halkası, yapılmış görev, ölçüm işareti, sahne adı) kullanılır.

Kendin dene düzeneğinin sahnesi ve çubuğu koyu sahne renginde kalır; Parçalar, Malzeme listesi ve Montaj sırası panelleri artık sayfa kâğıdına basılır ve temayla değişir. Parça yolu (Kendin yap, Uyarla, Hazır al) renkle değil çerçeveyle ayrılır: yeşil, kesik çizgili mürekkep ve pirinç, ad her zaman yazar. Malzeme listesi üstte kalın çizgili, satır çizgili bir tablodur. Montaj sırasında şimdiki adım yeşil numara ve sol çizgiyle, tamamlanan adımlar mürekkeple, sonraki adımlar soluk renkle (saydamlık değil) yazılır. İçindekiler, kamp krokisi, ders oynatıcısı, büyütülmüş ders, mil modeli, sayfa kenarları ve kıvrılma gölgeleri aynı değişkenleri kullanır.

Kaçınılanlar: degrade zeminler (kapak, sayfa dokusu ve sahne düz renktir; yalnız sayfa çevirmenin gölgeleri, cilt kıvrımı ve kaydırma solması kaldı, bunlar kâğıt yanılsamasının parçasıdır), cam efekti, yumuşak gölgeler, her şeyi kart içine koymak, emoji ikon, bir alanda birden fazla birincil düğme, başlık üstü süs etiketi ve süs amaçlı numara.

Kontrast `scripts/smoke.mjs` içinde iki temada ve iki genişlikte (1440 ve 390 px) ölçülür: üst çubuktaki ve sayfadaki her görünür metin, Kendin dene'nin Parçalar (kart açık), Malzeme listesi ve Montaj sırası görünümlerinde WCAG AA'yı (4,5:1, büyük metinde 3:1) karşılar. En düşük ölçülen oran açık temada 5,75 (pirinç etiket), karanlık temada 6,49 (uyarı rengi) oldu. Aynı blok Türkçe örnek metnin (ğüşıöçİĞŞ) iki yazı tipinin latin ve latin-ext dosyalarıyla çizildiğini (yedek yazı tipiyle değil), karanlık temada sayfa ve kâğıt renginin karanlık değişkenlerden geldiğini ve 390 px'te iki temada da yatay kaydırma olmadığını sınar. Kıvrılma sınamasındaki "sonraki sayfanın sahnesi degrade zeminli" koşulu, sahne artık düz renkli olduğu için "sahnenin saydam olmayan bir zemini var" olarak değişti. `tests/assets.test.ts` her woff2 dosyasının `src/tokens.css` içinde tanımlı, hizmet çalışanında önbellekte ve lisanslı olduğunu denetler.

`dist` 2 326 259 bayttan 2 418 168 bayta çıktı (yazı tipleri 157 612 bayttan 236 608 bayta: on iki woff2 ve iki lisans metni). Betikler değişmedi. Depolama anahtarı (`medeniyet-progress-v1`), sayfa başına tek WebGL bağlamı ve sınama kancaları aynı kaldı.

### v2.0.0 · Denetim ve yayın sürümü

Bu sürüm yeni bölüm eklemez; v1.10.0 (commit `cbe1a60`) üzerinde kod, içerik, teknik kitap ve yayın denetimidir. Okura dönük özet `CHANGELOG.md` dosyasındadır. Depolama anahtarı (`medeniyet-progress-v1`), sayfa ve bölüm kimlikleri, sayfa başına tek WebGL bağlamı, tasarım değişkenleri (`src/tokens.css`) ve Kendin dene sahne sözleşmesi değişmedi.

Hizmet çalışanı (`public/sw.js`): yeni sekmede açılan teknik PDF ya da yazı tipi lisansı, çevrimdışı kopyada kitabın sayfasının yerine yazılıyordu; çevrimdışı açılış o dosyayı gösteriyor ve kitap açılmıyordu. Artık yalnız kitabın kendi adresi kitap sayfasını yeniler, diğer gezinmeler kendi adresleriyle saklanır. Kurulum, kitap sayfası ya da listelenen bir dosya inmezse başarısız olur; önceden yarım bir önbellek kurulup eski tam önbelleği siliyordu. Yeni sürüm hemen devralır, ama eski sürümün önbelleği başka açık sayfa kalmayınca silinir; o zamana kadar eski sayfanın istediği dosya önce yeni, sonra eski önbellekte aranır. Yeni `src/update.ts`: başka sürümden bir çalışan sayfayı devralırsa sayfa bir sonraki çevirmede ya da tembel yüklenen bir dosya inmeyince kendini yeniden yükler; ilerleme zaten kayıtlıdır.

İçerik güvenliği politikası: parça listesindeki, malzeme listesindeki, montaj adımlarındaki ve parça kartındaki renk kutucukları renklerini `style` niteliğinden alıyordu. Tauri paketlerinin politikası (`style-src 'self'`) bu niteliği düşürdüğü için paketlerde kutucuklar boştu. Renk artık `data-color` ile yazılır ve `paintSwatches` betikten verir. Web derlemesi aynı politikayı `src-tauri/tauri.conf.json` içinden okuyup meta etiketiyle taşır (Tauri CLI'nin `TAURI_ENV_PLATFORM` ile başlattığı paket derlemesi hariç), böylece tarayıcı sınamaları paketlerin gördüğünü görür. `tests/assets.test.ts` kaynakta `style` niteliği olmadığını denetler.

Erişilebilirlik: 3B sahne ve düzenek tuvalinin adı nasıl döndürüleceğini söyler (oklar, Home) ve `aria-describedby` ile o anki evreye, evre açıklamasına ve ölçüme (sahne) ya da göreve, ölçüm satırına ve incelenen kamp yerine (düzenek) bağlanır. Yazılım çizicisine geçen yedek tuval niteliği kopyalar.

Eski kayıtlar: `tests/state.test.ts` v1.7.0 ile v1.10.0 arasındaki kayıt biçimini (son sayfa, çözülen sayfalar, iki kamp krokisi, devir ve su stoku) okur, bütün sayfa anahtarlarının hâlâ var olduğunu ve bozuk alanların tek tek atıldığını denetler. Sayfa kimlikleri v1.6.0'dan beri aynıdır.

İçerik: "hâle" ve "hâlinde" yazımı birleştirildi (optikteki "hale", ışık halesi anlamında, olduğu gibi kaldı), bir benzetmedeki dil bilgisi ("karışmasın diye" yerine "karışmaması için") ve tüketim tezgâhının "Doğru oldu mu" cümlesi düzeltildi. Düzyazıda uzun tire yoktur; uzun tire yalnız sahne ekranlarında boş değer işaretidir.

Teknik kitap: `public/el-kitabi.pdf` v1.9.5'te kalmıştı. `scripts/book.py` artık kitabın yazı tiplerini kullanır: `public/fonts` içindeki woff2 dosyaları fontTools ile açılır, latin ve latin-ext alt kümeleri her ağırlık için tek yazı tipinde birleşir (Source Serif 4 400, 400 italik, 600, 700; IBM Plex Sans Condensed 400, 600). Dizgi saha kılavuzu düzenindedir: bölüm başında kalın çizgi ve "Bölüm N", sayfa başlığında bölüm numarası (4.3), durma koşulu ve güvenlik notları dolgusuz kırmızı çerçevede. Her sayfanın sonunda Kendin dene düzeneğinin malzeme listesi (parça, yol, adet, kısa ad), araçlar, montaj sırası, kontrol ve parçaların güvenlik satırları vardır; Markdown aynı bilgiyi tabloyla verir. PDF 46 sayfadan 87 sayfaya çıktı. Doğrulama: `pdffonts` beş gömülü alt küme yazı tipi gösterir, çıkarılan metinde ğ, ş, İ ve ı bulunur, sayfalar PNG'ye çizilip gözle bakıldı.

Sürüm 2.0.0: `package.json`, `package-lock.json`, `src-tauri/Cargo.toml` (önceden 0.1.0); `tauri.conf.json` sürümü `package.json` dosyasından okur.

`npm run check` 42 sınamayı çalıştırır. `scripts/smoke.mjs` 59 denetimden, `scripts/guides-smoke.mjs` bütünüyle geçer. Ayrıca elle yazılan üç tarayıcı denemesi yapıldı: paket politikasıyla açılan kitapta hiç ihlal olmadığı ve kutucukların renkli olduğu; hizmet çalışanında PDF ve lisans açıldıktan sonra kitabın çevrimdışı açıldığı, sahte bir yeni sürümün devraldığı, açık sayfanın sonraki çevirmede yeniden yüklendiği ve eski önbelleğin ardından silindiği; 160 sayfa çevirip her sayfada Kendin dene ve Parçalar açıldıktan sonra açık WebGL bağlamının 1, pencere dinleyicisinin 18 ve DOM düğüm sayısının sabit kaldığı; yığın ilk 40 çevirmede (bölüm verileri yüklenirken) 6 MB'tan 10 MB'a çıktı, sonraki 120 çevirmede 10 ile 12,3 MB arasında kaldı. `dist` 2 418 168 bayttan 2 605 099 bayta çıktı; artışın 113 661 baytı PDF, 70 424 baytı Markdown, kalanı betiklerdir.
