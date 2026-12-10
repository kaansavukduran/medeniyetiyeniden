// "Nasıl yapılır" guides of the chapter 7 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'bilim-optik/deney': {
    needs: ['iki eşit kap', 'oda sıcaklığına yakın su', 'zamanlayıcı', 'güvenli termometre', 'çıkarılabilir bir sargı', 'kâğıt ve kalem'],
    steps: [
      { text: 'İki eşit kabı aynı masaya yan yana koy ve ikisine aynı miktarda, oda sıcaklığına yakın su doldur.', parts: ['masa', 'kap'] },
      { text: 'Bir kayıt sayfası aç, başlangıç sıcaklığını, su miktarını ve ölçüm zamanlarını önceden yaz.', parts: ['ekran'] },
      { text: 'Sınayacağın tek değişkeni seç: yalıtımı sınıyorsan yalnız bir kaba çıkarılabilir bir sargı (ısı geçişini yavaşlatan katman) sar.', parts: ['yalitim'] },
      { text: 'Her kaba bir termometre koy ve iki kabın da başlangıç sıcaklığını yaz.', parts: ['termometre'] },
      { text: 'Zamanlayıcıyla iki kabı aynı aralıkla ölç, gördüğünü ve açıklamanı ayrı satırlara yaz.', parts: ['saat'] },
    ],
    check: 'İkinci kişi kayıttan tek değişkeni söyleyebiliyor ve aynı ölçümü tekrarlayabiliyor.',
    stop: 'Kaynar veya tehlikeli madde kullanma. Ölçüm aracının güvenli aralığına uy.',
  },
  'bilim-optik/odak': {
    needs: ['hazır dışbükey eğitim merceği', 'sabit bir tutucu', 'beyaz kâğıt', 'cetvel', 'oda içinde aydınlatılmış bir hedef'],
    steps: [
      { text: 'Düz bir masaya cetveli yatır: hedef, mercek ve kâğıt bu düz çizginin üstünde duracak.', parts: ['masa', 'ray'] },
      { text: 'Dışbükey merceği (ortası kalın, büyüteç gibi cam) bir tutucuyla cetvelin üstünde sabitle.', parts: ['mercek'] },
      { text: 'Oda içinde aydınlatılmış bir hedefi merceğin bir yanına, aynı çizgiye koy.', parts: ['nesne'] },
      { text: 'Merceğin öbür yanında beyaz kâğıdı ileri geri kaydır ve kenarların en net olduğu yerde bırak.', parts: ['ekran'] },
      { text: 'Net yerde ışınlar kâğıtta tek noktada buluşur: mercek ile kâğıt arasını cetvelden oku ve ölçümü iki kez tekrarla.', parts: ['isinlar'] },
    ],
    check: 'Kâğıtta tekrar bulunabilen net, ters bir görüntü var ve mesafe birimiyle yazılmış.',
    stop: 'Güneş’e mercek, teleskop veya deney düzeneğiyle bakma. Işığı eline veya yanıcı yüzeye odaklama.',
  },
  'bilim-optik/mercek-uretimi': {
    needs: ['iki hazır eğitim merceği', 'çizgili bir kâğıt hedef', 'beyaz ekran', 'cetvel', 'kayıt defteri'],
    steps: [
      { text: 'Masaya cetveli yatır: hedef, mercek ve ekran aynı çizgide duracak.', parts: ['masa', 'ray'] },
      { text: 'Eşit aralıklı siyah çizgileri olan kâğıt hedefi bir uca dik koy.', parts: ['hedef'] },
      { text: 'Hazır merceği ortaya koy, önce ışığa tutup yüzeyine bak ve çizik varsa yaz.', parts: ['mercek'] },
      { text: 'Beyaz ekranı öbür uca koy ve görüntü en net olana kadar kaydır.', parts: ['ekran'] },
      { text: 'Görüntünün ortasına ve kenarına ayrı bak: bir yanda dağınık bir parlaklık varsa ışık çizikten dağılıyordur.', parts: ['isik'] },
      { text: 'Bulanıklığın odaktan mı yüzeyden mi geldiğini deftere yaz ve aynı ölçümü ikinci mercekle tekrarla.', parts: ['defter'] },
    ],
    check: 'İki mercekte ortadaki ve kenardaki netlik ayrı yazılı, karşılaştırma yeniden yapılabiliyor.',
    stop: 'Evde cam taşlama yapma. Profesyonel işlem toz kontrolü, eğitim ve koruyucu donanım ister.',
  },
  'bilim-optik/soguk-zincir': {
    needs: ['yetkili ürün rehberi', 'saat', 'termometre', 'sıcaklık kayıt sayfası', 'kalem'],
    steps: [
      { text: 'Ürünün gereken saklama koşulunu yetkili ürün rehberinden bul ve kayıt sayfasının başına yaz.', parts: ['masa', 'dolap'] },
      { text: 'Dolaptaki ürünleri türüne göre ayır: gıda, sağlık malzemesi ve ölçüm ekipmanı ayrı işaretlensin.', parts: ['raf'] },
      { text: 'Kayıt sayfasına saat ve sıcaklık sütunları aç, ilk ölçümü yaz.', parts: ['termometre'] },
      { text: 'Termometrenin dolapta hangi noktayı ölçeceğini, ne sıklıkla okunacağını ve kaydı kimin izleyeceğini yaz.', parts: ['sensor'] },
      { text: 'Her ölçümde son eksi ilk farkını hesapla, koşul dışına çıkılırsa ürünü ayır ve yetkili değerlendirme iste.', parts: ['sifir', 'degisim'] },
    ],
    check: 'Kayıt, koşulun ne zaman değiştiğini ve hangi ürünün değerlendirilmesi gerektiğini gösteriyor.',
    stop: 'Tıbbi ve gıda ürünleri için ürüne özel geçerli saklama talimatlarını kullan.',
  },
} satisfies Record<string, BuildGuide>
