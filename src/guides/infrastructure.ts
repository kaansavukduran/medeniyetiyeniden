import type { GuidedLesson } from './types'

const fmt = (n: number) => Number(n.toFixed(2)).toLocaleString('tr-TR')
const clamp = (n: number, max = 1) => Math.max(0, Math.min(n, max))
const between = (p: number, start: number, end: number) => clamp((p - start) / (end - start))

const jig: GuidedLesson = {
  steps: [
    {
      title: 'Referans kenarını seç',
      text: 'İlk kartonun sol kenarını dayama olarak işaretle. Merkezin bu kenardan uzaklığını iki numunede de ölçeceğiz.',
    },
    {
      title: 'İlk merkezi aktar',
      text: 'Kılavuzun oku dayamaya bakıyor. İşaretli merkez sol kenardan 20 mm uzakta. Üstteki kartonu örnek olarak sakla.',
    },
    {
      title: 'Yönü ters çevir',
      text: 'Aynı kılavuz ikinci kartonda ters duruyor. İki sol kenar aynı yerdeyken işaretler ayrılıyor. Karton hâlâ delinecek konumda bekliyor.',
    },
    {
      title: 'Dayamayı yeniden bul',
      text: 'Kılavuzun okunu ilk kartondaki yöne döndür. İki merkezi aynı referans çizgisinde karşılaştır. Artık ikinci kartonun yeri de işaretlenebilir.',
    },
  ],
  reading(p) {
    const step = Math.round(p)
    const offset = 20 + 40 * (between(p, 1, 2) - between(p, 2, 3))
    return step === 0
      ? 'Dayama · iki numunenin sol kenarı'
      : step === 1
        ? 'A merkezi · sol kenardan 20 mm'
        : `Sol kenardan A 20 mm · B ${fmt(offset)} mm · Merkez farkı ${fmt(offset - 20)} mm`
  },
}

const lathe: GuidedLesson = {
  steps: [
    {
      title: 'Ekseni ve iş parçasını bul',
      text: 'İki destek arasındaki eğitim milini yandan görüyorsun. Kesikli çizgi dönme ekseni. Başlangıç çapı 20 mm.',
    },
    {
      title: 'Parçayı bağla',
      text: 'Sol taraftaki çeneler aynı mile oturur. Kesmeden önce bağlama tamamlanır. Sarı uç, eksene paralel ilerleyecek takımın yerini gösterir.',
    },
    {
      title: 'Tek geçişi izle',
      text: 'Takım yüzeyi yarıçap boyunca 1 mm inceltir. Çapta karşılıklı iki yarıçap bulunduğundan bitmiş bölge 2 mm incelir.',
    },
    {
      title: 'Durdur ve ayrı ölç',
      text: 'Takım geri çekildi, dönüş durdu. Bağımsız ölçüm çeneleri bitmiş mile dokunduğunda çapı oku. Modelde 20 mm’den 18 mm’ye indi.',
    },
  ],
  reading(p) {
    const cut = between(p, 1, 2)
    return p >= 3
      ? 'Dönüş durdu · ölçülen çap 18 mm'
      : p > 1 && p <= 2
        ? `Geçiş %${fmt(Math.round(cut * 100))} · kesilen bölgede çap 18 mm`
        : p > 2
          ? 'Dönüş durdu · ölçüm çeneleri yaklaşıyor'
          : `Başlangıç çapı 20 mm · ${p >= 1 ? 'mil bağlı' : 'bağlama hazırlığı'}`
  },
}

const discharge: GuidedLesson = {
  steps: [
    {
      title: 'Boş kapla başla',
      text: 'Ölçü kabını boşalt ve saati sıfırla. Süre henüz başlamadığı için debi hesaplanamaz.',
    },
    {
      title: 'İlk 15 saniyeyi oku',
      text: 'Kapta 3 litre birikti. Toplanan hacmi aynı anda geçen süreye böl. Saat ile kabın başlangıçları ortaktır.',
    },
    {
      title: '30 saniyede karşılaştır',
      text: 'Kapta şimdi 6 litre var. Hacim iki katına çıkarken süre de iki katına çıktı. Ortalama debi yine 0,2 L/s.',
    },
    {
      title: 'Yalnız düşüyü değiştir',
      text: 'Sağdaki cetvelde çıkış seviyesini alçalt. Soldaki ölçüm kaydı saklı. Bu karşılaştırma, düşü ve debinin iki ayrı ölçüm olduğunu gösterir.',
    },
  ],
  reading(p) {
    const seconds = clamp(p, 2) * 15,
      liters = seconds / 5,
      head = 1 + between(p, 2, 3)
    return `${fmt(liters)} L / ${fmt(seconds)} s · ${seconds > 0 ? '0,2 L/s' : 'ölçüm bekleniyor'} · Kayıtlı düşü ${fmt(head)} m`
  },
}

