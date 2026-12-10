// "Nasıl yapılır" guides of the chapter 8 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'dijital-sistemler/bit': {
    needs: ['dört iki yüzlü kâğıt kart', 'ağırlık çizelgesi', 'kalem'],
    steps: [
      { text: 'Dört kartı masaya yan yana diz ve altlarına sağdan sola 1, 2, 4 ve 8 yaz: her hanenin değeri sağındakinin iki katıdır.', parts: ['kaide', 'taban', 'kablo'] },
      { text: 'Her kartın bir yüzüne 1 (açık), öbür yüzüne 0 (kapalı) yaz: kartı çevirmek biti (iki durumdan birini alan hane) değiştirir.', parts: ['anahtar'] },
      { text: 'Göstermek istediğin sayı için gereken kartları açık yüzüne çevir.', parts: ['lamba'] },
      { text: 'Yalnız açık kartların değerlerini topla ve sonucu onluk sayı olarak toplam kutusuna yaz.', parts: ['pano'] },
    ],
    check: 'İkinci kişi aynı kartlardan aynı sayıyı okuyor, örneğin 1011 dizisinden 11 buluyor.',
    stop: 'Kartlar yalnız temsil gösterir. Elektronik devrede bitler gerilim aralıklarıyla güvenli biçimde ayrılır.',
  },
  'dijital-sistemler/mantik': {
    needs: ['kâğıt', 'iki giriş kartı', 'bir çıkış kartı', 'kalem'],
    steps: [
      { text: 'Kâğıdın soluna bir başlangıç oku çiz: bilgi buradan girecek.', parts: ['kaide', 'guc'] },
      { text: 'Okun ardına iki giriş kartı (A ve B) koy, her kartın bir yüzü 1, öbür yüzü 0 olsun.', parts: ['anahtar'] },
      { text: 'Sağ uca bir çıkış kartı koy.', parts: ['lamba'] },
      { text: 'Oktan girişlere, girişlerden çıkışa bir çizgi çek: VE kapısında yol ancak A ile B ikisi de 1 ise açılır ve çıkış 1 olur.', parts: ['kablo'] },
      { text: 'Dört giriş çiftini (00, 01, 10, 11) sırayla dene ve her birinin çıkışını tabloya ayrı satır olarak yaz.', parts: ['tablo'] },
    ],
    check: 'Dört satırın çıkışı yeniden hesaplanınca aynı çıkıyor ve yalnız 11 satırı 1 veriyor.',
    stop: 'Eğitim mantığı gerçek bir güvenlik kilidini tasarlamak ve test etmek için yeterli değildir.',
  },
  'dijital-sistemler/toplayici-bellek': {
    needs: ['dört satırlık doğruluk tablosu', 'toplam ve elde için iki kart', 'bir bellek kartı', 'bir yazma kartı', 'kalem'],
    steps: [
      { text: 'Kâğıda bir toplayıcı kutusu çiz: iki bit (0 ya da 1 olan hane) alıp iki sonuç verecek, girişlerden ve çıkışlardan ona çizgi çek.', parts: ['kaide', 'toplayici', 'kablo'] },
      { text: 'Kutunun çıkışına iki kart koy: toplam (XOR, girişler farklıysa 1) ve elde (VE, ikisi de 1 ise 1).', parts: ['toplam', 'elde'] },
      { text: 'Yanına bir bellek kartı ekle, üstündeki değer yalnız yazma anında değişecek.', parts: ['bellek'] },
      { text: 'Girişlere A ve B kartlarını koy, dört olası çifti sırayla dene ve 1 + 1 için toplam 0, elde 1 yaz.', parts: ['girisler'] },
      { text: 'Bir yazma kartı ekle: yazma açıkken toplamı belleğe geçir, kapalıyken bellekteki eski değeri koru.', parts: ['yaz'] },
    ],
    check: 'Bütün girişlerde toplam ile elde doğru, yazma kapalıyken bellekteki eski değer kalıyor.',
    stop: 'Öğretim kartı fiziksel saat zamanlaması veya bağlantı güvenliğini doğrulamaz.',
  },
  'dijital-sistemler/program': {
    needs: ['talimat kartları', 'bir sayı saklayan yazmaç kutusu', 'adım tablosu', 'bir kutu ya da zarf', 'kalem'],
    steps: [
      { text: 'Bir kutu ya da zarf al, talimat kartları içinde sırayla duracak.', parts: ['kaide', 'program'] },
      { text: 'Masaya tek sayı tutan bir yazmaç kutusu çiz ve içine 0 yaz, kartları okuyan kişi işlemci olacak.', parts: ['islemci', 'yazmac'] },
      { text: 'Kartlara tek tek talimat yaz: YÜKLE 2, EKLE 3 ve DUR, sonra ilk kartı işaretle.', parts: ['kartlar'] },
      { text: 'Her kartta üç adımı uygula: kartı al, ne dediğini çöz ve yürüt, yani yazmacı güncelle.', parts: ['adimlar', 'kablo'] },
      { text: 'Her adımdan sonra yazmaçtaki sayıyı adım tablosuna yaz, DUR gelince yeni işlem yapma.', parts: ['iz'] },
    ],
    check: 'İki ayrı çalıştırmada yazmaç 5 olur ve DUR adımında sabit kalır.',
    stop: 'Modeli gerçek donanımın hız veya zamanlama sınırı olarak kullanma.',
  },
  'dijital-sistemler/arsiv': {
    needs: ['yapay bir örnek stok dosyası', 'iki ayrı saklama yeri', 'ikinci bir cihaz', 'kayıt çizelgesi'],
    steps: [
      { text: 'Yapay örnek veriyi herkesin açabileceği bir dosya biçiminde kaydet, adına tarih ve sürüm ekle.', parts: ['kaide', 'kaynak'] },
      { text: 'İkinci bir saklama yeri ve dosyayı açacak ikinci bir cihaz hazırla.', parts: ['raf', 'cihaz'] },
      { text: 'Dosyayı ikinci yere kopyala ve yedeği kimin oluşturduğunu kayıt çizelgesine yaz.', parts: ['kablo', 'yedekler'] },
      { text: 'Asıl dosyaya dokunmadan yedeği ikinci cihazda bir deneme klasörüne geri getir, açıp son kaydı ve sürümü kaynakla karşılaştır.', parts: ['kontrol'] },
    ],
    check: 'Örnek dosya başka bir cihazda çevrimdışı açılıyor ve son kayıt beklenen sürümle eşleşiyor.',
    stop: 'Gerçek kişisel dosyalarla silme veya kurtarma deneyi yapma.',
  },
} satisfies Record<string, BuildGuide>
