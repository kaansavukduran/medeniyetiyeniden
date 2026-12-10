// "Nasıl yapılır" guides of the chapter 5 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'atolye-su-gucu/delme-kilavuzu': {
    needs: ['iki karton numune', 'çalışma cetveli', 'kalem', 'hafif kılavuz parça', 'güvenli delgeç'],
    steps: [
      { text: 'İki karton parçayı tezgâha koy ve her birinde ölçünün alınacağı iki kenarı çiz.', parts: ['tezgah', 'parca-1', 'parca-2'] },
      { text: 'Şablonu (deliğin yerini her parçada aynı tutan kılavuz) hazırla ve dayamasını (kenara yaslanan uç) parça kenarına tam yasla.', parts: ['sablon', 'dayama'] },
      { text: 'İlk deliğin yerini iki kenardan ölçerek işaretle.', parts: ['olcu', 'isaret'] },
      { text: 'Burcun (delgeci yönlendiren halka) içinden delgeçle yalnız eğitim kartonunu işle.', parts: ['burc'] },
      { text: 'Şablon kenara tam dayanmazsa arada boşluk kalır ve delik kayar, önce bu boşluğu kapat.', parts: ['bosluk'] },
    ],
    check: 'İki karton kılavuza aynı yönde oturuyor ve delikler zorlamadan hizalanıyor.',
    stop: 'Motorlu delme veya metal işleme için eğitim, doğru sıkma ve koruma gerekir.',
  },
  'atolye-su-gucu/tezgah': {
    needs: ['kâğıt kesit', 'iki karton destek', 'hafif küt uçlu çubuk', 'ortak cetvel', 'kuru eğitim modeli'],
    steps: [
      { text: 'Kesite tezgâhı ve takımın üstünde ilerleyeceği kızağı (iki düz yatak) çiz.', parts: ['tezgah', 'kizak'] },
      { text: 'Fener mili kutusunu (iş parçasını döndüren gövde) sol uca, aynı taban referansına göre koy.', parts: ['fener'] },
      { text: 'Aynayı (iş parçasını çenelerle kavrayan başlık) fener miline tak.', parts: ['ayna'] },
      { text: 'İş parçasını aynaya tuttur ve dönmeyi yalnız elle çevirerek göster.', parts: ['is'] },
      { text: 'Gezer puntayı (milin öbür ucunu destekleyen karşı gövde) öbür uca daya.', parts: ['punta'] },
      { text: 'Takım arabasının ilerleme çizgisini göster, ölçüyü mil durunca kumpasla iki uçtan al.', parts: ['araba', 'kumpas'] },
    ],
    check: 'Başka biri çizimden iş parçasının hareketini, takımın hareketini ve kontrol noktasını ayırıyor.',
    stop: 'Gerçek döner tezgâhta eğitim, siper, tutma düzeni ve yetkin denetim gerekir. Karton modele elektrik motoru bağlama.',
  },
  'atolye-su-gucu/debi': {
    needs: ['eğitim düzeneğinde su', 'dereceli kova', 'saat', 'yükseklik cetveli'],
    steps: [
      { text: 'Kapalı eğitim düzeneğinde depoyu tezgâhın yüksek ucuna koy.', parts: ['tezgah', 'depo'] },
      { text: 'Depodan çıkan boruyu ölçekli kovanın (üstünde hacim çizgileri olan kova) üstüne getir.', parts: ['boru', 'kova'] },
      { text: 'Vanayı (akışı açıp kısan musluk) aç ve suyun kovaya indiğini gör.', parts: ['vana', 'akis'] },
      { text: 'Kovaya giren hacmi ve geçen süreyi yaz, hacmi süreye bölerek debiyi (birim zamanda geçen hacim) bul.', parts: ['kronometre', 'debimetre'] },
    ],
    check: 'Başka biri hacim ile zamanı doğru birimle karşılaştırıp aynı debiyi buluyor.',
    stop: 'Taşkın, kayma ve derin su riski olan sahada suya girerek ölçüm yapma. Akarsu müdahalesi uzman ve yetkili değerlendirmesi gerektirir.',
  },
  'atolye-su-gucu/devir': {
    needs: ['masa üstü su çarkı modeli', 'hafif mil', 'toplama kabı', 'tur işareti'],
    steps: [
      { text: 'Mil yataklarını (milin içinde döndüğü destekler) düz zemine koy ve altına toplama kabını yerleştir.', parts: ['zemin', 'ayaklar'] },
      { text: 'Su çarkını yatakların arasına getir.', parts: ['cark'] },
      { text: 'Çark milini (çarkla birlikte dönen çubuk) çarkın ortasından geçirip yataklara oturt.', parts: ['cark-mili'] },
      { text: 'Doğrudan iş için aktarma milini, karşılaştırma için jeneratörü yerine koy.', parts: ['aktarma', 'jenerator'] },
      { text: 'Kaplini (iki mili birleştiren kayar manşon) tak ve önce doğrudan mekanik yükle dene, modeli elektriğe bağlama.', parts: ['kaplin', 'tas', 'lamba'] },
      { text: 'Oluğu çarkın üstüne yerleştir ve aynı miktarda suyla turları say.', parts: ['oluk', 'su'] },
    ],
    check: 'Model aynı yük altında iki benzer denemede ölçülebilir dönüş sağlıyor.',
    stop: 'Modeli gerçek dere, yüksek debi veya elektrikli ortamda çalıştırma.',
  },
  'atolye-su-gucu/hat-ve-bakim': {
    needs: ['su hattını temsil eden kâğıt şema', 'işaretleyici', 'bakım kartı'],
    steps: [
      { text: 'Kâğıt şemaya ana hattı ve ondan ayrılan iki kolu çiz.', parts: ['zemin', 'boru'] },
      { text: 'Depoyu hattın başına, iki evi kolların ucuna koy.', parts: ['depo', 'ust-ev', 'alt-ev'] },
      { text: 'Suyun akış yönünü oklarla göster.', parts: ['su'] },
      { text: 'Bütün hattı kesen ana vanayı ve her kola bir kol vanası koy, hangisinin hangi evi etkilediğini yaz.', parts: ['ana-vana', 'ust-vana', 'alt-vana'] },
      { text: 'Bir tıkanma varsay: o kolu kapat, bakım bariyerini koy ve bakım sorumlusunu yaz.', parts: ['bakim'] },
    ],
    check: 'İkinci kişi kesinti noktasını ve güvenli geri dönüş için gereken kontrolü biliyor.',
    stop: 'İçme suyu şebekesini amatör model üzerinden tasarlama. Su kalitesi ve geri akış için yetkin inceleme gerekir.',
  },
} satisfies Record<string, BuildGuide>
