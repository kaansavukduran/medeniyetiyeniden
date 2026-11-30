import type { Chapter } from '../content.ts'
import { calculate, card, choose, model, note, order } from '../lessons.ts'

export default {
  id: 'cark-makine', title: 'Çark ve Makine Yapımı',
  description: 'Mil, yatak ve dişliyle hareketi aktar. Sürtünmeyi teşhis et ve bir parçayı yeniden yap.',
  pages: [
    {
      id: 'kaldirac', title: 'Kaldıracı dengele', theme: 'workshop',
      story: 'Bir tahta şeridin ortasındaki destek kayınca iki uç aynı kuvvete farklı tepki verdi.',
      lesson: 'Kaldıraç bir destek noktasının etrafında döner. Kuvvetle destek arasındaki dik mesafe uzadıkça aynı kuvvetin döndürme etkisi artar.',
      card: card('Cetvel, kalem şeklinde hafif destek, iki özdeş küçük silgi ve masa.', [
        'Cetveli ortasından, yerinden kaçmayacak hafif bir destek üzerinde dengele.',
        'Bir küçük yükü desteğe iki birim uzaklığa koy.',
        'Eşit yükü diğer tarafta aynı mesafede dene. Sonra yalnızca mesafesini değiştir.',
        'Hangi ucun indiğini kaydet. Yük ve mesafe birlikte değişirse etkileri ayrı incele.',
      ], 'Aynı yükler eşit mesafede dengeye yaklaşıyor. Mesafesi daha büyük olan yükün tarafı ağır basıyor.', 'Boş cetvel dengede değilse önce destek noktasını bul. Yükleri yerleştirmeden başlangıç durumunu kaydet.', 'Bu masa deneyi, ağır kaldırma düzeneği için taşıma kapasitesi vermez.'),
      challenge: calculate('Yük 6 N ve destekten 2 cm uzakta. Diğer uç 4 cm uzakta. Sürtünmesiz dengede kaç N gerekir?', 3, 'N', '6 × 2 = 12 N·cm. 12 ÷ 4 = 3 N gerekir.', 'İki ucun kuvvet × mesafe değerleri eşit olmalı.'),
    },
    {
      id: 'mil-yatak', title: 'Mil ve yatakları aynı hizaya al', theme: 'workshop',
      story: 'Aion çarkı döndürdü. Bir yatak yüksek olduğu için çarkın kenarı gövdeye sürttü.',
      lesson: 'Mil dönen parçayı taşır. Yatak milin dönmesine izin verir ve konumunu korur. İki delik aynı eksende olmazsa parça sıkışabilir.',
      card: card('Karton taban, kâğıt destekler, iki kısa kâğıt boru, hafif küt uçlu çubuk, karton çark.', [
        'Tabana bir eksen çiz. Eşit yüksekliği ortak cetvelle ölçerek iki desteğe aynı noktayı işaretle.',
        'Kâğıt boruları bu çizgiye ve aynı yüksekliğe göre sabitle. Çubuğu iki borudan geçir.',
        'Çarkın merkezini iki çap çizgisiyle bul. Küt uçlu mil çarka gevşek düşmeyecek biçimde otursun.',
        'Çarkı elle döndür. Bir desteği kontrollü biçimde yerinden oynatıp sürtünmeyi gözle, ardından hizayı geri getir.',
      ], 'Çark tüm tur boyunca gövdeye değmeden dönüyor. İkinci karton çark aynı mile oturuyor.', 'Mil çarksız da sıkıysa önce yatakları hizala. Yalnız çark takılınca sürtüyorsa merkezi ve gövde açıklığını kontrol et.', 'Hızlı motor veya ağır yük bağlama. Açık hareketli parçalarda parmaklarını arada bırakma.'),
      history: note('Slovenya’daki Ljubljana Bataklıkları’nda yaklaşık 5.200 yıllık ahşap tekerlek ve dingil bulundu. Buluntu, tekerleğin birlikte çalışan parçalarını görmeyi sağlar.', 'Ljubljana Şehir Müzesi · Tekerlek ve dingil', 'https://mgml.si/en/city-museum/exhibitions/211/the-wheel-5200-years/'),
      challenge: model('alignment', 'İkinci yatağı birinciyle aynı yüksekliğe getir. İlk yatak 18 mm.', [
        { label: 'İkinci yatak yüksekliği', unit: 'mm', min: 12, max: 24, value: 22, target: 18 },
      ], 'İki yatak aynı yükseklikte. Yatay mil gövdeye sürtmeden dönebilir.', 'Mil hâlâ eğikse ikinci yuvanın yüksekliğini 18 mm’ye ayarla.'),
    },
    {
      id: 'disli-orani', title: 'Hızı dişli oranıyla değiştir', theme: 'workshop',
      story: 'Biri küçük, diğeri büyük iki çarkın üstünde birer işaret var. Aion ikisinin kaç tur attığını saymanı istiyor.',
      lesson: 'Birbirine dıştan kavraşan iki dişli ters yönde döner. Aynı diş boyutuyla küçük giriş çarkı daha büyük çıkış çarkını daha yavaş döndürür.',
      card: card('Eğitim seti veya ortak diş aralıklı karton dişliler, işaretleyici ve düşük sürtünmeli iki destek.', [
        '12 ve 24 dişli iki çark kullan. Bir dişi işaretle ve çarkların rahatça kavraştığını kontrol et.',
        '12 dişliyi elle tam iki tur döndür. 24 dişlinin turunu ve yönünü ayrı yaz.',
        'Eksenleri oynatmadan deneyi tekrarla. Dişler atlıyorsa merkezler arasındaki aralığı kontrol et.',
        'Aynı görevi örnek bir makine hareketine bağla. Hız değişse de sürtünme ve yük sınırı ayrı ölçülür.',
      ], 'Küçük çark iki tur attığında büyük çark ters yönde bir tur tamamlıyor.', 'Diş boyutu aynı olmadığı veya eksenler çok yakın olduğu için çark kilitlenebilir.', 'Eğitim çarkını güç kaynağına bağlama veya yük taşımada kullanma.'),
      history: note('Antikythera düzeneği, astronomik çevrimleri bronz dişlilerle temsil ediyordu. Dişliler bir sayısal ilişkiyi somut harekete dönüştürür.', 'Freeth ve diğerleri · Antikythera', 'https://www.nature.com/articles/nature05357'),
      diagrams: [{ image: 'levha-1.png', caption: '12 ve 24 dişli çark ile iki girişli VE kapısının karşılaştırması.' }],
      challenge: calculate('12 dişli giriş çarkı 6 tur atarsa 24 dişli çıkış kaç tur atar?', 3, 'tur', '6 × 12 ÷ 24 = 3 tur. Dıştan kavraşmada dönüş yönü ters olur.', 'Giriş turunu 12 ile çarp ve 24’e böl.'),
    },
    {
      id: 'bakim', title: 'Arızayı tek değişkenle bul', theme: 'workshop',
      story: 'Düzenek yeniden toplandıktan sonra hem dişliler hem de mil zorlanıyor. Aion sırayla kontrol etmek istiyor.',
      lesson: 'Bir arızada hareket zincirini ayır. Önce boşta mil, sonra dişli teması, en son hafif yük. Parçanın görevini doğrulamadan tüm düzeni değiştirme.',
      card: card('Elle çalıştırılan eğitim düzeneği, eski çizim, çalışma cetveli ve ikinci bir karton parça.', [
        'Hareketi durdur. Arıza ortaya çıktığında hangi parça ve koşulun değiştiğini yaz.',
        'Dişli temasını ayırıp mili boşta döndür. Sorun sürüyorsa yatakları ve mili karşılaştır.',
        'Boşta rahat dönüyorsa dişli temasını kur ve elle sayım yap.',
        'Yeni parçayı aynı ölçüyle üret. Değişiklikten önce ve sonra aynı deneyi tekrarla.',
      ], 'Sorunu tek bir ayırt edilebilir koşula bağlayabiliyorsun. Yedek parça ile aynı düzenek yeniden çalışıyor.', 'İki değişikliği birlikte yaptıysan son güvenilir ayara dön ve tek tek dene.', 'Gerçek makine tam durmadan ve enerjisi güvenli biçimde ayrılmadan bakım yapılmaz.'),
      challenge: order('Sıkışan bir eğitim düzeneğini hangi sırayla sınarsın?', ['Hareketi durdur ve ilk gözlemi yaz.', 'Mili boşta kontrol et.', 'Dişli temasını yük olmadan sınamaya al.', 'Aynı deneyle onarımı doğrula.'], 'Güvenli duruşla başladın ve arızayı parçaları sırayla ekleyerek ayırdın.', 'Önce boşta en basit alt sistemi kontrol et.'),
    },
  ],
} satisfies Chapter