const coupling: GuidedLesson = {
  steps: [
    {
      title: 'İki mili işaretle',
      text: 'Su soldan kanatlara ulaşacak. Çarkın üzerindeki kırmızı nokta girişe, sağdaki tekerin noktası çıkışa ait. Sayaçları birlikte sıfırla.',
    },
    {
      title: 'Bağlı milleri izle',
      text: 'Hafif eğitim yükü bağlı. Aynı aralıkta iki işaret de iki tur yaptı. Mil kaplini hareketi bire bir iletiyor.',
    },
    {
      title: 'Kaplini ayır',
      text: 'Aynı süre ve suyla bir aralık daha izle. Yük ayrılınca model çarkı üç tur yaptı. Çıkış sayacı iki turda kaldı.',
    },
    {
      title: 'Yükü yeniden bağla',
      text: 'Kaplini bağlayıp aynı süreyi yinele. Giriş ve çıkış sayaçlarına ikişer tur eklenir. Yüklü ve boşta geçen aralıkları karşılaştır.',
    },
  ],
  reading(p) {
    const a = between(p, 0.5, 1),
      b = between(p, 1.5, 2),
      c = between(p, 2.5, 3)
    const inTurns = 2 * a + 3 * b + 2 * c,
      outTurns = 2 * a + 2 * c,
      open = Math.round(p) === 2
    return `Giriş ${fmt(inTurns)} tur · Çıkış ${fmt(outTurns)} tur · ${open ? 'Aktarım kesik' : 'Yük bağlı'}`
  },
}

const network: GuidedLesson = {
  steps: [
    {
      title: 'Dağıtım kollarını izle',
      text: 'Depodan gelen su kavşakta iki kola ayrılır. A kolu atölyeyi, B kolu avluyu besler. Her kolun kendi kesme noktası vardır.',
    },
    {
      title: 'B kolunu ayır',
      text: 'B vanası kapanınca bu vanadan sonraki hatta akış durur. Deponun, kavşağın ve A kolunun su yolu hâlâ açıktır.',
    },
    {
      title: 'Bakım yerini kayda geçir',
      text: 'Ekip B vanasından sonraki bağlantıyı krokide işaretler. Yeniden açma kaydında bakımın bitmesi ve sorumlu ekibin kontrolü yer alır.',
    },
    {
      title: 'Kontrolden sonra geri aç',
      text: 'Modelde bakım ve kontrol kaydı tamamlandı. B vanası yeniden açık. İki kola da kavşaktan başlayarak tekrar ulaşılabildiğini izle.',
    },
  ],
  reading(p) {
    const step = Math.round(p),
      open = step === 0 || step === 3
    return `A kolu besleniyor · B kolu ${open ? 'besleniyor' : step === 2 ? 'bakımda' : 'ayrıldı'} · ${open ? 2 : 1} etkin kol`
  },
}

const generator: GuidedLesson = {
  steps: [
    {
      title: 'Devreyi yerinde tanı',
      text: 'Krank, jeneratör, eğitim yükü ve voltmetreyi izle. Ölçü aleti yükün uçları arasında bağlı. Bu örnek modelde durgun krankta gerilim sıfır.',
    },
    {
      title: 'Bir hızda ölç',
      text: 'Krank dakikada 60 tura ulaşır. Aynı yükün uçlarında 1,8 V okunur. Hızı ve gerilimi birlikte kaydet.',
    },
    {
      title: 'Yalnız hızı artır',
      text: 'Krank 120 tur/dk hızına çıkar. Modelin aynı sabit yükteki gerilimi 3,6 V olur. Gerçek bir kitin değerlerini kendi göstergesinden okumak gerekir.',
    },
    {
      title: 'Önceki hıza dön',
      text: 'Krankı yeniden 60 tur/dk hızına getir. Bağlantı, yük ve hız ilk ölçümdeki koşula dönünce bu ideal modelde gerilim de 1,8 V olur.',
    },
  ],
  reading(p) {
    const rpm = 60 * (between(p, 0, 1) + between(p, 1, 2) - between(p, 2, 3)),
      volts = rpm * 0.03
    return `Krank ${fmt(rpm)} tur/dk · Sabit yük uçlarında ${fmt(volts)} V`
  },
}

