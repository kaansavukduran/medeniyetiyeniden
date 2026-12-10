# Döndürülebilir 3B şekiller

Her şekil tek bir gerçek nesnedir: döner bir tablanın üstünde duran, okurun sürükleyerek ya da ok
tuşlarıyla çevirdiği bir düzenek. Görevin kontrolleri (kaydırıcılar, düğmeler, seçimler) nesnenin
hareketli parçalarını sürer. Şekiller derleme anında üretilir, sayfada yalnızca hazır veri bağlanır.

Motor ve kit: `vendor/anatomy/` (Anatomy becerisi, MIT). Kaynak ve kopyalama tarihi oradaki README'de.

## Dosyalar

```
figures/<bölümId>/<sayfaId>.mjs        şeklin kendisi (derleme anında, Node)
figures/<bölümId>/<sayfaId>.drive.ts   tezgâh değerleri -> grup değerleri (DOM'suz; Node ve sayfa ortak)
figures/lib/figure.mjs                 ortak iskelet: kaide, döner tabla, kök `turn` grubu, denetimler
figures/lib/camp.mjs, camp-drive.ts    iki kamp maketinin ortak kurucusu ve sürücüsü
scripts/figures.mjs                    üretici (`npm run figures`)
public/figures/<bölüm>--<sayfa>.json   üretilen şekil verisi (içerik özeti ile sürümlenir)
public/figures/manifest.json           servis çalışanının çevrimdışı önbelleğe aldığı liste
src/figures-index.ts                   hangi sayfanın şekli var (üretilir, elle düzenlenmez)
src/figure-kit.css                     kitin gölge ve malzeme kuralları, açık tema, Chrome 83 yedekleriyle (üretilir)
src/figure3d.ts, src/figure3d.css      sayfadaki çalışma zamanı ve kart
```

`_` ile başlayan dosyalar ve `lib/` keşfedilmez.

## Sözleşme

Şekil modülü (`<sayfaId>.mjs`) `figures/lib/figure.mjs` içindeki `figure(spec)` ile bir nesne dışa aktarır:

```js
export default figure({ id, bench, title, label, radius, tall, azimuth?, elevation?, drive, drivePath, parts(ctx) })
// -> { id, chapter, page, bench, title, label, hint, drive: './<sayfaId>.drive.ts', build(options) }
// build({ verify?, audit?, quick?, only? }) -> { stage, data, css, report, verify, audit, ... }
```

- `id` `bölümId/sayfaId` olmalı, `bench` sayfanın `lab` adıyla aynı olmalı (testler denetler).
- `parts(ctx)` her parçayı kök `turn` grubuna ya da onun altındaki birkaç mekanizma grubuna kurar.
  `ctx`: `T, root, layer, top, box, poly, plate, post, rod, lines, frameOf, VERT, UP, k, G, A`.
- Kaide ve tabla iskelette hazırdır; parça listesi (taban, yapı, mekanizma, kontroller, konu) modülün
  başındaki yorumda, geometriden önce yazılır. Hedef 40 ile 80 parça, ağırlık 50 civarı.

Sürücü modülü (`<sayfaId>.drive.ts`) saf TypeScript'tir:

```ts
export const states: number[][]                          // denetimin örneklediği tezgâh durumları
export function follow(bench: number[]): Record<string, number | { t: number[] } | null>
export function readout?(bench: number[]): string          // kartın sağ altındaki canlı satır
export const targets?: Record<string, [number, number, number]>  // tıklanabilir noktalar (dal, kamp düzlüğü)
export function motion?(from, to, t): Record<string, ...>    // özel ara hareket (kamp parçalarının sıçraması)
export const duration?: number                              // bir değişikliğin süresi, saniye (varsayılan 0.7)
export function attributes?(bench: number[]): Record<string, string>  // sahneye data-* (yağmur)
```

`follow` her kontrol aralığında sonlu sayılar döndürmelidir; `tests/figures.test.ts` en küçük, orta ve
en büyük değerlerde dener. `labs.ts` ve `camp.ts` doğruluk kaynağıdır: sürücü yalnızca gösterir.

## Yeni şekil eklemek

1. `figures/<bölümId>/<sayfaId>.mjs` ve `.drive.ts` yaz (en yakın örnek: `ilk-72-saat/su`).
2. `npm run figures` çalıştır. Sayfa artık `src/figures-index.ts` içinde, 2B plaka ve model kendiliğinden kalkar.
3. Denetimleri çalıştır, sorun kalmayana kadar geometriyi düzelt (anahtarları bükme):

```
node --experimental-strip-types scripts/figures.mjs --only=<bölüm>/<sayfa> --audit --quick
node --experimental-strip-types scripts/figures.mjs --only=<bölüm>/<sayfa> --audit --quick --lines=continuity
node --experimental-strip-types scripts/figures.mjs --only=<bölüm>/<sayfa> --audit > full.txt 2>&1 &   # tam tur, parça başına 30-40 s
node --experimental-strip-types scripts/figures.mjs --only=<bölüm>/<sayfa> --pages   # figures/.out/ altına bağımsız sayfa
node vendor/anatomy/scripts/turn-check.mjs figures/.out/<bölüm>--<sayfa>.html --perf
```

4. `npm run check` ve `npm run build`.

## Öğrenilen sınırlar

- Döner tablada uzun dik bir yüz tek adımda belirir (`continuity` doğum alanı). Dik yüzlerin uzunluk ×
  yüksekliği yaklaşık 150 birim² altında kalsın; büyük bir kıyıyı birkaç bloğa böl, düzlükleri sekizgen yap.
- Menteşe ve yatay eksenli dönüş yerine kayan gruplar kullan: menteşeli yüzlerin ton bandı geçişi
  yarılama sınamasını geçemiyor, motorun menteşe erişim tahmini de yatay eksende kısa kalıyor.
- Eğik büyük levhalar bakış doğrultusuna yakın kalınca sıra değiştirir; kayıt tahtası yatay bir
  masa olarak kuruldu.
- Uzak iki parçanın sıra hatası (`depth`) motora aittir; parçaları yeniden yerleştirerek kaçın.
- `water.*` adlı parçalar su rengini alır; kamp maketinde `.low` ile biten düzlükler yağmurda su rengine döner.

## TODO(3d-cleanup): bütün sayfalar dönüştüğünde silinecekler

- `src/book.ts`: sahne bandı (`plate-banner`) ve `plate-canvas` dalı.
- `src/plate.ts` ile `loadPlate`, `preloadPlates`, `connectPlate` kullanımları (`src/main.ts`, `src/turning.ts`).
- `src/workbench.ts`: `canvas.model`, `paint`, `celebrate` ve 2B model çizimleri; `labMarkup` içindeki figürsüz dal.
- `src/camp-board.ts`: `paintMap`, `paintPiece`, `trackDrag`, `points`, kanvaslı `campMarkup` dalı.
- `public/art/atlas/*.webp` sahne plakaları ve servis çalışanındaki plaka listesi.
- `src/style.css`: `.plate-*`, `.camp-map`, `.bench-figure canvas` kuralları.
