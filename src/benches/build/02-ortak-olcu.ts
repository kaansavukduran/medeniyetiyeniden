// "Nasıl yapılır" guides of the chapter 2 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'ortak-olcu/malzeme': {
    needs: ['düz kâğıt şeritler veya incelenebilir kuru dallar', 'bir düz kenar', 'kalem'],
    steps: [
      { text: 'Kâğıdı masaya sabitle ve arka kenarına düz bir dayanak (kâğıdı ve uçları yerinde tutan ray) koy.', parts: ['tezgah', 'kagit', 'dayanak'] },
      { text: 'Çıtanın iki ucunun her çizimde aynı yere gelmesi için iki uç işareti koy.', parts: ['pim'] },
      { text: 'Sınanacak çıtayı iki uca dayayıp kenarı boyunca ilk izi çiz.', parts: ['cita', 'iz-1'] },
      { text: 'Çıtayı ters çevir ve aynı iki uçtan ikinci izi çiz.', parts: ['iz-2'] },
      { text: 'İki iz arasındaki en geniş açıklığı ölç ve deftere yaz: açıklık büyüdükçe kenar daha eğridir.', parts: ['aralik', 'gosterge', 'defter'] },
    ],
    check: 'İki iz üst üste biniyorsa kenar düzdür ve başka biri aynı çıtayla aynı açıklığı ölçüyor.',
    stop: 'Kırık, zehirli veya tanınmayan malzemeyi gıda, yük taşıma ya da insan güvenliği için kullanma.',
  },
  'ortak-olcu/cetvel': {
    needs: ['düz şerit', 'kalem', 'kâğıt', 'varsa güvenilir bir cetvel'],
    steps: [
      { text: 'Güvenilir referans cetveli düz bir yüzeye koy ve sıfır çizgisinin hangi kenardan başladığını belirt.', parts: ['tezgah', 'ana'] },
      { text: 'Yeni şeridi (kopya cetvel) referansın yanına, sıfır çizgileri aynı hizada olacak biçimde koy.', parts: ['kopya'] },
      { text: 'Referansın sıfır ve 50 mm çizgilerinden geçen iki hiza çizgisi çek.', parts: ['hiza'] },
      { text: 'Kopya şeride aynı yerlere işaret koy.', parts: ['isaret'] },
      { text: 'Kopyayı tutup referans boyunca kaydır ve çizgilerin çakışıp çakışmadığına bak.', parts: ['tutamak'] },
    ],
    check: 'Kopya sıfırdan hizalanınca çizgiler çakışıyor, iki kişi aynı sonucu birimiyle okuyor.',
    stop: 'Yerel birimi doğrulanmış SI ölçümü gibi etiketleme.',
  },
  'ortak-olcu/gonye': {
    needs: ['kâğıt şerit veya ip', 'işaretleyici', 'çalışma cetveli'],
    steps: [
      { text: 'Çalışma yüzeyine eşit aralıklı bir ızgara çiz: her kare aynı birimdir.', parts: ['tezgah', 'izgara'] },
      { text: 'Ölçülecek dikdörtgenin içini birim karelerle doldur.', parts: ['karolar'] },
      { text: 'Gönyenin (dik açı veren L biçimli ölçü) uzunluk kolunu dikdörtgenin uzun kenarına koy.', parts: ['uzunluk'] },
      { text: 'Genişlik kolunun dik durduğunu 3, 4 ve 5 birimlik üçgenle sına, sonra uzunluk ile genişliği çarpıp alanı kare birimle yaz.', parts: ['genislik'] },
    ],
    check: 'Çizilen köşe referansa uyuyor ve başka bir ölçen aynı alanı buluyor.',
    stop: 'Geometri deneyi taşıyıcı yapı güvenliğini doğrulamaz.',
  },
  'ortak-olcu/mastarla-kopyala': {
    needs: ['karton', 'cetvel', 'kalem', 'kullanıcıya uygun kesme aracı', 'bir örnek yuva'],
    steps: [
      { text: 'Yuvanın (iki duvar arasındaki boşluk) iç genişliğini aynı cetvelle iki noktadan ölç ve yuvayı tezgâha sabitle.', parts: ['tezgah', 'mastar'] },
      { text: 'Yuvanın sonuna parçaların dayanacağı sabit bir blok koy.', parts: ['dayama'] },
      { text: 'İlk karton parçayı çizime göre hazırla ve zorlamadan yuvaya dene.', parts: ['parca-1'] },
      { text: 'Çizimi başka birine ver ve onun yaptığı ikinci parçayı aynı yuvada dene.', parts: ['parca-2'] },
    ],
    check: 'İki parça da aynı yuvaya zorlamadan giriyor ve hedeflenen sıkılıkta duruyor.',
    stop: 'Karton uyum testi gerçek makinede yük taşıma ve güvenliğin kanıtı değildir.',
  },
} satisfies Record<string, BuildGuide>
