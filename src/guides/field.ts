import type { GuidedLesson } from './types'

const n = (x: number) => Math.round(x * 100) / 100
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => n(a + (b - a) * ease(t))
const tr = (value: number) => n(value).toLocaleString('tr-TR', { maximumFractionDigits: 1 })

function lesson(steps: GuidedLesson['steps'], read: (step: number, time: number) => string): GuidedLesson {
  return { steps, reading(position) {
    const value = Math.min(Math.max(0, position), steps.length - 1)
    return read(Math.round(value), value)
  } }
}

const observation = lesson([
  { title: 'İlk izi gör', text: 'Dalın üstündeki çamuru ve kuru otu doğrudan gördüğümüz iz olarak deftere yaz.' },
  { title: 'İkinci dalı incele', text: 'Aynı kıyıda ikinci dala bak. İzin kıyıya göre yüksekliğini karşılaştır.' },
  { title: 'İzleri hizala', text: 'Kesitte iki izi aynı yatay sırada gör. Yükseklik işaretlerini birlikte incele.' },
  { title: 'Yorumu ayrı yaz', text: 'İki iz aynı seviyeye ulaşan su olasılığını destekler. Bu izler taşkının tarihini vermez.' },
], step => ['A dalı: Çamur ve kuru ot.', 'B dalı: Kıyıda ikinci bir iz.', 'İz A ve iz B aynı yükseklikte.', 'Gözlem: iki iz. Yorum: su bu seviyeye çıkmış olabilir.'][step])

const sourceWater = lesson([
  { title: 'Partiyi kaynağında tanı', text: 'Dere kıyısında aldığımız P-07 örneğine kaynak ve saat etiketi ekle. Su berrak görünse de güvenlik için ayrı kayıt tut.' },
  { title: 'İşlem bekleyen kabı ayır', text: 'P-07 etiketini örnekle birlikte aktar. Kullanım tezgâhındaki hazır, güvenilir su başka bir partidir.' },
  { title: 'Yakıt izi görünürse yolu kes', text: 'Bir yağ tabakası görüldüğünde P-07 kabını ayrı bırak. Kullanım noktasına uzanan yol kapanır.' },
  { title: 'Kapalı alternatif kaynağı al', text: 'Güvenilir kaynaktan gelen K-02 kabını kullanım yerine taşı. Kaynağı ve kabın kapalı olduğunu doğrula.' },
], step => ['P-07: kaynak dere. Kullanım kararı verilmedi.', 'P-07: ayrı kap, işlem bekliyor. K-02: ayrı kaynak.', 'P-07: yakıt şüphesi. Kullanım hattı kapalı.', 'K-02: güvenilir kaynak, kapalı kap ve ayrı kullanım.'][step])

const camp = lesson([
  { title: 'Alçak düzlüğü gör', text: 'Barınağın üstten krokideki yerini arazi kesitinde bul. Kuru görünen alçak yol, sağanakta su taşıyabilir.' },
  { title: 'Yağmurdan sonra izle', text: 'Yağmur kabartma kesitte alçak bölgeyi doldurur. İki görünümde de barınağın aynı noktada kaldığını gör.' },
  { title: 'Barınağı yüksek zemine taşı', text: 'Yapıyı yukarıdaki sağlam düzlüğe al. Krokide ve kesitte barınak birlikte yer değiştirir.' },
  { title: 'Kuru çıkışı takip et', text: 'Yüksek sırt çizgisini sonuna kadar izle. Barınak kuru kalsa bile çıkışı sudan geçiyorsa rota yeniden kontrol edilir.' },
], (step, time) => step === 0 && time > 0 ? 'Yağmur suyu alçak güzergâha ulaşıyor.' : step === 2 && time < 2 ? 'Barınak iki görünümde de yüksek zemine doğru ilerliyor.' :
  ['Barınak alçak zeminde. Su yolu bugün kuru.', 'Sağanak alçak yolu ve barınağın yerini etkiliyor.', 'Barınak yükseğe taşındı. Çıkış ayrıca kontrol ediliyor.', 'Barınak ve yüksek sırt çıkışı kuru.'][step])

const night = lesson([
  { title: 'Akşam krokisini aç', text: 'Eski çıkış sığ geçitten ilerliyor. Hava değişmeden önceki rota kesikli çizgiyle kaydedilir.' },
  { title: 'Sağanakta geçidi izle', text: 'Su alçak geçidi kapattığında önceki çıkış kesilir. Barınağın yerinde durması çıkışın açık olduğunu göstermez.' },
  { title: 'Çıkışı sırt yoluna bağla', text: 'Yeni çizgiyi barınaktan yüksek sırta kadar takip et. Eski rotayı karşılaştırmak için defterde sakla.' },
  { title: 'Nöbet notunu oku', text: 'Örnek not yeni çıkışı ve su sayımını aynı vardiyaya bağlar. Sonraki kişi nereden çıkacağını ve kaç litreyi yeniden sayacağını görür.' },
], step => ['Önceki rota: sığ geçit. Örnek su kaydı: 10 L.', 'Yağmur: sığ geçit su altında.', 'Yeni çıkış: yüksek sırt. Önceki rota kesik işaretli.', 'Nöbet notu: sırt yolu, örnek stok 10 L.'][step])

