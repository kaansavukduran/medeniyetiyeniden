// "Nasıl yapılır" guides of the chapter 6 benches. Contract: README.md, "Kendin dene sahneleri".
import type { BuildGuide } from '../../exhibits/parts.ts'

export default {
  'elektrik-haberlesme/donusum': {
    needs: ['üretici talimatlı el kranklı eğitim jeneratörü', 'kitin uyumlu düşük gerilim yükü (küçük lamba)', 'ölçüm ekranı', 'kitin kendi kabloları', 'kâğıt ve kalem'],
    steps: [
      { text: 'Eğitim jeneratörünü (hareketi elektriğe çeviren cihaz) düz bir masaya sabitle ve kılavuzundan gerilim sınırını oku.', parts: ['tezgah', 'kaide'] },
      { text: 'Krankı yavaşça çevirip içteki bobinin takılmadan döndüğüne bak; kit kapalı bir kutuysa onu açma.', parts: ['rotor'] },
      { text: 'Ölçüm ekranını ve kılavuzun uygun dediği küçük lambayı (yük, elektriği kullanan aygıt) yanına koy.', parts: ['olcer', 'lamba'] },
      { text: 'Kitin kendi kablolarıyla jeneratörü ekrana ve lambaya bağla, bağlantıyı deney boyunca değiştirme.', parts: ['kablo'] },
      { text: 'Krankı iki farklı güvenli hızda çevir, her seferinde hızı, yükü ve ekrandaki değeri yaz.', parts: ['krank'] },
    ],
    check: 'Krank hızlanınca ekrandaki değer artar ve ikinci kişi aynı düzende aynı değişimi görür.',
    stop: 'Şebekeye, bina tesisatına, hasarlı pile veya bilinmeyen kabloya bağlama.',
  },
  'elektrik-haberlesme/watt-saat': {
    needs: ['her aygıtın watt değerini yazan yük listesi', 'zaman tablosu', 'büyük bir kâğıt ya da hesap sayfası', 'cetvel ve renkli kalem'],
    steps: [
      { text: 'Büyük bir kâğıdı düz bir altlığa tuttur, bu güç ile süre çizelgen olacak.', parts: ['kaide', 'pano'] },
      { text: 'Yatay çizgiye saatleri, dikey çizgiye watt (W, aygıtın o anda çektiği güç) değerlerini eşit aralıklarla yaz, köşeye bir toplam kutusu ayır.', parts: ['izgara', 'sayac'] },
      { text: 'Görevin güç sınırını kırmızı yatay bir çizgiyle işaretle.', parts: ['sinir'] },
      { text: 'Hedef enerjiyi veren güç ve süre çiftlerini, yani çarpımı aynı kalanları, noktalarla işaretle.', parts: ['egri'] },
      { text: 'Planını eni saat, boyu watt olan bir dikdörtgen olarak tara: alanı watt-saattir (Wh), sonucu toplam kutusuna yaz.', parts: ['alan'] },
    ],
    check: 'Her yükün watt-saat hesabı yazılı ve dikdörtgenin alanı toplam kutusundaki sayıyla aynı.',
    stop: 'Bu hesap tek başına batarya, sigorta veya şebeke tasarımını doğrulamaz.',
  },
  'elektrik-haberlesme/mesaj': {
    needs: ['iki kişi', 'üç sembollü ortak kod tablosu (iki kopya)', 'numaralı mesaj kartları', 'kalem'],
    steps: [
      { text: 'İki kişi karşılıklı otursun, biri gönderen biri alıcı olsun; ikisine de aynı kod tablosunu (her işaretin anlamını yazan kâğıt) ver.', parts: ['gonderen', 'alici'] },
      { text: 'İki tarafa da numaralı birer sıra hazırla, mesaj parçaları buraya numarasıyla dizilecek.', parts: ['tepsi'] },
      { text: 'Mesajı numaralı kartlara böl, gönderen kartları sırayla ve birer birer iletsin.', parts: ['kartlar', 'hat'] },
      { text: 'Alıcı hemen “aldım” demesin, önce sıra numarasını ve önemli bilgiyi yüksek sesle geri okusun.', parts: ['kapak'] },
      { text: 'Bir parça eksikse alıcı yalnız onun numarasını istesin, gönderen yalnız o kartı yeniden yollasın.', parts: ['tus'] },
    ],
    check: 'Alıcı eksik parçayı numarasıyla bulur, yalnız onu ister ve son kayıt gönderenle eşleşir.',
    stop: 'Hassas sağlık veya kimlik bilgisi için yetkili ve güvenli iletişim kanalı kullan.',
  },
  'elektrik-haberlesme/kesinti': {
    needs: ['elde kalan enerjinin watt-saat değeri', 'yüklerin güç ve süre listesi', 'acil haberleşme planı', 'kâğıt ve kalem'],
    steps: [
      { text: 'Elde kalan enerjiyi watt-saat (Wh, güç çarpı saat) olarak yaz ve kâğıtta eşit küçük kutulara böl.', parts: ['aku'] },
      { text: 'Mutlaka çalışması gereken kritik yükleri gücü ve zorunlu süresiyle listenin başına yaz.', parts: ['telsiz', 'lamba'] },
      { text: 'Bekleyebilecek yükü ayrı bir satıra koy, bütçe yetmezse o kapalı kalacak.', parts: ['ek-lamba'] },
      { text: 'Her yük için güç çarpı süreyi hesapla, kutuları sırayla doldur ve her yükün yanına açık ya da kapalı yaz.', parts: ['kablo', 'anahtar'] },
    ],
    check: 'Kritik yüklerin toplamı bütçeyi aşmaz ve ikinci kişi aynı sayılarla aynı sonucu bulur.',
    stop: 'Gerçek şebekeyi arıza sonrası yetkin ekip dışında yeniden enerjilendirme.',
  },
} satisfies Record<string, BuildGuide>
