// "Nasıl yapılır" guides of the chapter 3 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'gida-depo/toprak': {
    needs: ['iki küçük güvenilir yetiştirme yatağı', 'bilinen tohum', 'su', 'etiket'],
    steps: [
      { text: 'Önceki kullanımını bildiğin güvenli toprakta iki küçük yatak işaretle, ikisine aynı partiden eşit sayıda tohum ek ve tarihi yaz.', parts: ['tahta', 'parsel-a', 'parsel-b'] },
      { text: 'Yalnız bir koşulu değiştir: B yatağının üstüne uygun bir örtü ger, A yatağını örtüsüz bırak.', parts: ['ortu'] },
      { text: 'Verdiğin suyu her yatak için ayrı yaz ve aynı anda ikinci bir koşulu değiştirme.', parts: ['kova'] },
      { text: 'Aynı günlerde iki yatağın nemini ve filiz sayısını kaydet.', parts: ['nem'] },
    ],
    check: 'İkinci kişi neyin değiştiğini ve neyin sabit kaldığını kayıttan okuyor.',
    stop: 'Kirlenme kuşkusunda toprağı yetkin değerlendirme olmadan gıda üretiminde kullanma.',
  },
  'gida-depo/cikis-orani': {
    needs: ['etiketli yatak', 'aynı sayım günü', 'saha defteri'],
    steps: [
      { text: 'Tepsiyi düz bir yere koy ve ekim gözlerini (her tohum için bir çukur) say.', parts: ['tahta', 'tepsi', 'gozler'] },
      { text: 'Her göze bir tohum ek ve toplam tohum sayısını ekim gününde yaz.', parts: ['tohumlar'] },
      { text: 'Seçtiğin gözlem gününde çıkan fideleri aynı yöntemle say.', parts: ['fideler'] },
      { text: 'Fide sayısı tohum sayısından büyükse sayımı yinele, sonra fideyi tohuma bölüp 100 ile çarp.', parts: ['fazla'] },
    ],
    check: 'İkinci kişi aynı sayılarla aynı yüzdeyi buluyor.',
    stop: 'Küf ve tanımlanamayan bitkileri yemeyi deneme.',
  },
  'gida-depo/parti': {
    needs: ['gıda kullanımına uygun kap', 'etiket', 'tartı', 'izlenen güvenli saklama rehberi'],
    steps: [
      { text: 'Tohumluk için bir raf, tüketilecek ürün için ayrı bir tezgâh ayır.', parts: ['tahta', 'raf', 'tezgah'] },
      { text: 'Her partiyi ayrı kaba koy ve kaba kaynağı, türü, tarihi ve kullanım amacını yaz.', parts: ['sol-kap', 'sag-kap'] },
      { text: 'Kapları kapat ve kontrol tarihini yaz, küf ya da ıslanma görürsen o partiyi ayır.', parts: ['kapaklar'] },
    ],
    check: 'Depo sorumlusu gıda ve tohumluğu etiketten ayırıyor ve sonraki kontrolü buluyor.',
    stop: 'Küflenmiş partiyi öğüterek veya pişirerek güvenli sayma. Çiğ un ve hamur tüketme.',
  },
  'gida-depo/stok-ve-tohum': {
    needs: ['hasat ölçümü', 'tüketim kaydı', 'ayrı tohum kabı'],
    steps: [
      { text: 'Hasadın toplamını birimiyle yaz, önce gelecek ekim için tohumluğu tartıp ayrı kaba koy.', parts: ['tahta', 'tohumluk'] },
      { text: 'Bozulan ya da kaybolan miktarı ayrı tart.', parts: ['kayip'] },
      { text: 'Kalan güvenli ürünü tüketim için tart.', parts: ['tuketim'] },
      { text: 'Tüketime kalanı, bir sonraki hasada kadar gereken en az miktarla karşılaştır.', parts: ['esik'] },
    ],
    check: 'İkinci görevli gıda stokuyla tohumluğu karıştırmadan bir sonraki kontrolü yapıyor.',
    stop: 'Güvenli kullanım durumu bilinmeyen ürünü tüketime ayırma.',
  },
} satisfies Record<string, BuildGuide>