const heat = lesson([
  { title: 'Koşulu oku', text: 'Kuvvetli rüzgârda hava ısıyı taşır. Kuru katman, zeminle doğrudan teması azaltır.' },
  { title: 'Siperle farkı gör', text: 'Rüzgâr siperi ve kuru yalıtım hazır. Rüzgârın izini siperin önünde ve arkasında karşılaştır.' },
  { title: 'Gözetim anını izle', text: 'Bu ayrı örnek sakin, izinli açık alanı temsil eder. Alev yanarken gözetim ve söndürme hazırlığı devam eder.' },
  { title: 'Alev söndü, yüzey sıcak', text: 'Alev görünmüyor. Sıcaklık göstergesi önceki değerden düşmeye başlar ve sıcak bölge hâlâ işaretlidir.' },
  { title: 'Soğumayı doğrula', text: 'Göstergenin ortam değerine yaklaşmasını izle. Gerçekte alan tamamen soğumadan ayrılma ve yerel durma koşullarını uygula.' },
], (step, time) => {
  const level = step < 2 ? 20 : step === 2 ? mix(20, 80, (time - 1.5) / 0.5) : mix(80, 20, (time - 2.5) / 1.5)
  const flame = step === 2
  return `${tr(level)} °C · ${flame ? 'alev gözetiliyor' : level > 20 ? 'alev söndü, yüzey henüz soğumadı' : 'örnekte ortam seviyesi'} · değerler temsilî`
})

const ember = lesson([
  { title: 'Kararmış toza bak', text: 'A örneğinde odun tozu kararmış. Kısa süre görünen duman tek başına köz olduğunu göstermez.' },
  { title: 'Hareket durduktan sonrasını izle', text: 'B örneğinde yükselen bir alev dili var. C örneğinde ise sabit noktada küçük bir parlak bölge kalır.' },
  { title: 'Aynı noktayı yeniden incele', text: 'Durdurma anından iki saniye sonra C örneğinin aynı yeri hâlâ parlıyor. Gözlemde yer ve süre birlikte kaydedilir.' },
  { title: 'Son görülen anı kaydet', text: 'Bu temsilde parlaklık azalır. Kayıt, yükselen alevi, duran köz izini ve tek başına görülen dumanı ayırır.' },
], (step, time) => `${tr(Math.max(0, (time - 1) * 2))} sn · A: duman ve kararmış toz · B: yükselen alev · C: aynı noktada ${step === 3 ? 'zayıflayan' : 'süren'} parlaklık`)

const stock = lesson([
  { title: 'İlk miktarı kaydet', text: 'Ölçekli kapta başlangıçta 12 L var. Aynı birimi defterin bütün sütunlarında kullan.' },
  { title: 'Girişi ekle', text: 'Ayrı kaptaki 4 L depoya eriştiğinde defterin girişini yaz. Başlangıç ile giriş birlikte 16 L eder.' },
  { title: 'Kullanımı düş', text: 'Kullanılan 6 L çıkış sütununa girdi. Hesaplanan kalan 10 L. Kap ve defter birlikte değişir.' },
  { title: 'Fiziksel sayımı karşılaştır', text: 'İlk okumada 9 L yazıldı. Defter hesabı 10 L kaldığı için ölçeği ve satırları yeniden kontrol et.' },
  { title: 'Yeniden say ve devret', text: 'Yeniden okumada 10 L bulundu. Başlangıç, giriş, kullanım ve güncel sayım ikinci kişiye aktarılır.' },
], (step, time) => {
  const intake = mix(0, 4, time)
  const output = mix(0, 6, time - 1)
  const total = n(12 + intake - output)
  const physical = step === 3 ? 9 : total
  return `12 L + ${tr(intake)} L − ${tr(output)} L = ${tr(total)} L · sayım ${tr(physical)} L · fark ${tr(physical - total)} L`
})

const trial = lesson([
  { title: 'İki eş alanı başlat', text: 'Aynı tohum partisi ve aynı su hacmiyle iki küçük parsel oluştur. Nem sayıları bu ders için seçilmiş örnek ölçümlerdir.' },
  { title: 'Yalnız birinin örtüsünü değiştir', text: 'B parselinde örtüyü kapat. Tohum ve sulama eşit kaldığında örtü tek değişken olur.' },
  { title: 'Aynı günde oku', text: 'İki parseli üçüncü günde birlikte durdur. Örnek ölçümlerde A yüzde 31, B yüzde 38 nem gösterir.' },
  { title: 'İkinci koşul değişince ayır', text: 'B parseline ayrıca farklı miktarda su verirsen iki değişken birden değişir. Nem farkını yalnız örtüye bağlayamazsın.' },
], (step, time) => {
  const day = step === 0 ? 1 : Math.round(mix(1, 3, time - 1))
  const a = Math.round(mix(43, 31, (day - 1) / 2))
  const b = step === 3 ? 44 : Math.round(mix(43, 38, (day - 1) / 2))
  return `${day}. gün · A %${a} · B %${b} · ${step === 0 ? 'başlangıç eşit' : step === 3 ? 'örtü ve su farklı' : 'yalnız örtü farklı'} · örnek ölçümler`
})

