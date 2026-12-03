interface ChapterRoute {
  prerequisites: string[]
  result: string
  upkeep: string
}

export const curriculum: Record<string, ChapterRoute> = {
  'ilk-72-saat': { prerequisites: [], result: 'Sağanakta da kullanılabilen bir kamp krokisi ve güncel su stoku.', upkeep: 'Yağmurdan sonra çıkışı ve kapları kontrol et, değişikliği nöbet kaydına yaz.' },
  'ortak-olcu': { prerequisites: ['ilk-72-saat'], result: 'Bir başkasının da kullanabileceği ortak ölçü ve birbirine uyan parçalar.', upkeep: 'Ölçüyü referans parçayla karşılaştır, sapmayı kaydet.' },
  'gida-depo': { prerequisites: ['ilk-72-saat', 'ortak-olcu'], result: 'Ölçülen bir ekim denemesi ve gelecek ekim için ayrılmış tohum.', upkeep: 'Stok partilerini ve depodaki değişimleri düzenli kontrol et.' },
  'cark-makine': { prerequisites: ['ortak-olcu'], result: 'Hizası ve aktarma oranı sınanabilen bir mekanik düzenek.', upkeep: 'Gevşeme, hizasızlık ve aşınmayı ayrı ayrı kontrol et.' },
  'atolye-su-gucu': { prerequisites: ['cark-makine'], result: 'Ölçülen su gücüne göre seçilebilen bir mekanik iş ve bakım sırası.', upkeep: 'Akış değiştiğinde düzenek ile su hizmetini yeniden kontrol et.' },
  'elektrik-haberlesme': { prerequisites: ['atolye-su-gucu'], result: 'Enerji tüketimi ölçülebilen kritik yük planı ve doğrulanmış mesaj.', upkeep: 'Kritik yük sürelerini ve teslim alınan mesajı yeniden doğrula.' },
  'bilim-optik': { prerequisites: ['ortak-olcu'], result: 'Bir başkasının tekrar edebildiği deney ve ölçülebilir optik sonuç.', upkeep: 'Deney koşullarını, ölçüyü ve sonucu birlikte kaydet.' },
  'dijital-sistemler': { prerequisites: ['elektrik-haberlesme'], result: 'Mantık, bellek ve talimatı bağlayan bir model ve geri getirilebilir arşiv.', upkeep: 'Arşivi başka bir ortamda açıp okunabilirliğini sınamayı tekrarla.' },
  'ileri-uretim': { prerequisites: ['bilim-optik', 'dijital-sistemler'], result: 'Üretim adımlarının ölçümü, doğrulanmış model çıktısı ve devir kaydı.', upkeep: 'Sistemi başka bir ekiple yeniden çalıştır ve kontrol kaydını güncelle.' },
}

export const nextRoutes = (chapterId: string) => Object.keys(curriculum).filter(id => curriculum[id].prerequisites.includes(chapterId))
