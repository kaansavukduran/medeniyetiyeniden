// "Nasıl yapılır" guides of the chapter 9 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'ileri-uretim/malzeme-den-desene': {
    needs: ['beş kâğıt kart', 'temiz bir çalışma masası', 'üretim koşulu listesi', 'bir pul', 'kalem'],
    steps: [
      { text: 'Temiz bir masaya soldan sağa bir çizgi çek, kartlar bu sırayla dizilecek.', parts: ['masa', 'ray'] },
      { text: 'İlk kartlara hammadde, arıtılmış malzeme ve tek kristal yaz, dikkat noktası olarak saflık ekle.', parts: ['malzeme'] },
      { text: 'Sonra plaka kartını koy: kristalden kesilen ince disk, dikkat noktası yüzey kalitesi ve kalınlık.', parts: ['testere'] },
      { text: 'Desen kartını koy: plakaya ışıkla aktarılan devre çizimi, dikkat noktası hiza ve temizlik.', parts: ['pozlama'] },
      { text: 'En sona ölçüm kartını koy ve her kartın çıktısının nasıl ölçüleceğini yaz.', parts: ['olcum'] },
      { text: 'Bir pulu plaka sayıp kartlar boyunca yürüt, ölçüm hizmeti kesilirse hangi kartların güvenle sürmeyeceğini işaretle.', parts: ['tasiyici', 'lambalar'] },
    ],
    check: 'İkinci kişi malzeme ve ölçüm akışını aynı sırayla okuyabiliyor.',
    stop: 'Kâğıt şema gerçek kimyasal veya ısıl üretim talimatı değildir.',
  },
  'ileri-uretim/katmanlar': {
    needs: ['çizilmiş kâğıt alt katman', 'saydam üst katman (aydınger ya da asetat)', 'kalem', 'bant'],
    steps: [
      { text: 'Düz bir masaya alt kâğıdı bantla sabitle, üstüne dört bağlantı noktası ve iki köşeye artı biçimli birer hiza işareti çiz.', parts: ['masa', 'tabla', 'alt'] },
      { text: 'Saydam üst katmana karşı gelen yolları ve aynı iki işareti çiz.', parts: ['ust'] },
      { text: 'Üst katmanı iki işaret üst üste gelecek biçimde koy ve bir köşesinden bantla tuttur.', parts: ['pim'] },
      { text: 'Dört bağlantıyı tek tek kontrol et, bir katmanı kaydırıp kopan bağlantıyı işaretle, sonra hizayı geri getir.', parts: ['ekran'] },
    ],
    check: 'Her bağlantı yalnız kendi noktasına oturuyor ve başka biri iki işaretle hizayı yeniden kurabiliyor.',
    stop: 'Şema çip üretim toleranslarını temsil etmez.',
  },
  'ileri-uretim/model-dogrulama': {
    needs: ['iki tarihe ait örnek stok kaydı', 'bir eksik not', 'varsayımsal bir model özeti', 'kalem'],
    steps: [
      { text: 'Örnek kayıtları bir klasöre tarih sırasıyla koy.', parts: ['masa', 'dolap'] },
      { text: 'Model özetini yanına koy ve içindeki doğrulanabilir iddiayı seç: miktarı, birimi ve zamanı ayrı yaz.', parts: ['ozet'] },
      { text: 'Her kaydın tarihini ve neyi kapsadığını kontrol et, en güncel ölçümü bul.', parts: ['eski', 'guncel'] },
      { text: 'Modelin tahminini ölçümlerden ayır: tahmin bir sayıyı doğrulamaz.', parts: ['tahmin'] },
      { text: 'Özetteki sayıyı onu doğrulayan kayda bağla, kayıt yoksa belirsiz diye işaretle ve bir kişiye asıl kaydı kontrol ettir.', parts: ['bag'] },
    ],
    check: 'Özetin her sayısı tarihli bir kayda bağlı ya da açıkça belirsiz diye işaretli.',
    stop: 'Sağlık ve altyapı kararlarını yalnız model metnine dayandırma.',
  },
  'ileri-uretim/devir': {
    needs: ['kâğıt bağımlılık tablosu', 'bakım ve yedek kayıtları', 'bir eğitim senaryosu', 'kalem'],
    steps: [
      { text: 'Hizmetin neye bağlı olduğunu bir tabloya yaz: enerji, malzeme, ölçüm, personel ve bilgi.', parts: ['masa', 'makine'] },
      { text: 'Her bağlantı için bir kontrol, bir sorumlu ve bir yedek belirle, bakım ve yedek kayıtlarını hazırla.', parts: ['kayit', 'yedek'] },
      { text: 'Devir provasını sırayla kur: önce kaydı oku, sonra yedeği geri yükle, en son güvenli başlangıç sırasını uygula.', parts: ['yol', 'sira'] },
      { text: 'Zararsız bir kesinti senaryosunda yeni ekip provayı eski sorumlu olmadan tek başına tekrar etsin.', parts: ['sorumlu'] },
    ],
    check: 'İkinci ekip yöntemi kayıttan bulup provayı tekrar ediyor ve kesintide güvenli yolu gösterebiliyor.',
    stop: 'Gerçek kritik hizmeti tatbikat adına habersiz kapatma.',
  },
} satisfies Record<string, BuildGuide>