const germination = lesson([
  { title: 'Boş tepsiyi gör', text: 'Hiç tohum ekilmediyse oran tanımsızdır. Yüzde hesabının paydasında ekilen tohum sayısı yer alır.' },
  { title: 'Yirmi tohumu yerleştir', text: 'Her hücre bir tohumu taşır. Aynı konumlarda çıkış gözlenecek.' },
  { title: 'Çıkan fideleri işaretle', text: 'İlk sayımda sekiz hücrede fide gözlenir. Çıkış sayısı çimlenen hücrelerin toplamıdır.' },
  { title: 'On dört fideyi say', text: 'Yirmi tohumdan on dört fide çıktı. 14 ÷ 20 × 100 hesabı yüzde 70 verir.' },
  { title: 'Bir işareti geri al', text: 'Son işaret kaldırıldı. Aynı 20 tohum sayısı korunurken 13/20, yüzde 65 olur. Önceki evreye dönebilirsin.' },
], (step, time) => {
  const seeds = time < 1 ? Math.floor(time * 20) : 20
  const shoots = time < 1 ? 0 : time < 2 ? Math.floor((time - 1) * 8) : time < 3 ? 8 + Math.floor((time - 2) * 6) : step === 4 ? 13 : 14
  return seeds ? `${shoots} / ${seeds} · çıkış %${tr(shoots * 100 / seeds)}` : '0 ekim · çıkış oranı tanımsız'
})

const lot = lesson([
  { title: 'Hasatta parti oluştur', text: 'H-12 tüketim partisiyle H-15 tohumluk partisine ayrı hasat günü ve izlenebilir işaret ver.' },
  { title: 'Ayrı raflara taşı', text: 'H-12 alt, H-15 üst rafta durur. Kutu yer değiştirirken parti işaretini korur.' },
  { title: 'Tohumluk kutusunu aç', text: 'H-15 seçildi. Kutunun arkasındaki kayıt 15 Ağustos hasadına ve sıradaki nem kontrolüne bağlanır.' },
  { title: 'Diğer partiyi karşılaştır', text: 'H-12 açıldığında kendi hasat tarihi ve sonraki kontrol okunur. H-15’in kaydı aynı kimlikte kalır.' },
], (step, time) => step === 1 && time < 1 ? 'H-12 ve H-15, aynı etiketlerle depo raflarına taşınıyor.' :
  ['H-12: 12 Ağustos, tüketim · H-15: 15 Ağustos, tohumluk', 'H-12 alt rafta · H-15 üst rafta', 'H-15 açıldı · hasat 15 Ağustos · sonraki kontrol nem', 'H-12 açıldı · hasat 12 Ağustos · sonraki kontrol kutu ve etiket'][step])

const harvest = lesson([
  { title: 'Kırk kilogramı tart', text: 'Hasat örneğinde toplam 40 kg var. Bu miktar tohumluk, kayıp ve tüketim kefeleri arasında aktarılacak.' },
  { title: 'Altı kilogramı tohumluğa ayır', text: 'Tohumluk kefesi 6 kg olur. Tohumluk ile kalan payın toplamı 40 kg’da kalır.' },
  { title: 'Dört kilogram kaybı kaydet', text: 'Kayıp kefesine 4 kg geçer. Tohumluk için ayrılan 6 kg aynı kalır.' },
  { title: 'Tüketim payını doğrula', text: 'Kalan 30 kg tüketim kefesinde. Tohumluk, kayıp ve tüketim yine toplam 40 kg eder.' },
], (_, time) => {
  const seed = Math.round(10 * mix(0, 6, time)) / 10
  const loss = Math.round(10 * mix(0, 4, time - 1)) / 10
  const food = n(40 - seed - loss)
  return `Tohumluk ${tr(seed)} kg · kayıp ${tr(loss)} kg · tüketim ${tr(food)} kg · toplam 40 kg`
})

export const fieldGuides: Record<string, GuidedLesson> = {
  'ilk-72-saat/gozlem': observation,
  'ilk-72-saat/su': sourceWater,
  'ilk-72-saat/barinak': camp,
  'ilk-72-saat/ates': heat,
  'ilk-72-saat/surtnme': ember,
  'ilk-72-saat/stok': stock,
  'ilk-72-saat/ilk-gece': night,
  'gida-depo/toprak': trial,
  'gida-depo/cikis-orani': germination,
  'gida-depo/parti': lot,
  'gida-depo/stok-ve-tohum': harvest,
}
