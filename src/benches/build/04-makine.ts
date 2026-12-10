// "Nasıl yapılır" guides of the chapter 4 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'cark-makine/kaldirac': {
    needs: ['cetvel', 'kalem biçiminde hafif bir destek', 'iki özdeş küçük silgi', 'düz bir masa', 'kâğıt ve kalem'],
    steps: [
      { text: 'Düz ve sarsılmayan bir masa seç, desteği (kolun üstünde döneceği dayanak) kaymayacak biçimde masaya koy.', parts: ['tezgah', 'ayak'] },
      { text: 'Desteğin üst kenarını destek noktası say: kol yalnız bu çizginin çevresinde dönecek.', parts: ['pim'] },
      { text: 'Cetveli desteğin üstüne koy ve boşken yatay durana kadar kaydır, bu noktayı işaretle.', parts: ['kol'] },
      { text: 'Bir silgiyi desteğe iki birim uzağa, eşit silgiyi öbür tarafa önce aynı uzaklıkta koy, sonra yalnız uzaklığını değiştir.', parts: ['yuk', 'kuvvet'] },
      { text: 'Her denemede hangi ucun indiğini yaz: bu kayıt, sahnedeki göstergenin işini görür.', parts: ['gosterge'] },
    ],
    check: 'Eşit silgiler eşit uzaklıkta dengeye yaklaşır, uzaktaki silginin tarafı ağır basar.',
    stop: 'Bu masa deneyi, ağır kaldırma düzeneği için taşıma kapasitesi vermez.',
  },
  'cark-makine/disli-orani': {
    needs: ['eğitim seti ya da diş aralığı aynı iki karton dişli', 'işaretleyici', 'düşük sürtünmeli iki destek', 'düz bir taban'],
    steps: [
      { text: 'Tabana iki destek (çarkı tutan ama dönmesine izin veren dikme) koy, aralarını iki çarkın yarıçapları (merkezden kenara uzaklık) toplamı kadar bırak.', parts: ['tezgah', 'giris-yatak', 'cikis-yatak'] },
      { text: 'Küçük çarkı (kenarında diş denen çıkıntılar olan tekerlek) birinci desteğe tak ve bir dişini işaretle.', parts: ['giris-disli'] },
      { text: 'Büyük çarkı ikinci desteğe tak, dişler sıkışmadan ve boşta kalmadan birbirine geçsin, onun da bir dişini işaretle.', parts: ['cikis-disli'] },
      { text: 'Küçük çarkı elle ya da bir kolla tam iki tur çevir, büyük çarkın turunu ve yönünü ayrı yaz.', parts: ['kol'] },
    ],
    check: 'Küçük çark iki tur attığında büyük çark ters yönde bir tur tamamlar.',
    stop: 'Eğitim çarkını güç kaynağına bağlama veya yük taşımada kullanma.',
  },
  'cark-makine/bakim': {
    needs: ['elle çalıştırılan eğitim düzeneği', 'eski çizim', 'çalışma cetveli', 'aynı ölçüde ikinci bir karton parça', 'kâğıt ve kalem'],
    steps: [
      { text: 'Hareketi durdur, düzeneği düz tezgâha koy ve iki yatağın (milin içinde döndüğü halka) aynı hizada durduğuna bak.', parts: ['tezgah', 'dayanak', 'yatak'] },
      { text: 'Dişli temasını ayır, mili (dönen çubuk) yataklara tak ve boşta elle döndür: sıkıysa önce yatakları ve mili karşılaştır.', parts: ['mil'] },
      { text: 'Rotoru (milde dönen işaretli disk) tak ve yalnız bir değişiklik yap, örneğin sağ yatağın altına ince bir altlık koy.', parts: ['rotor', 'altlik'] },
      { text: 'Kapağı yerine koy, yağ gibi ikinci bir değişikliği şimdilik yapma: iki şey birlikte değişirse hangisinin işe yaradığı anlaşılmaz.', parts: ['kapak', 'yag'] },
      { text: 'Aynı süre boyunca turları say, değişiklikten önceki ve sonraki sayıyı aynı çizelgeye yaz.', parts: ['cizelge'] },
    ],
    check: 'Sorun tek bir değişikliğe bağlanır ve aynı deney değişiklikten sonra tekrarlanınca düzenek rahat döner.',
    stop: 'Gerçek makine tam durmadan ve enerjisi güvenli biçimde ayrılmadan bakım yapılmaz.',
  },
} satisfies Record<string, BuildGuide>