const wattHours: GuidedLesson = {
  steps: [
    {
      title: 'Sabit gücü gör',
      text: 'Düşey eksen gücü watt, yatay eksen süreyi saat cinsinden gösteriyor. 10 W yük için zaman henüz başlamadı. Enerji sayacı sıfır.',
    },
    {
      title: 'Bir saatlik alanı oku',
      text: 'Birinci saatin sonunda taralı alanın genişliği 1 saat, yüksekliği 10 watt. Çarpımları 10 Wh enerji verir.',
    },
    {
      title: 'İkinci saati ekle',
      text: 'Aynı güçle bir saat daha geçer. Grafiğin yüksekliği aynı kalır. Toplam alan iki katına çıkarak 20 Wh olur.',
    },
    {
      title: 'Yükü durdur',
      text: 'İki saatin sonunda yük kapanır. Güç sıfıra düşer. Sonraki saatte ek enerji harcanmaz ve sayaçta 20 Wh korunur.',
    },
  ],
  reading(p) {
    const hours = Math.min(2, p),
      energy = 10 * hours,
      off = Math.round(p) === 3,
      elapsed = hours + between(p, 2.5, 3)
    return `Süre ${fmt(elapsed)} saat · Güç ${off ? '0' : '10'} W · Harcanan enerji ${fmt(energy)} Wh`
  },
}

const message: GuidedLesson = {
  steps: [
    {
      title: 'Sıralı kaydı hazırla',
      text: 'Gönderen üç parçayı numaraladı. Birinci parça konumu, ikinci miktarı, üçüncü saati taşıyor. Alıcının aynı numaralı yerleri henüz boş.',
    },
    {
      title: 'Eksik iletimi gör',
      text: 'Birinci ve üçüncü parça ulaştı. İkinci sıranın boş kalması, miktarın ulaşmadığını gösterir. Gönderenin asıl kaydı korunur.',
    },
    {
      title: 'Alıcının geri okumasını izle',
      text: 'Alıcı “1 depo, 2 eksik, 3 saat 09.00” diye geri okur. İstek yalnız ikinci sıraya gider.',
    },
    {
      title: 'Yalnız eksik parçayı gönder',
      text: 'İkinci parça 6 L olarak ulaştı. İlk ve üçüncü sıranın tek kopyası yerinde. İki kayıt sıra ve içerik bakımından eşleşir.',
    },
  ],
  reading(p) {
    const step = Math.round(p)
    const arrived = [0, 1, 2].map(i => (i === 1 ? step >= 3 : step >= 1))
    return `Alıcıda ${arrived.filter(Boolean).length}/3 parça · ${step >= 3 ? 'İçerik ve sıra eşleşti' : step >= 2 ? 'Geri istek 2' : step >= 1 ? 'Eksik sıra 2' : 'Aktarım hazırlanıyor'}`
  },
}

const powerBudget: GuidedLesson = {
  steps: [
    {
      title: 'Kullanılabilir enerjiyi say',
      text: 'Eğitim modelinde bütçe 25 Wh. Her kare 1 Wh kullanılabilir enerjiyi gösterir. Bütçeyi süreleri belirlenmiş yükler arasında paylaştıracağız.',
    },
    {
      title: 'Haberleşme payını ayır',
      text: 'Kritik haberleşme için 15 Wh ayır. Sol taraftaki kareler bu hizmete bağlandı. Serbest kalan 10 Wh başka bir yük için kullanılabilir.',
    },
    {
      title: 'Işığı ekle',
      text: 'Çalışma ışığı kalan 10 Wh’ı kullanacak. Yirmi beş karenin tamamı iki hizmete tahsis edildi. Kullanılabilir pay sıfır.',
    },
    {
      title: 'Ek talebi karşılaştır',
      text: 'Ek lamba 8 Wh istiyor. Ayrılmış enerjiyi ikinci kez sayamayız. Bu yük beklemede kalır ve eksik 8 Wh ayrı okunur.',
    },
  ],
  reading(p) {
    const radio = Math.round(15 * between(p, 0, 1)),
      light = Math.round(10 * between(p, 1, 2)),
      free = 25 - radio - light,
      requested = Math.round(p) === 3 ? 8 : 0
    return `${radio} Wh haberleşme + ${light} Wh ışık + ${free} Wh serbest = 25 Wh${requested ? ' · Bekleyen yük için 8 Wh eksik' : ''}`
  },
}

export const infrastructureGuides: Record<string, GuidedLesson> = {
  'atolye-su-gucu/delme-kilavuzu': jig,
  'atolye-su-gucu/tezgah': lathe,
  'atolye-su-gucu/debi': discharge,
  'atolye-su-gucu/devir': coupling,
  'atolye-su-gucu/hat-ve-bakim': network,
  'elektrik-haberlesme/donusum': generator,
  'elektrik-haberlesme/watt-saat': wattHours,
  'elektrik-haberlesme/mesaj': message,
  'elektrik-haberlesme/kesinti': powerBudget,
}
