import type { Chapter } from '../content.ts'
import { card, note } from '../lessons.ts'

const hydro = { label: 'ABD Enerji Bakanlığı · Su gücü nasıl çalışır?', url: 'https://www.energy.gov/cmei/water/how-hydropower-works' }

export default {
  id: 'atolye-su-gucu', title: 'Atölye, Su Gücü ve Altyapı',
  description: 'Bir parçayı tekrar üret. Akış ve yükseklik farkını ölç. Suyu güvenilir bir hizmete bağla.',
  pages: [
    {
      id: 'delme-kilavuzu', title: 'Aynı yerde ikinci delik aç', theme: 'workshop',
      story: 'Bir yedek parçanın delikleri çizimdekiyle aynı görünüyordu. Parça çerçeveye oturmadı.',
      lesson: 'Bir delme kılavuzu iş parçasına her defasında aynı konumdan yaklaşmaya yardım eder. Ana referans iki kenar ve ilk yüzeydir.',
      card: card('İki karton numune, çalışma cetveli, kalem, hafif kılavuz parça ve güvenli delgeç.', [
        'İş parçasının hangi iki kenardan ölçüleceğini çiz.',
        'Şablonda aynı kenarları işaretle. İlk deliğin konumunu iki kenardan ölçerek yerleştir.',
        'Şablonu iki karton üzerine sırayla hizala. Delgeçle yalnız eğitim kartonunu işle.',
        'Üst üste koy ve delik hizasını küt uçlu hafif bir çubukla kontrol et.',
      ], 'Her iki karton kılavuza aynı yönde oturuyor ve delikler zorlamadan hizalanıyor.', 'Kopyalar dönüşümlü olarak ters kayıyorsa birinci yüzü ve hangi köşeden ölçüldüğünü işaretle.', 'Motorlu delme veya metal işleme için eğitim, doğru sıkma ve koruma gerekir.'),
      history: note('Cenevre’de 1921’de yapılan hassas delik işleme tezgâhında tabla ve delme başlığı, delikleri belirlenen konumlara yerleştiriyordu. Buradaki karton şablon aynı işi iki sabit kenara dayanarak tekrarlar. Şablonu çevirince delik aralığı korunabilir ama merkezler yer değiştirir.', 'Science Museum Group · 1921 tarihli hassas delik işleme tezgâhı', 'https://collection.sciencemuseumgroup.org.uk/objects/co46470/first-jig-boring-machine'),
      sources: [{ label: 'OpenWA · Atölyede iş planlama', url: 'https://openwa.pressbooks.pub/intromachining1/part/chapter-6/' }],
      example: 'Şablondaki yön işaretini iki parçanın aynı kenarına dayandır. Yön ters çevrilirse işaretli deliklerin birbiriyle hizası değişir.',
      lab: 'jig',
    },
    {
      id: 'tezgah', title: 'İlk takım tezgâhının görevlerini ayır', theme: 'workshop',
      story: 'Yedek mile elle şekil verildi. İki ucunda farklı kalınlık çıktı.',
      lesson: 'Tornada iş parçası döner, bir takım ise referansa göre kontrollü hareket eder. Bir ilk tezgâh düz kılavuz, hizalı destek, güvenli tutma ve ilerleme kontrolü ister. Daha iyi mil daha iyi yatağı, daha iyi yatak sonraki tezgâhı mümkün kılar.',
      card: card('Kâğıt kesit, iki karton destek, hafif küt uçlu çubuk, ortak cetvel. Kuru eğitim modeli.', [
        'Kesitte yatakları, dönen iş parçasını, iş parçasını tutan noktayı ve takımın ilerleme çizgisini göster.',
        'Destek konumlarını aynı taban referansına göre işaretle. Hareketi yalnız elle döndürülen karton modelde göster.',
        'İşlenen milin benzetim ölçüsünü iki uçta karşılaştır. Çizgideki ve mildeki hatayı ayrı yaz.',
        'Bir sonraki tezgâh sürümünde hangi parçanın daha hassas olması gerektiğini ve nasıl doğrulanacağını tarif et.',
      ], 'Başka bir kişi çizimden iş parçası hareketini, takım hareketini ve kontrol noktasını ayırt edebiliyor.', 'Ölçü uçtan uca değişirse kılavuzun ve dönme ekseninin paralelliğini ayrı incele.', 'Gerçek döner tezgâhta eğitim, siper, tutma düzeni ve yetkin denetim gerekir. Karton modele elektrik motoru bağlama.'),
      history: note('Henry Maudslay’in yaklaşık 1800 tarihli torna tezgâhında kesici takım kızak üzerinde ilerliyordu. Ayar vidası takımın kesme derinliğini denetliyordu. Modeli durdurup çapı ölçtüğünde bu ayarın iş parçasında bıraktığı sonucu okuyabilirsin.', 'Science Museum Group · Maudslay’in vida açma tornası', 'https://collection.sciencemuseumgroup.org.uk/objects/co46284/'),
      sources: [{ label: 'OpenWA · Torna ve iş bağlama', url: 'https://openwa.pressbooks.pub/intromachining1/part/chapter-10/' }],
      example: 'Mil için tutuş, takımın hareketi ve son ölçüm üç ayrı iştir. Önce parçayı güvenli biçimde sabitle, sonra tek işlem yapıp çapı yeniden ölç.',
      lab: 'fixture',
    },
    {
      id: 'debi', title: 'Debiyi ve düşüyü ayır', theme: 'watermill',
      story: 'Biri yüksekten ince akıyor, diğeri alçak ama daha bol. İkisi için iki farklı ölçü gerekiyor.',
      lesson: 'Debi birim zamanda geçen hacimdir. Düşü, suyun kaynak ve çıkış arasındaki kullanılabilir yükseklik farkıdır. Su gücünü değerlendirirken ikisi de gerekir.',
      card: card('Eğitim düzeneğinde su, dereceli kova, saat ve düşüyü temsilen yükseklik cetveli.', [
        'Suyu güvenli kapalı eğitim düzeneğine ver. Kovaya giren hacmi ve geçen süreyi kaydet.',
        'Hacmi zamana böl ve birimi yaz. Ölçümü üç kez aynı noktadan yap.',
        'Kaynak ile çıkışın dikey yükseklik farkını model üzerinde ölç.',
        'Akış ve düşüyü iki ayrı sütuna yaz. Mevsimsel değişim ve kayıplar için doğrulama ihtiyacını ekle.',
      ], 'Başka bir kişi hacim ile zamanı doğru birimle karşılaştırıp aynı debiyi hesaplayabiliyor.', 'Kova erken doluyorsa ölçüm aralığını küçültüp süreyi kaydet. Her denemede aynı koşulu kullan.', 'Taşkın, kayma ve derin su riski olan sahada suya girerek ölçüm yapma. Akarsu müdahalesi uzman ve yetkili değerlendirmesi gerektirir.'),
      history: note('ABD Jeoloji Araştırmaları Kurumu nehirlerde debiyi bulmak için kesitin farklı yerlerinde su hızını ve kesit alanını ölçer. Küçük bir akışta ise belirli hacimdeki bir kabın dolma süresini ölçerek aynı büyüklüğü elde edebilirsin.', 'USGS · Akarsu debisi nasıl ölçülür?', 'https://www.usgs.gov/water-science-school/science/how-streamflow-measured'),
      sources: [hydro],
      example: '6 L su 30 saniyede toplanıyorsa debi 6 ÷ 30 = 0,2 L/s olur. Düşü ise suyun yükseklik farkıdır ve ayrı ölçülür.',
      lab: 'flow',
    },
    {
      id: 'devir', title: 'Önce doğrudan mekanik işi sına', theme: 'watermill',
      story: 'Ekip küçük bir öğütme düzeneğini çevirecek. Elektrik bağlantısı henüz hazır değil.',
      lesson: 'Bir su çarkı akışın enerjisini dönmeye aktarır. İş dönme gerektiriyorsa mil üzerinden doğrudan aktarım değerlendirilebilir. Bir jeneratör, kablo ve motor eklemek ancak yükün buna ihtiyacı varsa anlamlıdır.',
      card: card('Masa üstü su çarkı modeli, hafif mil, toplama kabı ve tur işareti.', [
        'Modelin eksenini ve güvenli toplama kabını yerleştir.',
        'Aynı miktarda suyla boşta bir sürede kaç tur attığını say.',
        'Hafif bir eğitim yükü bağla. Aynı su ve süreyle ölçümü tekrarla.',
        'Duruşa, aktarımın kaymasına ve su kaybına bak. Yeniden başlatma ve bakım noktasını çiz.',
      ], 'Model aynı yük altında iki benzer denemede ölçülebilir dönüş sağlıyor.', 'Boşta dönüp yükte duruyorsa sürtünme, aktarım kayması ve giriş enerjisini sırayla kontrol et.', 'Modeli gerçek dere, yüksek debi veya elektrikli ortamda çalıştırma.'),
      diagrams: [{ image: 'levha-3.png', caption: 'Isı kaynağı, silindir ve piston, mekanik çıkış ve ayrı yoğuşturucunun işlevleri.' }],
      history: note('Washington’da 1829’da kurulan Peirce Değirmeni’nde su dışarıdaki çarkı döndürürdü. Bodrumdaki dişliler bu hareketi bir mile, mil de öğütme düzenine aktarırdı. Buradaki kaplini ayırınca hareketin hangi noktaya kadar ulaştığını izle.', 'ABD Ulusal Park Servisi · Peirce Değirmeni’nin çalışma düzeni', 'https://www.nps.gov/rocr/learn/historyculture/peirce-mill-history.htm'),
      sources: [{ label: 'Science Museum Group · Watt’ın ayrı yoğuşturucusu', url: 'https://collection.sciencemuseumgroup.org.uk/objects/co50928' }],
      example: 'Su çarkını önce boşta izle. Hafif bir yükü bağlı mile aktarırken aynı su ve süreyle tur sayımını tekrarla. Çark dönüp mil duruyorsa bağlantıyı incele.',
      lab: 'wheel',
    },
    {
      id: 'hat-ve-bakim', title: 'Su hizmetinin bakım yolunu çiz', theme: 'watermill',
      story: 'Bir hattın bir bölümü tıkandığında kimse vananın hangi depoyu beslediğini bilmiyor.',
      lesson: 'Su alma, arıtma, depolama ve dağıtım ayrı işlevlerdir. Her bağlantı için giriş, çıkış, kontrol ve arıza durumunda işlem belirlenir.',
      card: card('Su hattını temsil eden kâğıt şema, işaretleyici ve bakım kartı.', [
        'Kaynak, işlem, depo ve dağıtımı akış yönüyle çiz. Atık akışını ayrı göster.',
        'Hangi bağlantının hangi bölgeyi etkilediğini etiketle. İlgili bakım sorumlusunu yaz.',
        'Bir tıkanma varsay ve güvenli kapanma ile alternatif besleme yolunu şemada göster.',
        'Ekip arkadaşından kaydı kullanarak etkilenen bölgeyi ve sonraki kontrolü bulmasını iste.',
      ], 'İkinci kişi kesinti noktasını ve güvenli geri dönüş için gerekli kontrolü biliyor.', 'Aynı hat iki etiketle anılıyorsa tek kimlik ver, çizimi ve sahadaki etiketleri karşılaştır.', 'İçme suyu şebekesini amatör model üzerinden tasarlama. Su kalitesi ve geri akış için yetkin inceleme gerekir.'),
      history: note('İran’daki Şuştar su düzeninde Kârun Irmağı’ndan ayrılan kanallardan biri kente su taşırken tüneller de değirmenlere su iletiyordu. Böyle dallanan bir krokide bakım noktasından sonra hangi kullanıcıların kaldığını parmağınla izleyebilirsin.', 'UNESCO · Şuştar tarihî su sistemi', 'https://whc.unesco.org/en/list/1315/'),
      sources: [{ label: 'DSÖ · Acil durumlarda su hizmeti', url: 'https://www.who.int/teams/environment-climate-change-and-health/water-sanitation-and-health/environmental-health-in-emergencies/technical-notes-on-wash-in-emergencies' }],
      example: 'Su hattı krokisinde kaynak, dağıtım ve kesme noktaları birlikte işaretlenir. Bakım ekibi kesilecek bölgeyi ve geri açmadan önce yapılacak kontrolü aynı krokiden okur.',
      lab: 'shutoff',
    },
  ],
} satisfies Chapter
