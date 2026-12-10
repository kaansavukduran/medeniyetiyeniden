// "Nasıl yapılır" guides of the chapter 1 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'ilk-72-saat/gozlem': {
    needs: ['defter ve kalem', 'yoksa kuru bir yüzey ve çizilebilir bir parça', 'ortak bir yer işareti'],
    steps: [
      { text: 'Kıyıya girmeden güvenli bir görüş noktası seç, dereyi ve kıyıyı oradan izle.', parts: ['kiyi', 'dere'] },
      { text: 'Yeri bir başkasının da bulabileceği iki sabit işaret seç, örneğin iki ayrı dal.', parts: ['dal-a', 'dal-b'] },
      { text: 'Her dalda gördüğün izi (çamur ve kuru ot bandı) yorum katmadan yaz.', parts: ['iz-a', 'iz-b'] },
      { text: 'İki iz aynı yükseklikteyse aralarına bir çizgi düşün: bu çizgi suyun ulaştığı yer olabilir, ama bu bir yorumdur.', parts: ['hat'] },
      { text: 'Deftere tarih ve yeri, sonra gözlemi bir cümleye, yorumu ikinci cümleye yaz.', parts: ['defter'] },
    ],
    check: 'Başka biri kayıttan aynı yeri buluyor ve hangi cümlenin gözlem olduğunu söylüyor.',
    stop: 'Taşkın suyuna girme. Kıyıya yaklaşmak tehlikeliyse güvenli görüş noktasından kaydet.',
  },
  'ilk-72-saat/su': {
    needs: ['güvenilir su', 'temiz kapaklı gıda kabı', 'yazılı etiket', 'arıtma gerekiyorsa uygun yöntem ve güvenli bir ısı kaynağı'],
    steps: [
      { text: 'Kaynağı ve iki kabı ayrı yerlere koy: biri içme suyu, öbürü işlem bekleyen su için.', parts: ['tahta', 'dere', 'icme', 'ayri'] },
      { text: 'İçme suyu kabını temiz kapağıyla kapat, içine el ya da ortak bardak sokma.', parts: ['kapak'] },
      { text: 'Kaynaktan gelen suyun hangi kaba gittiğini göster ve her kaba kaynağı ile saati yaz.', parts: ['hortum'] },
      { text: 'Derede yakıt izi (suyun üstünde parlayan yağlı leke) görürsen o suyu kullanma işaretiyle ayır.', parts: ['yakit', 'kullanma'] },
    ],
    check: 'Her kabın kaynağı ve kararı söylenebiliyor, içme suyu işlem bekleyen suyla karışmıyor.',
    stop: 'Yakıt, toksik kimyasal veya radyoaktif kirlenme şüphesinde alternatif su kullan. Kaynatma bu kirleticileri gidermez.',
  },
  'ilk-72-saat/barinak': {
    needs: ['basit bir kroki', 'kuru katman', 'örtü', 'varsa uygun bir mat'],
    steps: [
      { text: 'Krokiye araziyi ve dereyi çiz, taşkın izlerini güvenli bir yerden işaretle.', parts: ['kiyi', 'dere'] },
      { text: 'Aday yerleri harflerle işaretle ve dereyi geçmeden ayrılan çıkış patikasını çiz.', parts: ['yerler', 'patika'] },
      { text: 'Barınağı taşkın hattının dışında, düşebilecek dallardan uzak bir yere koy, çıkışı patikanın başına işaretle.', parts: ['barinak', 'cikis'] },
      { text: 'Kapalı içme suyunu ve atık noktasını ayrı yerlere koy, akış atığı suya taşımasın.', parts: ['su-kabi', 'atik'] },
      { text: 'Krokide bir sağanak dene, suyun gideceği yeri ve kararını nöbet notuna yaz.', parts: ['yagmur', 'not'] },
    ],
    check: 'Bir ekip arkadaşı krokiden kampı ve çıkışı buluyor, yağmurda suyun nereye gideceğini söylüyor.',
    stop: 'Sel suyu veya düşme tehlikesi olan bölgeye girme. Zemin ya da yapı güvenliğinden emin değilsen güvenli alternatifi kullan.',
  },
  'ilk-72-saat/ates': {
    needs: ['izinli ateş yeri', 'söndürme suyu', 'kuru çıra', 'ince ve daha kalın temiz yakacak', 'güvenilir tutuşturucu'],
    steps: [
      { text: 'Yasağı, rüzgârı ve çevredeki yanıcı malzemeyi kontrol et, izinli ateş yerini ve kişinin oturacağı kuru yalıtımı (soğuk zeminle arasına serilen kuru katman) hazırla.', parts: ['tahta', 'ocak', 'minder'] },
      { text: 'Rüzgâr siperini (rüzgârı kesen perde) kişinin rüzgâr tarafına koy ve söndürme suyunu yanına al.', parts: ['siper', 'kisi'] },
      { text: 'Koşullar uygunsa küçük alevi gözetim altında tut, ince yakacak tutuşunca kalın parçaya geç.', parts: ['alev'] },
      { text: 'Rüzgârın kıvılcımları taşıyabileceği kuru otu ocaktan uzak tut.', parts: ['ruzgar', 'kivilcim', 'ot'] },
      { text: 'Isı kaybını izle, bitirince suyla söndür, külü karıştırıp yeniden ıslat.', parts: ['kayip', 'olcer'] },
    ],
    check: 'Ateş bütün kullanım boyunca gözetimli kalıyor, ayrılmadan önce köz ve kül tamamen soğuyor.',
    stop: 'Ateş yasağı, kuvvetli rüzgâr, uygun yer ya da söndürme suyu eksikliği varsa yakma.',
  },
  'ilk-72-saat/surtnme': {
    needs: ['kuru ateş tahtası ve mil', 'sabit yay ipi ve üst baskı parçası', 'kuru çıra yuvası', 'izinli ateş yeri ve söndürme suyu', 'yetişkin gözetimi'],
    steps: [
      { text: 'Yetişkin gözetiminde, izinli açık alanda söndürme suyunu hazırla ve üç örneği yan yana koy.', parts: ['tahta', 'tepsi-a', 'tepsi-b', 'tepsi-c'] },
      { text: 'A örneğinde yalnız kararmış odun tozu ve soluk duman var: bu henüz köz değildir.', parts: ['duman'] },
      { text: 'B örneğinde alev dili yükseliyor: köz bu aşamadan önce görülür.', parts: ['alev'] },
      { text: 'C örneğinde sürtünme durduktan sonra kendi kendine kızaran küçük bölge közdür.', parts: ['koz'] },
      { text: 'İncelediğin örneği halkayla seç, rengini ve kaç saniye kızardığını yaz.', parts: ['halka'] },
    ],
    check: 'Köz sürtünme durduktan sonra kısa süre kendi kendine kızarıyor, sonunda alan tamamen soğuyor.',
    stop: 'Yerel yasak, rüzgâr, yanıcı çevre, uygun gözetim veya söndürme suyu eksikliğinde ateş yakma. Kapalı alanda deneme.',
  },
  'ilk-72-saat/stok': {
    needs: ['defter', 'aynı hacim birimi', 'güvenli stok durumunu gösteren etiket'],
    steps: [
      { text: 'Üç kabı soldan sağa diz: giriş, stok ve kullanım, hepsine aynı birimi (litre) yaz.', parts: ['tahta', 'giris', 'stok', 'kullanim'] },
      { text: 'Eklenen suyun yolunu giriş borusuyla, kullanılan suyun yolunu çıkış borusuyla göster.', parts: ['giris-boru', 'cikis-boru'] },
      { text: 'Başlangıç artı giriş eksi çıkışı hesapla ve stok kabında ölçtüğün miktarı yanına yaz.', parts: ['olcu'] },
    ],
    check: 'İkinci görevli kayıttan beklenen miktarı hesaplıyor ve ayrı sayımla karşılaştırıyor.',
    stop: 'İçilebilirliği belirsiz kapları güvenli stok sayımına katma.',
  },
  'ilk-72-saat/ilk-gece': {
    needs: ['kamp krokisi', 'temiz su kaydı', 'görev tahtası'],
    steps: [
      { text: 'Kamp krokisini aç, araziyi ve yükselebilecek dereyi gör.', parts: ['kiyi', 'dere'] },
      { text: 'Yer işaretlerini ve çıkış patikasını doğrula: patika dereyi geçmemeli.', parts: ['yerler', 'patika'] },
      { text: 'Yağmur gelirken barınağı ve çıkışı yükselen sudan uzak bir yere al.', parts: ['barinak', 'cikis'] },
      { text: 'Temiz suyu ve atık noktasını yeni krokide birbirinden ayrı tut.', parts: ['su-kabi', 'atik'] },
      { text: 'Yeni gözlemi ve kararın nedenini nöbet notuna yaz, kaydı bir başkasına ver.', parts: ['yagmur', 'not'] },
    ],
    check: 'İkinci kişi yeni planla kamp yerini, güvenli suyu ve kontrol saatini buluyor.',
    stop: 'Yükselen suya, kuvvetli rüzgârda ateşe veya güvenliği belirsiz bir barınağa dönme.',
  },
} satisfies Record<string, BuildGuide>
