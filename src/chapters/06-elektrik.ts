import type { Chapter } from '../content.ts'
import { calculate, card, choose, note, order } from '../lessons.ts'

export default {
  id: 'elektrik-haberlesme', title: 'Elektrik ve Haberleşme',
  description: 'Hareketin elektrikle ilişkisini ölç. Aynı güçle hangi işin ne kadar sürdüğünü hesapla.',
  pages: [
    {
      id: 'donusum', title: 'Hareketi elektrik olarak ölç', theme: 'power',
      story: 'Aion el krankını döndürdü. Göstergenin neden farklı hızlarda değiştiğini gözlüyor.',
      lesson: 'Jeneratör hareketten elektrik üretir. Motor elektrik enerjisiyle hareket üretir. Çıkışı değerlendirirken ölçüm koşullarını ve yükün bağlı olup olmadığını yaz.',
      card: card('Üretici talimatlı el kranklı eğitim jeneratörü, uyumlu düşük gerilim yükü ve ölçüm ekranı.', [
        'Eğitim kitinin gerilim sınırını ve uyumlu yükü kılavuzdan kontrol et.',
        'Aynı yükle veya kitin açık devre testinde krankı iki farklı güvenli hızda çevir.',
        'Hız, yük durumu ve ekrandaki ölçüyü kaydet. Gerilimi güçle karıştırma.',
        'Önceki koşula dönüp aynı gözlemin tekrar oluştuğunu dene.',
      ], 'İkinci kişi aynı düzenekte hız ve ölçüm değişimini tekrar gözlüyor.', 'Değer çıkmıyorsa önce kılavuzdaki bağlantıyı ve kitin ölçüm modunu kontrol et.', 'Şebekeye, bina tesisatına, hasarlı pile veya bilinmeyen kabloya bağlama.'),
      history: note('Michael Faraday 1831’de elektromanyetik indüksiyon üzerine deneyler yaptı. Bu çalışma jeneratörlerin dayandığı fiziksel ilişkinin araştırılmasında önemli bir dönüm noktasıdır.', 'Royal Institution · Elektromanyetik indüksiyon halkası', 'https://www.rigb.org/index.php/explore-science/explore/collection/michael-faradays-ring-coil-apparatus'),
      challenge: choose('Farklı krank hızlarının ölçüme etkisini görmek için neyi sabit tutarsın?', 2, [
        ['Her denemede hem hızı hem yükü değiştiririm.', 'Hangi değişikliğin fark yarattığını ayıramazsın.'],
        ['Sadece en yüksek sayıyı not ederim.', 'Karşılaştırma için her koşulun kaydı gerekir.'],
        ['Yük ve bağlantıyı sabit tutarım, yalnız hızı değiştiririm.', 'Gözlenen farkı hıza bağlamak için bir değişkeni değiştirdin.'],
      ]),
    },
    {
      id: 'watt-saat', title: 'Enerjiyi watt-saatle hesapla', theme: 'power',
      story: 'Aion yedek gücü sınırlı tutmak zorunda. Bir lamba ve bir haberleşme düzeneği için ayrı süre yazıyor.',
      lesson: 'Güç bir anda gereken enerji aktarım hızıdır. Sabit güçte enerji, watt ile saat çarpılarak watt-saat olarak bulunur. Kullanılabilir depolama ve kayıp ayrıca hesaba katılır.',
      card: card('Etiketli eğitim yükü listesi, zaman tablosu ve hesap sayfası.', [
        'Her aygıtın çalışırken çektiği gücü ve hedef süreyi yaz.',
        'Dakika verilmişse saate çevir. Her yük için gücü süreyle çarp.',
        'Toplamı kullanılabilir bütçeyle karşılaştır. Dönüştürme kaybı ve yedek süre için pay bırak.',
        'Kritik yükler için bir kesinti koşulu seç. İkinci kişi planı aynı sayı ve birimlerle kontrol etsin.',
      ], 'Her yükün watt-saat hesabı ve toplam koşulları yazılı. Farklı sürelerle plan yeniden hesaplanabiliyor.', 'Toplam tutmuyorsa dakika/saat karışıklığını ve eşzamanlı çalışan aygıtları kontrol et.', 'Bu hesap tek başına batarya, sigorta veya şebeke tasarımını doğrulamaz.'),
      challenge: calculate('10 W gücünde bir aygıt 2 saat çalışıyor. Kaç Wh tüketir?', 20, 'Wh', '10 × 2 = 20 Wh. Gerçek besleme kayıpları bu hesabın üzerine ayrıca eklenir.', 'Güç ile saati çarp.'),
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
      challenge: order('Mesajın tamamlandığını doğrulamak için sıralama hangisi?', ['Ortak kod ve sıra numarası belirle.', 'Mesajı ilet.', 'Kritik kısmı geri okut.', 'Eksik kısmı tekrar gönderip eşleşmeyi doğrula.'], 'Geri okuma, bilgi kaybının hangi parçada olduğunu gösterir.', 'Alıcının eksik bölümü isteyebilmesi için önce mesajın kimliği belli olmalı.'),
    },
    {
      id: 'kesinti', title: 'Kesintide kritik yükü önceliklendir', theme: 'power',
      story: 'Bir güç kaynağı devreden çıktı. Aion, ışık ve yerel haberleşme için eldeki enerjiyi yeniden ayırıyor.',
      lesson: 'Kesinti planı kritik hizmeti, toplam bütçeyi ve alternatif yolu gösterir. Enerjinin miktarı yeterli görünse bile gerçek donanım uygun gerilim ve güvenli koruma ister.',
      card: card('Sanal güç bütçesi, üç yük ve acil haberleşme planı.', [
        'Her yük için zorunlu süre ve güç yaz.',
        'Kritik hizmetleri sırala ve toplam enerji hesabı yap.',
        'Bütçe düşükse ertelenebilen yükü ayır. Uygun hazır yedek yöntemini belirle.',
        'Kayıtla bir kesinti provası yap. Ekip arkadaşı önceliği ve alternatifi bulsun.',
      ], 'Kritik hizmetin bütçesi ve ikinci yol bir başkası tarafından tekrar hesaplanabiliyor.', 'Gerçek süre beklenenden kısa çıkıyorsa aygıtın çalışma değişimlerini ve depolama kayıplarını incele.', 'Gerçek şebekeyi arıza sonrası yetkin ekip dışında yeniden enerjilendirme.'),
      challenge: choose('25 Wh kullanılabilir enerji var. Haberleşme 15 Wh, ışık 10 Wh ve süs lambası 8 Wh istiyor. İlk plan hangisi?', 0, [
        ['Haberleşme ve ışığı seç, süs lambasını ertele.', 'Kritik iki iş 25 Wh bütçeye sığıyor. Gerçek düzende ölçüm ve kayıp payı ayrıca değerlendirilir.'],
        ['Üçünü birlikte aç.', 'Toplam 33 Wh ile bütçeyi aşıyorsun.'],
        ['Süs lambasını ve ışığı seç, haberleşmeyi kes.', 'Kritik haberleşmenin yerine güvenilir alternatif belirlenmedi.'],
      ]),
    },
  ],
} satisfies Chapter
