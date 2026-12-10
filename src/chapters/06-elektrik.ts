import type { Chapter } from '../content.ts'
import { card, note } from '../lessons.ts'

export default {
  id: 'elektrik-haberlesme', title: 'Elektrik ve Haberleşme',
  description: 'Hareketin elektrikle ilişkisini ölç. Aynı güçle hangi işin ne kadar sürdüğünü hesapla.',
  pages: [
    {
      id: 'donusum', title: 'Hareketi elektrik olarak ölç', theme: 'power',
      story: 'El krankını döndürüyorsun. Gösterge farklı hızlarda değişiyor. Nedenini gözle.',
      lesson: 'Jeneratör hareketten elektrik üretir. Motor elektrik enerjisiyle hareket üretir. Çıkışı değerlendirirken ölçüm koşullarını ve yükün bağlı olup olmadığını yaz.',
      card: card('Üretici talimatlı el kranklı eğitim jeneratörü, uyumlu düşük gerilim yükü ve ölçüm ekranı.', [
        'Eğitim kitinin gerilim sınırını ve uyumlu yükü kılavuzdan kontrol et.',
        'Aynı yükle veya kitin açık devre testinde krankı iki farklı güvenli hızda çevir.',
        'Hız, yük durumu ve ekrandaki ölçüyü kaydet. Gerilimi güçle karıştırma.',
        'Önceki koşula dönüp aynı gözlemin tekrar oluştuğunu dene.',
      ], 'İkinci kişi aynı düzenekte hız ve ölçüm değişimini tekrar gözlüyor.', 'Değer çıkmıyorsa önce kılavuzdaki bağlantıyı ve kitin ölçüm modunu kontrol et.', 'Şebekeye, bina tesisatına, hasarlı pile veya bilinmeyen kabloya bağlama.'),
      history: note('Michael Faraday 1831’de elektromanyetik indüksiyon üzerine deneyler yaptı. Bu çalışma jeneratörlerin dayandığı fiziksel ilişkinin araştırılmasında önemli bir dönüm noktasıdır.', 'Royal Institution · Elektromanyetik indüksiyon halkası', 'https://www.rigb.org/index.php/explore-science/explore/collection/michael-faradays-ring-coil-apparatus'),
      example: 'Aynı düşük gerilimli eğitim düzeneğinde yalnızca krank hızını değiştir. Yük ve bağlantılar sabitken ölçümdeki farkın hızla ilişkisini inceleyebilirsin.',
      lab: 'generator',
    },
    {
      id: 'watt-saat', title: 'Enerjiyi watt-saatle hesapla', theme: 'power',
      story: 'Yedek güç sınırlı. Bir lamba ve bir haberleşme düzeneği için ayrı süre yaz.',
      lesson: 'Güç bir anda gereken enerji aktarım hızıdır. Sabit güçte enerji, watt ile saat çarpılarak watt-saat olarak bulunur. Kullanılabilir depolama ve kayıp ayrıca hesaba katılır.',
      card: card('Etiketli eğitim yükü listesi, zaman tablosu ve hesap sayfası.', [
        'Her aygıtın çalışırken çektiği gücü ve hedef süreyi yaz.',
        'Dakika verilmişse saate çevir. Her yük için gücü süreyle çarp.',
        'Toplamı kullanılabilir bütçeyle karşılaştır. Dönüştürme kaybı ve yedek süre için pay bırak.',
        'Kritik yükler için bir kesinti koşulu seç. İkinci kişi planı aynı sayı ve birimlerle kontrol etsin.',
      ], 'Her yükün watt-saat hesabı ve toplam koşulları yazılı. Farklı sürelerle plan yeniden hesaplanabiliyor.', 'Toplam tutmuyorsa dakika/saat karışıklığını ve eşzamanlı çalışan aygıtları kontrol et.', 'Bu hesap tek başına batarya, sigorta veya şebeke tasarımını doğrulamaz.'),
      history: note('Evdeki elektrik sayacı zaman boyunca kullanılan enerjiyi kilovatsaat cinsinden biriktirir. 1.000 Wh, sayaçta 1 kWh eder. Grafikte yük sabitken alanın genişlemesi de sayacın neden ilerlediğini gösterir.', 'ABD Enerji Bilgi İdaresi · Elektriğin ölçülmesi', 'https://www.eia.gov/energyexplained/electricity/measuring-electricity.php'),
      example: '10 W ile iki saat çalışan aygıt 20 Wh enerji tüketir. Güç, anlık tüketim hızıdır. Enerji hesabı gücü çalışma süresiyle çarpar.',
      lab: 'energy',
    },
    {
      id: 'mesaj', title: 'Gönderilen mesajı geri okut', theme: 'supplies',
      story: 'İki görevli aynı stok kelimesini duydu ama biri miktarı eksik yazdı.',
      lesson: 'İletişimde sembol, kanal ve geri doğrulama ayrı işlerdir. Sıra numarası ve alıcının geri okuması eksik bir kısmı bulmayı kolaylaştırır.',
      card: card('İki kişi, üç sembollü ortak kâğıt kodu ve mesaj kartları.', [
        'İki kopya ortak kod tablosu oluştur.',
        'Mesaj başına sıra numarası koy. Gönderen metni parça parça iletsin.',
        'Alıcı kritik alanı ve sıra numarasını geri okusun. Eksik bölümü seçip yeniden istesin.',
        'İlk denemede bir kısım eksik bırakılıp yanlışın fark edilip edilmediği sınansın.',
      ], 'Alıcı eksik mesajı ayırt eder ve yalnız eksik parçayı geri ister. Son kayıt eşleşir.', 'Sıra numarası iki farklı mesaja verildiyse kod tablosunu ve mesaj kaydını eşleştir.', 'Hassas sağlık veya kimlik bilgisi için yetkili ve güvenli iletişim kanalı kullan.'),
      history: note('ABD hava trafik usullerinde pilot, pist önünde bekleme talimatını geri okur. Kontrolör geri okumayı dinleyerek pist bilgisinin doğru aktarıldığını denetler. Örnekte sıra numarasını koruman, eksik parçayı aynı yöntemle buldurur.', 'Federal Havacılık İdaresi · Radyo ve telefon haberleşmesi', 'https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap2_section_4.html'),
      example: 'Gönderici mesajı numaralı parçalarla iletir. Alıcı sıra ve içeriği geri okur. Bir parça eksikse sadece o parça yeniden gönderilir.',
      lab: 'message',
    },
    {
      id: 'kesinti', title: 'Kesintide kritik yükü önceliklendir', theme: 'power',
      story: 'Bir güç kaynağı devreden çıktı. Işık ve yerel haberleşme için eldeki enerjiyi yeniden ayır.',
      lesson: 'Kesinti planı kritik hizmeti, toplam bütçeyi ve alternatif yolu gösterir. Enerjinin miktarı yeterli görünse bile gerçek donanım uygun gerilim ve güvenli koruma ister.',
      card: card('Sanal güç bütçesi, üç yük ve acil haberleşme planı.', [
        'Her yük için zorunlu süre ve güç yaz.',
        'Kritik hizmetleri sırala ve toplam enerji hesabı yap.',
        'Bütçe düşükse ertelenebilen yükü ayır. Uygun hazır yedek yöntemini belirle.',
        'Kayıtla bir kesinti provası yap. Ekip arkadaşı önceliği ve alternatifi bulsun.',
      ], 'Kritik hizmetin bütçesi ve ikinci yol bir başkası tarafından tekrar hesaplanabiliyor.', 'Gerçek süre beklenenden kısa çıkıyorsa aygıtın çalışma değişimlerini ve depolama kayıplarını incele.', 'Gerçek şebekeyi arıza sonrası yetkin ekip dışında yeniden enerjilendirme.'),
      history: note('1970’te Apollo 13 kazasından sonra Ay modülü dönüş yolunda mürettebata barınak oldu. Ekip kalan elektrikle eve ulaşmak için zorunlu olmayan sistemleri kapattı. Burada da bir yükü erteleyince kalan enerji bütçesini görebilirsin.', 'NASA · Apollo 13 görev kaydı', 'https://www.nasa.gov/missions/apollo/apollo-13-mission-details/'),
      example: '25 Wh bütçenin 15 Wh’ı haberleşmeye, 10 Wh’ı çalışma ışığına ayrılır. 8 Wh isteyen ek lamba bu bütçede bekler.',
      lab: 'budget',
    },
  ],
} satisfies Chapter
