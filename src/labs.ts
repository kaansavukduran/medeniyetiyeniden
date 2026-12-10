export interface Dial {
  label: string
  unit: string
  min: number
  max: number
  value: number
  step?: number
  options?: string[]
}

/** A short challenge on top of the bench. `met` and `hint` receive the control values, followed by the stored bit when the bench has `memory`. */
export interface Quest {
  /** One imperative sentence shown above the model. */
  task: string
  met: (values: number[]) => boolean
  /** One sentence naming the principle, shown on success. */
  praise: string
  /** Directional nudge for the current state. */
  hint?: (values: number[]) => string | undefined
  /** Quest starting values when they differ from the worked example. Must not satisfy `met`. */
  start?: number[]
  /** A known solution, used by the tests and by a possible "Göster" assist. */
  solution: number[]
  /** Read-out while the quest is open: the consequence in the model without the worked formula. Defaults to `reading`. */
  live?: (values: number[]) => string
  /** Controls that are givens of the task. They keep their start value and cannot be changed while the quest is open. */
  lock?: number[]
  /** Locked controls whose value would give the answer away. They are hidden while the quest is open. */
  hide?: number[]
}

export interface Bench {
  title: string
  controls: Dial[]
  reading: (values: number[]) => string
  saveStock?: (values: number[]) => number
  /** Small helper state, e.g. a memory cell. Its value is appended to the values passed to `reading`, `met`, `hint` and `live`. Starts at 0. */
  memory?: (values: number[], stored: number) => number
  /** Controls the reader sets by pressing parts of the model itself (branches, a shaft coupling). Their form control is not shown. */
  inModel?: number[]
  quest: Quest
}

export const format = (value: number) => value.toLocaleString('tr-TR', { maximumFractionDigits: 2 })
const dial = (label: string, unit: string, min: number, max: number, value: number, step?: number): Dial =>
  ({ label, unit, min, max, value, step })
const toggle = (label: string, value = 0) => dial(label, '', 0, 1, value)
const steps = (label: string, options: string[], value = 0): Dial =>
  ({ ...dial(label, '', 0, options.length - 1, value), options })
const amount = (value: number, unit: string) => format(value) + ' ' + unit
const signed = (value: number) => (value > 0 ? '+' : value < 0 ? '−' : '') + format(Math.abs(value))
const near = (first: number, second: number) => Math.abs(first - second) < 1e-9
const same = (values: number[], target: number[]) => target.every((value, index) => values[index] === value)
const list = (items: string[]) => items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' ve ' + items[items.length - 1]
const capital = (text: string) => text.charAt(0).toLocaleUpperCase('tr-TR') + text.slice(1)
const remaining = ([start, added, used]: number[]) => start + added - used

const embers = [
  'A örneğinde odun tozu kararmış. Sürtünme durunca kızaran bir bölge görünmüyor.',
  'B örneğinde turuncu bir dil yukarı yükseliyor ve şekil değiştiriyor.',
  'C örneğinde küçük kızıl bir bölge sürtünme durduktan sonra da parlıyor.',
]
const emberRecords = ['Kararmış toz, köz yok', 'Köz', 'Alev']
const emberTruth = [0, 2, 1]
const gauge = ([speed, load, cable]: number[]) => speed * (load ? .7 : 1) * (cable ? .85 : 1)
export const image = (object: number) => 15 * object / (object - 15)
const program = ['EKLE 2', 'EKLE 3', 'EKLE 4', 'DUR']
export const run = (slots: number[]) => {
  let register = 0
  const trace = [register]
  let halt = -1
  for (const [index, slot] of slots.entries()) {
    if (slot === 3) { halt = index + 1; trace.push(register); break }
    register += slot + 2
    trace.push(register)
  }
  return { register, trace, halt }
}
const handoverSteps = ['Kaydı oku', 'Yedeği geri yükle', 'Başlangıç sırasını izle']
function handoverIssue([first, second, third, present]: number[]) {
  const order = [first, second, third]
  const missing = [0, 1, 2].filter(step => !order.includes(step))
  if (missing.length) return '‘' + handoverSteps[missing[0]] + '’ adımı sırada yok. Bir adım iki kez yazılmış.'
  if (order.indexOf(2) < order.indexOf(1)) return 'Ekip başlangıca geçti ama yedeğin okunabildiği doğrulanmadı. Arıza olursa dönülecek kopya belirsiz.'
  if (order.indexOf(1) < order.indexOf(0)) return 'Yedek geri yüklendi ama hangi sürümün devralındığı okunmadı. Yedeğin doğru sürüm olduğunu bilemezsin.'
  if (present) return 'Sıra doğru. Eski sorumlu yanında, ekibin tek başına tekrar edebildiği henüz görülmedi.'
  return ''
}
const jigMark = ([flipped, gap, turned]: number[]) => {
  const fromLeft = flipped ? 28 - gap : 12 + gap
  return turned ? 40 - fromLeft : fromLeft
}

export const benches = {
  observation: {
    title: 'Saha defteri',
    controls: [
      steps('Gözlem satırı', ['Su buraya kadar yükseldi', 'Dalda çamur ve kuru ot var', 'Taşkın dün gece oldu'], 1),
      steps('Yorum satırı', ['Burada kesin taşkın oldu', 'Su bu yüksekliğe ulaşmış olabilir', 'Dalda çamur ve kuru ot var'], 1),
      toggle('İkinci daldaki izi incele'),
    ],
    inModel: [2],
    reading: ([seen, meaning, other]) => [
      'Gözlem satırında bir açıklama var. Okuyan kişi dalda neyi göreceğini bilemiyor.',
      'Gözlem satırı yalnız görüleni yazıyor. Bir başkası aynı dalı bulup kontrol edebilir.',
      'Gözlem satırında bir tarih var. Bu izlerden tarih çıkaramazsın.',
    ][seen] + ' ' + [
      'Yorum kesin yazılmış. Tek bir iz bunu kanıtlamaz.',
      'Yorum bir olasılık olarak yazılmış.',
      'Yorum satırında gözlem tekrar ediliyor. Açıklama eksik.',
    ][meaning] + ' ' + (other ? 'İkinci dalda aynı hizada birikinti var. Bu iz yorumu destekliyor.' : 'İkinci dal henüz incelenmedi.'),
    quest: {
      task: 'Gözlemi ve yorumu deftere ayrı yaz. Yorumu sınamak için ikinci dalı da incele.',
      start: [0, 0, 0],
      solution: [1, 1, 1],
      met: values => same(values, [1, 1, 1]),
      praise: 'Gözlem görüleni, yorum olası açıklamayı taşıyor. İkinci iz yorumu kanıtla destekledi.',
      hint: ([seen, meaning, other]) => seen !== 1 ? 'Gözlem satırına yalnız gözle görülebilen şeyi yaz.'
        : meaning === 0 ? 'Tek bir iz kesinlik vermez. Yorumu olasılık olarak yaz.'
        : meaning === 2 ? 'Yorum satırı bir açıklama ister. Gözlemi tekrar etme.'
        : !other ? 'Yorumu sınamak için modeldeki ikinci dala dokun ve izini incele.' : undefined,
    },
  },
  water: {
    title: 'Su kaplarını ayır',
    controls: [toggle('Kıyıda yakıt izi'), toggle('İçme suyu kabı kapalı', 1),
      steps('Dere suyu', ['İçme kabına dök', 'Ayrı kaba al, işleme bırak', 'Kullanma, başka kaynak ara'], 1)],
    reading: ([fuel, lid, creek]) => [
      'Dere suyu içme kabına karıştı. Temiz su da artık güvenilir değil. ',
      fuel ? 'Yakıt izli su ayrı kapta duruyor ama işlemle güvenli hale gelmeyebilir. ' : 'Dere suyu işlem bekleyen su olarak ayrı kapta duruyor. ',
      fuel ? 'Yakıt izli su kullanılmıyor. Güvenilir başka bir kaynak aranıyor. ' : 'Dere suyu bırakıldı. İz yokken ayrı kapta işleme alınabilirdi. ',
    ][creek] + (lid ? 'Kapalı içme suyu kabı taşıma sırasında korunuyor.' : 'Kap açık. Taşıma sırasında temiz su yeniden kirlenebilir.'),
    quest: {
      task: 'Kıyıda yakıt izi var. İçme suyunu taşıma boyunca koru ve dere suyu için karar ver.',
      start: [1, 0, 0],
      lock: [0],
      solution: [1, 1, 2],
      met: ([fuel, lid, creek]) => !!fuel && !!lid && creek === 2,
      praise: 'Yakıt izli suyu kullanmadın ve kapalı kap temiz suyu korudu. Kaynak ve saklama ayrı kararlardır.',
      hint: ([, lid, creek]) => creek === 0 ? 'Dere suyunu içme kabına dökme. Temiz su da kirlenir.'
        : creek === 1 ? 'Ayrı kap yetmez. Yakıt izi işlemle giderilemeyebilir.'
        : !lid ? 'İçme suyu kabı açık. Taşımadan önce kapat.' : undefined,
    },
  },
  fire: {
    title: 'Isınma koşullarını karşılaştır',
    controls: [toggle('Rüzgâr kuvvetli'), toggle('Kuru yalıtım serildi', 1), toggle('Rüzgâr siperi kuruldu'), toggle('Ateş yakıldı')],
    reading: ([wind, dry, shield, fire]) => (fire ? (wind ? 'Rüzgâr kıvılcımları kuru otlara taşıyor. Ateşi söndür. ' : 'Ateş izinli dış alanda, gözetim ve söndürme hazırlığıyla değerlendirilebilir. ') : '') +
      (dry ? 'Kuru katman zeminden ısı kaybını azaltıyor. ' : 'Zemin ısıyı çekiyor, kuru katman yok. ') +
      (shield ? 'Siper rüzgârın taşıdığı ısıyı azaltıyor.' : wind ? 'Rüzgâr vücut ısısını hızla taşıyor.' : 'Rüzgâr hafif.'),
    quest: {
      task: 'Rüzgâr kuvvetli. Ateş yakmadan ısı kaybını azalt.',
      start: [1, 0, 0, 1],
      lock: [0],
      solution: [1, 1, 1, 0],
      met: values => same(values, [1, 1, 1, 0]),
      praise: 'Kuru katman ve siper, rüzgârda kıvılcım riski olmadan ısı kaybını azalttı. Isı önce hazırlıkla tutulur.',
      hint: ([, dry, shield, fire]) => fire ? 'Kuvvetli rüzgârda ateş kıvılcım taşır. Önce ateşi söndür.'
        : !dry ? 'Zemin ısıyı çekiyor. Altına kuru bir katman ser.'
        : !shield ? 'Rüzgâr ısıyı taşımaya devam ediyor. Bir siper kur.' : undefined,
    },
  },
  ember: {
    title: 'Köz ile alevi ayırt et',
    controls: [steps('İncelediğin örnek', ['A örneği', 'B örneği', 'C örneği'], 1), steps('Defter kaydı', emberRecords, 2)],
    reading: ([sample, record]) => embers[sample] + ' Kayıt · ' + emberRecords[record] + '. ' +
      (emberTruth[sample] === record ? 'Kayıt gözlemle uyuşuyor.' : 'Kayıt bu gözlemle uyuşmuyor.'),
    quest: {
      task: 'Sürtünme durdu. Üç örnekten közü bul ve deftere doğru kaydı yaz.',
      start: [0, 1],
      solution: [2, 1],
      met: ([sample, record]) => sample === 2 && record === 1,
      live: ([sample, record]) => embers[sample] + ' Kayıt · ' + emberRecords[record] + '.',
      praise: 'Köz, sürtünme durduktan sonra da kendi kendine parlayan küçük kızıl bölgedir. Alevden ve kararmış tozdan böyle ayrılır.',
      hint: ([sample, record]) => sample === 0 ? 'A örneğinde kızaran bölge yok. Sürtünme durunca kendi kendine parlayan örneği ara.'
        : sample === 1 ? 'B örneğindeki yükselen dil alevdir. Közü alevden önceki evrede ara.'
        : record !== 1 ? 'C örneğindeki kızıl bölge yükselmiyor ve kendi kendine parlıyor. Bu evrenin adını seç.' : undefined,
    },
  },
  stock: {
    title: 'Su defteri', controls: [dial('Başlangıç', 'L', 0, 30, 12), dial('Eklenen', 'L', 0, 20, 4), dial('Kullanılan', 'L', 0, 50, 3)],
    reading: (values) => values[0] + ' + ' + values[1] + ' − ' + values[2] + ' = ' + amount(remaining(values), 'L') +
      (remaining(values) < 0 ? '. Kullanım, kayıtlı miktarı aşmış. Giriş ve çıkış kayıtlarını yeniden say.' : ' güvenli su kaldı.'),
    saveStock: remaining,
    quest: {
      task: 'Akşam kapta 10 L ölçtün. Kullanılan suyu deftere, kayıt ölçümle uyuşacak biçimde gir.',
      start: [12, 4, 0],
      lock: [0, 1],
      solution: [12, 4, 6],
      met: values => same(values, [12, 4, 6]),
      live: ([start, added, used]) => 'Defter · başlangıç ' + start + ' L, eklenen ' + added + ' L, kullanılan ' + used + ' L. Kapta 10 L ölçüldü.',
      praise: 'Başlangıç + giriş − çıkış = kalan. 12 + 4 − 6 = 10 L, defter ölçümle uyuştu.',
      hint: values => {
        const left = remaining(values)
        return left > 10 ? 'Defter ' + left + ' L diyor, kapta 10 L var. Kullanılan su eksik yazılmış.'
          : left < 10 ? 'Defter ' + left + ' L diyor, kapta 10 L var. Kullanılan su fazla yazılmış.' : undefined
      },
    },
  },
  area: {
    title: 'Dikdörtgeni ölç', controls: [dial('Uzunluk', 'm', 1, 8, 4), dial('Genişlik', 'm', 1, 8, 3)],
    reading: ([a, b]) => amount(a,'m') + ' × ' + amount(b,'m') + ' = ' + amount(a * b, 'm²') + '. Kareleri satır satır sayarak sonucu görebilirsin.',
    quest: {
      task: 'Uzunluğu genişliğinden büyük, tam 18 m² bir alan kur.',
      solution: [6, 3],
      met: ([a, b]) => a * b === 18 && a > b,
      live: ([a, b]) => amount(a, 'm') + ' uzunluk, ' + amount(b, 'm') + ' genişlik. Her kare 1 m².',
      praise: 'Alan uzunluk × genişliktir. 6 m × 3 m = 18 m², yani 18 kare.',
      hint: ([a, b]) => a * b < 18 ? 'Alan ' + amount(a * b, 'm²') + ', hedefin altında. Bir kenarı uzat.'
        : a * b > 18 ? 'Alan ' + amount(a * b, 'm²') + ', hedefin üstünde. Bir kenarı kısalt.'
        : a <= b ? '18 m² doğru. Uzunluk genişlikten büyük olsun.' : undefined,
    },
  },
  fit: {
    title: 'Parçaları mastara oturt', controls: [dial('Birinci parça', 'mm', 12, 32, 22), dial('İkinci parça', 'mm', 12, 32, 24)],
    reading: (values) => values.map((width, index) => (index ? 'İkinci' : 'Birinci') + ' parça ' + amount(width, 'mm') + '. ' +
      (width > 22 ? amount(width - 22, 'mm') + ' fazlalık yuvaya girmeyi engelliyor.' : width < 21 ? amount(22 - width, 'mm') + ' boşluk parçanın oynamasına izin veriyor.' : 'Yuvaya oturuyor.')).join(' ') +
      ' Yuva 22 mm, kabul aralığı 0–1 mm.',
    quest: {
      task: 'İki parçayı da aynı mastara oturt. Yuvada en fazla 1 mm boşluk kalsın.',
      start: [27, 16],
      solution: [22, 21],
      met: values => values.every(width => width >= 21 && width <= 22),
      live: values => values.map((width, index) => (index ? 'İkinci' : 'Birinci') + ' parça ' +
        (width > 22 ? 'yuvaya girmiyor, kenarı mastara takılıyor.' : width < 21 ? 'yuvada oynuyor.' : 'yuvaya oturuyor.')).join(' '),
      praise: 'İki parça da aynı kabul aralığında. İlk parçanın oturması ikincisini garanti etmedi, ikisini ayrı sınadın.',
      hint: values => {
        const index = values.findIndex(width => width < 21 || width > 22)
        if (index < 0) return
        const name = index ? 'İkinci' : 'Birinci'
        return values[index] > 22 ? name + ' parça yuvadan geniş. Daha ince yap.' : name + ' parça yuvada oynuyor. Daha geniş yap.'
      },
    },
  },
  field: {
    title: 'İki küçük parsel',
    controls: [toggle('İkinci parsele örtü ekle', 1), toggle('İkinci parsele farklı miktarda su ver'), toggle('İkinci parselde başka tohum partisi')],
    reading: ([cover, water, seed]) => {
      const changed = [cover && 'örtü', water && 'su miktarı', seed && 'tohum partisi'].filter((item): item is string => !!item)
      return !changed.length ? 'Koşullar aynı. Bu düzen doğal farklılığı gözlemek için bir başlangıç sağlar.'
        : changed.length === 1 ? capital(changed[0]) + ' tek fark. Gözlenen değişimi buna bağlayabilirsin.'
        : 'İkinci parselde ' + list(changed) + ' farklı. Gözlenen farkı tek bir nedene bağlayamazsın.'
    },
    quest: {
      task: 'Bu kez suyun etkisini sına. İki parsel arasında tek fark su miktarı olsun.',
      start: [1, 1, 1],
      solution: [0, 1, 0],
      met: values => same(values, [0, 1, 0]),
      praise: 'Yalnız su farklı. İki parsel arasındaki değişim artık su miktarıyla karşılaştırılabilir.',
      hint: ([cover, water, seed]) => !water ? 'Suyun etkisini görmek için ikinci parsele farklı miktarda su ver.'
        : cover ? 'Örtü de farklı. Suyun etkisini örtününkünden ayıramazsın.'
        : seed ? 'Tohum partisi de farklı. İki parselde aynı partiyi kullan.' : undefined,
    },
  },
  germination: {
    title: 'Çıkış oranını hesapla', controls: [dial('Ekilen tohum', 'adet', 1, 30, 20), dial('Çıkan fide', 'adet', 0, 30, 14)],
    reading: ([seed, emerged]) => emerged > seed ? 'Fide sayısı bu partideki tohum sayısını aşıyor. Sayımı veya parti sınırını yeniden gözden geçir.'
      : emerged + ' ÷ ' + seed + ' × 100 = %' + format(emerged / seed * 100) + ' çıkış.',
    quest: {
      task: '%40 çıkış oranı veren bir kayıt kur. Ekilen tohum 10’dan fazla olsun.',
      solution: [20, 8],
      met: ([seed, emerged]) => seed > 10 && emerged <= seed && emerged * 100 === 40 * seed,
      live: ([seed, emerged]) => emerged > seed ? 'Fide sayısı tohum sayısını aşıyor. Sayımı yeniden gözden geçir.' : seed + ' tohumdan ' + emerged + ' fide çıktı.',
      praise: 'Çıkış oranı çıkan ÷ ekilen × 100. %40 için her 5 tohumdan 2 fide çıkmalı.',
      hint: ([seed, emerged]) => {
        if (emerged > seed) return 'Çıkan fide ekilen tohumdan fazla olamaz.'
        if (seed <= 10) return 'Ekilen tohum 10’dan fazla olsun.'
        const rate = emerged / seed * 100
        return rate > 40 ? 'Çıkış %' + format(rate) + ', hedefin üstünde. Ekilen tohuma göre daha az fide say.'
          : rate < 40 ? 'Çıkış %' + format(rate) + ', hedefin altında. Ekilen tohuma göre daha çok fide say.' : undefined
      },
    },
  },
  harvest: {
    title: 'Hasat defteri', controls: [dial('Toplam hasat', 'kg', 0, 80, 40), dial('Tohumluk', 'kg', 0, 30, 6), dial('Kayıp', 'kg', 0, 30, 4)],
    reading: ([total, seed, loss]) => total + ' − ' + seed + ' − ' + loss + ' = ' + amount(total - seed - loss,'kg') +
      (total < seed + loss ? '. Ayrılan miktar toplamı aşıyor.' : ' tüketime ayrılabilir.'),
    quest: {
      task: 'Hasat 45 kg, kayıp 5 kg. Tüketime en az 30 kg bırakarak en çok tohumluğu ayır.',
      start: [45, 0, 5],
      lock: [0, 2],
      solution: [45, 10, 5],
      met: values => same(values, [45, 10, 5]),
      live: ([total, seed, loss]) => 'Hasat ' + total + ' kg. Ayrılan · tohumluk ' + seed + ' kg, kayıp ' + loss + ' kg.',
      praise: 'Toplam − tohumluk − kayıp = tüketim. 45 − 10 − 5 = 30 kg, fazlası tohumluğa gitti.',
      hint: ([total, seed, loss]) => {
        const food = total - seed - loss
        return food < 30 ? 'Tüketime ' + food + ' kg kaldı, 30 kg’ın altında. Tohumluğu azalt.'
          : food > 30 ? 'Tüketime ' + food + ' kg kaldı. Daha fazla tohumluk ayırabilirsin.' : undefined
      },
    },
  },
  lever: {
    title: 'Kaldıracın iki kolu',
    controls: [dial('Yük', 'N', 1, 12, 6), dial('Yükün kolu', 'cm', 1, 8, 2), dial('Kuvvet kolu', 'cm', 1, 8, 4), dial('Uygulanan kuvvet', 'N', 1, 12, 3)],
    reading: ([load, left, right, force]) => 'Yük momenti ' + load + ' × ' + left + ' = ' + amount(load * left, 'N·cm') + ', kuvvet momenti ' + force + ' × ' + right + ' = ' + amount(force * right, 'N·cm') + '. ' +
      (load * left === force * right ? 'Momentler eşit, kol dengede.' : load * left > force * right ? 'Yük tarafı ağır basıyor.' : 'Kuvvet tarafı ağır basıyor.'),
    quest: {
      task: '9 N yükü yalnız 3 N kuvvetle dengele.',
      start: [9, 2, 4, 3],
      lock: [0, 3],
      solution: [9, 2, 6, 3],
      met: ([load, left, right, force]) => load === 9 && force === 3 && load * left === force * right,
      live: ([load, left, right, force]) => load * left === force * right ? 'Kol yatay duruyor.' : load * left > force * right ? 'Yük tarafı aşağı iniyor.' : 'Kuvvet tarafı aşağı iniyor.',
      praise: 'Yük × kolu = kuvvet × kolu. Kuvvet yükün üçte biriyse kolu üç kat uzun olmalı.',
      hint: ([load, left, right, force]) => load * left > force * right ? 'Yük tarafı ağır basıyor. Kuvvet kolunu uzat ya da yükü desteğe yaklaştır.'
        : load * left < force * right ? 'Kuvvet tarafı ağır basıyor. Kuvvet kolunu kısalt ya da yükü desteğe uzaklaştır.' : undefined,
    },
  },
  alignment: {
    title: 'Yatak yüksekliğini değiştir', controls: [dial('Birinci yatak', 'mm', 12, 24, 18), dial('İkinci yatak', 'mm', 12, 24, 18)],
    reading: ([first, second]) => first === second ? 'İki yatak ' + amount(first, 'mm') + '. Mil yatay ve iki destekle aynı hizada.'
      : 'İkinci yatak ' + amount(Math.abs(second - first),'mm') + (second > first ? ' yüksek. Mil sağa doğru yükseliyor.' : ' alçak. Mil sağa doğru alçalıyor.'),
    quest: {
      task: 'Birinci yatağın altına 4 mm altlık kondu. İkinci yatağı ona hizala.',
      start: [22, 15],
      lock: [0],
      solution: [22, 22],
      met: ([first, second]) => first === 22 && second === 22,
      live: ([first, second]) => first === second ? 'Mil yatay. Çark gövdeye değmeden dönüyor.'
        : second > first ? 'Mil sağa doğru yükseliyor. Çarkın kenarı gövdeye sürtüyor.' : 'Mil sağa doğru alçalıyor. Çarkın kenarı gövdeye sürtüyor.',
      praise: 'İki yatak aynı yükseklikte, mil tek eksende. Hizayı tek bir ölçü değil iki yatağın farkı belirler.',
      hint: ([first, second]) => second < first ? 'Mil sağa doğru alçalıyor. İkinci yatağı yükselt.'
        : second > first ? 'Mil sağa doğru yükseliyor. İkinci yatağı alçalt.' : undefined,
    },
  },
  gears: {
    title: 'Dişli çiftini çevir', controls: [dial('Giriş çarkı', 'diş', 8, 24, 12, 2), dial('Çıkış çarkı', 'diş', 12, 32, 24, 2), dial('Giriş dönüşü', 'tur', 0, 12, 6, .25)],
    reading: ([input, output, turns]) => format(turns) + ' × ' + input + ' ÷ ' + output + ' = ' + amount(turns * input / output,'tur') + '. Çıkış çarkı ters yönde döner.',
    quest: {
      task: 'Çıkış çarkını tam 4 tura getir. Giriş çarkı 16 dişli olsun.',
      solution: [16, 24, 6],
      met: ([input, output, turns]) => input === 16 && near(turns * input / output, 4),
      live: ([input, output, turns]) => input + ' dişli giriş ' + format(turns) + ' tur döndü, ' + output + ' dişli çıkış ters yönde dönüyor. Çıkıştaki işareti say.',
      praise: 'Çıkış turu = giriş turu × giriş dişi ÷ çıkış dişi. Diş oranı aktarılan turu belirler.',
      hint: ([input, output, turns]) => {
        if (input !== 16) return 'Giriş çarkını 16 dişliye getir.'
        const out = turns * input / output
        return out < 4 ? 'Çıkış ' + format(out) + ' tur döndü. Girişi daha çok çevir ya da daha küçük bir çıkış çarkı seç.'
          : out > 4 ? 'Çıkış ' + format(out) + ' tur döndü. Girişi daha az çevir ya da daha büyük bir çıkış çarkı seç.' : undefined
      },
    },
  },
  flow: {
    title: 'Hacim ve süreyi değiştir', controls: [dial('Toplanan su', 'L', 0, 20, 6), dial('Süre', 's', 5, 60, 30, 5)],
    reading: ([litres, seconds]) => litres + ' ÷ ' + seconds + ' = ' + amount(litres / seconds,'L/s') + '. Düşü için yükseklik farkını ayrıca ölç.',
    quest: {
      task: 'Debisi 0,4 L/s olan bir ölçüm kur. Ölçüm en az 20 saniye sürsün.',
      solution: [8, 20],
      met: ([litres, seconds]) => seconds >= 20 && litres * 10 === seconds * 4,
      live: ([litres, seconds]) => amount(litres, 'L') + ' su ' + seconds + ' saniyede toplandı.',
      praise: 'Debi = hacim ÷ süre. 0,4 L/s, her 10 saniyede 4 L demektir.',
      hint: ([litres, seconds]) => seconds < 20 ? 'Ölçüm 20 saniyeden kısa. Kısa ölçümde küçük bir sayım hatası debiyi çok değiştirir.'
        : litres / seconds > .4 ? 'Debi ' + amount(litres / seconds, 'L/s') + ', hedefin üstünde. Aynı sürede daha az su toplanmalı.'
        : litres / seconds < .4 ? 'Debi ' + amount(litres / seconds, 'L/s') + ', hedefin altında. Aynı sürede daha çok su toplanmalı.' : undefined,
    },
  },
  wheel: {
    title: 'Su çarkından yüke',
    controls: [dial('Akış', 'L/s', 0, 8, 3), toggle('Mil bağlı', 1), steps('Aktarım', ['Doğrudan mil', 'Jeneratör ve kablo']), steps('Yük', ['Değirmen taşı', 'Lamba'])],
    inModel: [1],
    reading: ([flow, connected, route, load]) => !flow ? 'Akış durduğunda çark ve mil duruyor.' :
      amount(flow, 'L/s') + ' akışta çark dönüyor. ' + (!connected ? 'Bağlantı açık, hareket mile ulaşmıyor.'
        : route === 0 ? (load === 0 ? 'Mil değirmen taşını doğrudan döndürüyor.' : 'Mil dönüyor ama lamba dönmeyle değil elektrikle çalışır. Lamba yanmıyor.')
        : load === 0 ? 'Jeneratör elektrik üretiyor ama taş dönme ister. Her dönüşüm kayıp ekler, doğrudan mil yeterliydi.'
        : 'Jeneratör dönmeyi elektriğe çeviriyor. Kablo lambayı besliyor, lamba yanıyor.'),
    quest: {
      task: 'Bu kez yük bir lamba. Çarkı çalıştır ve hareketi lambaya uygun yoldan ulaştır.',
      start: [0, 0, 0, 1],
      lock: [3],
      solution: [3, 1, 1, 1],
      met: ([flow, connected, route, load]) => flow > 0 && !!connected && route === 1 && load === 1,
      praise: 'Lamba elektrik istediği için jeneratör gerekti. Dönme isteyen bir işte doğrudan mil aynı işi daha az dönüşümle görür.',
      hint: ([flow, connected, route]) => !flow ? 'Çark dönmüyor. Önce akışı aç.'
        : !connected ? 'Hareket mile ulaşmıyor. Çark ile mil arasındaki kavramaya dokunup mili bağla.'
        : route === 0 ? 'Mil dönüyor ama lamba elektrikle çalışır. Aktarım yolunu değiştir.' : undefined,
    },
  },
  generator: {
    title: 'Krank hızını değiştir', controls: [dial('Krank hızı', 'devir/dk', 0, 100, 40, 5), toggle('Yükü değiştir'), toggle('Kabloyu değiştir')],
    reading: ([speed, load, cable]) => {
      const changed = [load && 'yük', cable && 'kablo'].filter((item): item is string => !!item)
      if (!speed) return 'Hareket yokken gösterge sıfıra dönüyor.' + (changed.length ? ' ' + capital(list(changed)) + ' de değişti.' : '')
      const first = gauge([40, 0, 0])
      const now = gauge([speed, load, cable])
      return 'İlk ölçüm 40 devir/dk. Şimdi ' + amount(speed, 'devir/dk') + '. ' +
        (near(now, first) ? 'Gösterge ilk ölçümle aynı. ' : now > first ? 'Gösterge ilk ölçümden fazla sapıyor. ' : 'Gösterge ilk ölçümden az sapıyor. ') +
        (changed.length ? capital(list(changed)) + ' de değişti. Farkı yalnız hıza bağlayamazsın.' : speed !== 40 ? 'Yalnız hız değişti. Fark hızla ilişkilendirilebilir.' : 'Düzen ilk ölçümle aynı.')
    },
    quest: {
      task: 'Hızın etkisini ölç. İkinci ölçümde krank daha hızlı dönsün, başka hiçbir şey değişmesin.',
      start: [40, 1, 0],
      solution: [80, 0, 0],
      met: ([speed, load, cable]) => speed > 40 && !load && !cable,
      praise: 'Tek değişken hız. Göstergedeki fark artık hızla ilişkilendirilebilir.',
      hint: ([speed, load, cable]) => load || cable ? 'Yük ve kablo ilk ölçümdeki gibi kalsın.'
        : speed <= 40 ? 'Krankı ilk ölçümdeki 40 devir/dk’dan hızlı çevir.' : undefined,
    },
  },
  energy: {
    title: 'Güç ve süreyi çarp', controls: [dial('Güç', 'W', 0, 50, 10), dial('Çalışma süresi', 'saat', 0, 10, 2, .5)],
    reading: ([power, hours]) => amount(power,'W') + ' × ' + amount(hours,'saat') + ' = ' + amount(power * hours,'Wh') + ' enerji.',
    quest: {
      task: '30 Wh harcayan bir çalışma planı kur. Güç 10 W’tan az olsun.',
      solution: [6, 5],
      met: ([power, hours]) => power > 0 && power < 10 && near(power * hours, 30),
      live: ([power, hours]) => amount(power, 'W') + ' aygıt ' + amount(hours, 'saat') + ' çalışıyor.',
      praise: 'Enerji = güç × süre. Güç azalınca aynı enerji daha uzun süreye yayılır.',
      hint: ([power, hours]) => power >= 10 || power === 0 ? 'Güç 0 ile 10 W arasında olsun.'
        : power * hours < 30 ? 'Bu plan ' + amount(power * hours, 'Wh') + ' harcar, hedefin altında. Süreyi uzat.'
        : power * hours > 30 ? 'Bu plan ' + amount(power * hours, 'Wh') + ' harcar, hedefin üstünde. Süreyi kısalt.' : undefined,
    },
  },
  budget: {
    title: 'Enerji yüklerini seç',
    controls: [dial('Haberleşme · 5 W', 'saat', 0, 4, 3), dial('Çalışma ışığı · 5 W', 'saat', 0, 4, 2), dial('Ek lamba · 4 W', 'saat', 0, 4, 0)],
    reading: ([radio, lamp, extra]) => {
      const used = radio * 5 + lamp * 5 + extra * 4
      return '5 W × ' + radio + ' sa + 5 W × ' + lamp + ' sa + 4 W × ' + extra + ' sa = ' + amount(used, 'Wh') + '. Bütçe 25 Wh. ' +
        (used <= 25 ? amount(25 - used, 'Wh') + ' kullanılabilir enerji kaldı.' : 'Seçili yükler bütçeyi ' + amount(used - 25, 'Wh') + ' aşıyor.')
    },
    quest: {
      task: 'Gece ışık 3 saat yanacak. 25 Wh’yi aşmadan haberleşmeyi en az 2 saat açık tut.',
      start: [3, 3, 1],
      lock: [1],
      solution: [2, 3, 0],
      met: ([radio, lamp, extra]) => lamp === 3 && radio >= 2 && radio * 5 + lamp * 5 + extra * 4 <= 25,
      live: ([radio, lamp, extra]) => (radio * 5 + lamp * 5 + extra * 4 > 25 ? 'Pil sabahtan önce tükeniyor. ' : 'Pil sabaha kadar yetiyor. ') +
        'Haberleşme ' + radio + ' saat, ışık ' + lamp + ' saat, ek lamba ' + extra + ' saat açık.',
      praise: 'Önce kritik yüke enerji ayırdın. 5 × 2 + 5 × 3 = 25 Wh, ek lamba bekliyor.',
      hint: ([radio, lamp, extra]) => {
        const used = radio * 5 + lamp * 5 + extra * 4
        return radio < 2 ? 'Haberleşme en az 2 saat açık kalmalı.'
          : used > 25 ? 'Yükler bütçeyi ' + amount(used - 25, 'Wh') + ' aşıyor. Kritik olmayan yükü azalt.' : undefined
      },
    },
  },
  focus: {
    title: 'Ekranı ışınlar boyunca taşı', controls: [dial('Mercekten ekrana', 'cm', 12, 54, 30, .5), dial('Mercekten nesneye', 'cm', 30, 60, 30, 15)],
    reading: ([screen, object]) => {
      const sharp = image(object)
      return 'Odak uzaklığı 15 cm. Nesne ' + amount(object, 'cm') + ' uzakta, net görüntü ' + amount(sharp, 'cm') + ' düzleminde. ' +
        (near(screen, sharp) ? 'Ekran bu düzlemde, görüntü net.'
          : 'Ekran bu düzlemin ' + amount(Math.abs(screen - sharp), 'cm') + (screen < sharp ? ' önünde. Işınlar ekranda henüz birleşmiyor.' : ' gerisinde. Işınlar tekrar ayrılmış.'))
    },
    quest: {
      task: 'Nesneyi 60 cm uzağa taşıdın. Ekranı yeni net görüntü düzlemine getir.',
      start: [30, 60],
      lock: [1],
      solution: [20, 60],
      met: ([screen, object]) => object === 60 && near(screen, 20),
      live: ([screen, object]) => {
        const sharp = image(object)
        return near(screen, sharp) ? 'Işınlar ekranda tek noktada birleşiyor. Görüntü net.'
          : screen < sharp ? 'Işınlar ekranda henüz birleşmiyor. Görüntü bulanık bir leke.' : 'Işınlar ekrandan önce birleşip yeniden ayrılmış. Görüntü bulanık.'
      },
      praise: 'Nesne uzaklaştıkça net görüntü odak uzaklığına yaklaşır. 60 cm’deki nesnenin görüntüsü 20 cm’de oluştu.',
      hint: ([screen, object]) => screen > image(object) ? 'Işınlar ekrandan önce birleşiyor. Ekranı merceğe yaklaştır.'
        : screen < image(object) ? 'Işınlar ekrana birleşmeden ulaşıyor. Ekranı mercekten uzaklaştır.' : undefined,
    },
  },
  temperature: {
    title: 'İki sıcaklık kaydı', controls: [dial('Başlangıç', '°C', -5, 20, 4), dial('Son kayıt', '°C', -5, 20, 7)],
    reading: ([start, end]) => format(end) + ' − (' + format(start) + ') = ' + amount(end - start,'°C') + ' değişim. Ürün ve bekleme süresi ayrıca kaydedilir.',
    quest: {
      task: 'Değişimi −4 °C olan bir kayıt kur. Son kayıt 0 °C’nin altında olsun.',
      solution: [-1, -5],
      met: ([start, end]) => end - start === -4 && end < 0,
      live: ([start, end]) => 'İlk kayıt ' + amount(start, '°C') + ', son kayıt ' + amount(end, '°C') + '.',
      praise: 'Değişim = son − ilk. Son kayıt ilkinden düşükse değişim negatiftir ve soğumayı gösterir.',
      hint: ([start, end]) => end >= 0 ? 'Son kayıt 0 °C’nin altında olsun.'
        : end - start !== -4 ? 'Değişim ' + signed(end - start) + ' °C. Son kayıt ilk kayıttan 4 derece düşük olmalı.' : undefined,
    },
  },
  bits: {
    title: 'Basamakları aç ve kapa', controls: [toggle('8’ler',1), toggle('4’ler'), toggle('2’ler',1), toggle('1’ler',1)],
    reading: (values) => values.join('') + ' → ' + values.map((value, i) => value * 2 ** (3 - i)).join(' + ') + ' = ' + values.reduce((sum,v) => sum * 2 + v,0),
    quest: {
      task: '13 sayısını göster.',
      solution: [1, 1, 0, 1],
      met: values => same(values, [1, 1, 0, 1]),
      live: values => 'Desen ' + values.join('') + '.',
      praise: '1101 = 8 + 4 + 0 + 1 = 13. Her basamak sağındakinin iki katı değer taşır.',
      hint: values => {
        const value = values.reduce((sum, bit) => sum * 2 + bit, 0)
        return value === 13 ? undefined : 'Bu desen ' + value + ' gösteriyor. 13’e en büyük basamaktan başla, kalanı küçük basamaklarla tamamla.'
      },
    },
  },
  logic: {
    title: 'VE kapısının doğruluk tablosu',
    controls: [toggle('Giriş A',1), toggle('Giriş B'), toggle('Tablo · A 0, B 0 → 1'), toggle('Tablo · A 0, B 1 → 1'), toggle('Tablo · A 1, B 0 → 1'), toggle('Tablo · A 1, B 1 → 1')],
    reading: ([a, b, ...table]) => a + ' VE ' + b + ' = ' + (a & b) + '. Tablo · ' + table.join(' ') + '. ' +
      (same(table, [0, 0, 0, 1]) ? 'Tablo VE kapısıyla uyuşuyor.' : 'Tablo kapının davranışıyla uyuşmuyor.'),
    quest: {
      task: 'VE kapısının doğruluk tablosunu doldur. Girişleri değiştirerek kapıyı sına.',
      start: [1, 0, 0, 1, 1, 1],
      solution: [1, 1, 0, 0, 0, 1],
      met: ([, , ...table]) => same(table, [0, 0, 0, 1]),
      live: ([a, b, ...table]) => 'A ' + a + ', B ' + b + ' · çıkış lambası ' + (a & b ? 'yanıyor' : 'sönük') + '. Tablo · ' + table.join(' ') + '.',
      praise: 'VE kapısı yalnız iki giriş de 1 olduğunda 1 verir. Dört satırın üçü 0.',
      hint: ([, , ...table]) => {
        if (same(table, [0, 1, 1, 1])) return 'Bu tablo VEYA kapısına ait. VE kapısında iki giriş de 1 olmalı.'
        const row = [0, 0, 0, 1].findIndex((value, index) => table[index] !== value)
        return row < 0 ? undefined : 'A ' + (row >> 1) + ', B ' + (row & 1) + ' satırını kapıda dene. Girişleri öyle ayarla ve lambaya bak.'
      },
    },
  },
  memory: {
    title: 'Toplam ve eldeyi izle', controls: [toggle('Bit A',1), toggle('Bit B',1), toggle('Yazma sinyali')],
    memory: ([a, b, write], stored) => write ? a ^ b : stored,
    reading: ([a,b,write,stored]) => a + ' + ' + b + ' → toplam ' + (a ^ b) + ', elde ' + (a & b) +
      (write ? '. Yazma açıkken toplam biti bellek girişine aktarılıyor.' : '. Yazma kapalıyken mevcut bellek değeri korunur.') + ' Bellek · ' + stored + '.',
    quest: {
      task: 'Belleğe 1 yaz. Sonra yazmayı kapat ve iki girişi de 1 yap. Bellek 1’i korusun.',
      solution: [1, 1, 0, 1],
      met: ([a, b, write, stored]) => !!a && !!b && !write && stored === 1,
      praise: 'Yazma kapalıyken bellek girişleri izlemez. Toplam biti 0 olsa da bellek 1’i korudu.',
      hint: ([a, b, write, stored]) => !stored && write ? 'Yazma açık ama toplam biti ' + (a ^ b) + '. Toplamın 1 olması için girişler farklı olmalı.'
        : !stored ? 'Önce toplam biti 1 olsun, sonra yazmayı aç.'
        : write ? 'Yazma açıkken girişleri değiştirirsen bellek de değişir. Önce yazmayı kapat.'
        : !(a && b) ? 'Bellek 1’i tutuyor. Şimdi iki girişi de 1 yap.' : undefined,
    },
  },
  program: {
    title: 'Programı yaz ve yürüt',
    controls: [steps('1. talimat', program, 0), steps('2. talimat', program, 1), steps('3. talimat', program, 3), dial('Yürütülen adım', '', 0, 3, 0)],
    reading: ([first, second, third, step]) => {
      const slots = [first, second, third]
      const { trace, halt } = run(slots)
      const at = Math.min(step, trace.length - 1)
      const text = at === 0 ? 'BAŞLA · Yazmaç 0.' : 'Adım ' + at + ' · ' + program[slots[at - 1]] + ' · Yazmaç ' + trace[at] + '.'
      return text + (halt > 0 && step >= halt ? ' DUR geldi, yazmaç ' + trace[halt] + ' olarak kalır.'
        : halt < 0 && step >= 3 ? ' Programda DUR yok. İşlemci sonraki adresi okumaya devam eder.' : '')
    },
    quest: {
      task: 'Programı yazmaç 7 ile duracak biçimde düzenle ve DUR adımına kadar yürüt.',
      solution: [1, 2, 3, 3],
      met: ([first, second, third, step]) => {
        const { register, halt } = run([first, second, third])
        return halt > 0 && register === 7 && step >= halt
      },
      praise: 'İşlemci talimatları sırayla alır, çözer ve yürütür. 0 + 3 + 4 = 7, DUR yazmacı korur.',
      hint: ([first, second, third, step]) => {
        const { register, halt } = run([first, second, third])
        if (halt < 0) return 'Programda DUR yok. İşlemci son talimattan sonra durmaz.'
        if (register !== 7) return 'Bu program yazmaç ' + register + ' ile duruyor. ' + (register < 7 ? 'Daha büyük eklemeler seç.' : 'Daha küçük eklemeler seç.')
        return step < halt ? 'Program hazır. Adımları DUR’a kadar yürüt ve yazmacı oku.' : undefined
      },
    },
  },
  layers: {
    title: 'Bağlantı desenini kaydır',
    controls: [dial('Yatay kayma', 'birim', -6, 6, 0), dial('Dikey kayma', 'birim', -6, 6, 0), dial('Alt desenin kayması', 'birim', -4, 4, 0)],
    reading: ([x, y, base]) => x === base && y === 0 ? 'İki referans da örtüşüyor. Dört bağlantının merkezi karşılığıyla aynı hizada.'
      : 'Bağlantı merkezleri ayrık. Yatay sapma ' + format(x - base) + ', dikey sapma ' + format(y) + ' birim. İkisini ayrı izleyebilirsin.',
    quest: {
      task: 'Alt katman kaymış basıldı. Üst deseni dört bağlantının gerçek yerine hizala.',
      start: [-2, 3, 3],
      lock: [2],
      hide: [2],
      solution: [3, 0, 3],
      met: ([x, y, base]) => x === base && y === 0,
      live: ([x, y, base]) => x === base && y === 0 ? 'Dört bağlantı da karşılığıyla örtüşüyor.'
        : 'Bağlantı merkezleri ayrık. Üst desen ' + [x < base && 'solda', x > base && 'sağda', y < 0 && 'yukarıda', y > 0 && 'aşağıda'].filter(Boolean).join(' ve ') + ' kalıyor.',
      praise: 'Hiza nominal sıfıra göre değil, gerçek referansa göre yapılır. Dört bağlantı da karşılığıyla örtüştü.',
      hint: ([x, y, base]) => x < base ? 'Üst desen bağlantıların solunda kalıyor. Sağa kaydır.'
        : x > base ? 'Üst desen bağlantıların sağında kalıyor. Sola kaydır.'
        : y < 0 ? 'Yatay hiza tamam. Üst desen yukarıda, aşağı kaydır.'
        : y > 0 ? 'Yatay hiza tamam. Üst desen aşağıda, yukarı kaydır.' : undefined,
    },
  },
  straightedge: {
    title: 'Çıtayı çevirip ikinci izi çek',
    controls: [dial('Kenarın orta sapması', 'mm', 0, 6, 2), toggle('Çıtayı ters çevir', 1), dial('Deftere yazılan sapma', 'mm', 0, 12, 0)],
    reading: ([bend, turned, record]) => (turned ? 'Uçlar aynı kaldı. Ortadaki iki izin arası ' + amount(bend * 2, 'mm') + '. Kenar sapması bu aralığın yarısıdır, ' + amount(bend, 'mm') + '.'
      : 'İlk çizgiyi kaydettin. Aynı iki ucu kullanarak çıtayı çevir ve ikinci izi gör.') +
      (record ? ' Defterde ' + amount(record, 'mm') + ' yazıyor.' : ''),
    quest: {
      task: 'Çıtanın kenar sapmasını ölç ve deftere yaz.',
      start: [3, 0, 0],
      lock: [0],
      hide: [0],
      solution: [3, 1, 3],
      met: ([bend, turned, record]) => !!turned && bend > 0 && record === bend,
      live: ([bend, turned, record]) => (turned ? 'Uçlar aynı kaldı. Ortadaki iki izin arası ' + amount(bend * 2, 'mm') + '.'
        : 'Tek iz var. Kenarın ne kadar eğri olduğunu tek izden okuyamazsın.') + ' Defterde ' + amount(record, 'mm') + ' yazıyor.',
      praise: 'Ters çevirince sapma öbür yöne düşer. İki iz arası sapmanın iki katıdır, yarısı kenarın sapmasıdır.',
      hint: ([bend, turned, record]) => !turned ? 'Tek izle sapmayı ölçemezsin. Çıtayı aynı iki uçta ters çevir.'
        : record === bend * 2 ? 'Yazdığın değer iki iz arasındaki açıklık. Kenar sapması bunun yarısı.'
        : record !== bend ? 'İki iz arası ' + amount(bend * 2, 'mm') + '. Kenarın sapmasını bu açıklıktan bul.' : undefined,
    },
  },
  ruler: {
    title: 'Kopya cetveli referansın altına taşı',
    controls: [dial('Sıfırın kayması', 'mm', -8, 8, 0), dial('Çizgi aralığı', 'mm', 7, 13, 10),
      steps('Deftere yazılan hata', ['Hata yok', 'Sıfır kayması', 'Aralık hatası', 'İkisi de'], 0)],
    reading: ([offset, spacing, record]) => 'Kopyanın sıfırı ' + amount(offset, 'mm') + ', beşinci çizgisi ' + amount(offset + 5 * spacing, 'mm') +
      '. Referansta bu iki çizgi 0 mm ve 50 mm. Sıfır kayması ile aralık hatası ayrı ölçülür. Defter · ' + ['hata yok', 'sıfır kayması', 'aralık hatası', 'ikisi de'][record] + '.',
    quest: {
      task: 'Kopya cetvelin sıfırını referansla çakıştır ve kalan hatayı deftere yaz.',
      start: [5, 11, 0],
      lock: [1],
      hide: [1],
      solution: [0, 11, 2],
      met: ([offset, spacing, record]) => offset === 0 && spacing !== 10 && record === 2,
      live: ([offset, spacing]) => {
        const end = offset + 5 * spacing
        return (offset === 0 ? 'İki sıfır çakışık. ' : 'Kopyanın sıfırı referansın ' + (offset < 0 ? 'solunda. ' : 'sağında. ')) +
          'Kopyanın beşinci çizgisi referansın 50 mm çizgisinin ' + (end === 50 ? 'tam altında.' : end < 50 ? 'solunda.' : 'sağında.')
      },
      praise: 'Sıfırı çakıştırınca kalan fark yalnız aralıktan gelir. Kopyanın beşinci çizgisi 55 mm’de, her aralık 1 mm uzun.',
      hint: ([offset, , record]) => offset !== 0 ? 'Önce iki sıfırı çakıştır. Sıfır kayarken aralık hatasını ayıramazsın.'
        : record !== 2 ? 'Sıfırlar çakışık. Şimdi beşinci çizgiyi referansın 50 mm çizgisiyle karşılaştır.' : undefined,
    },
  },
  batches: {
    title: 'İki hasat partisini takip et',
    controls: [toggle('Hasat tarihlerini etiketle', 1), toggle('Tohumluğu ayrı rafa al', 1), steps('Ekim için açılan kap', ['Henüz açma', 'Sol kap', 'Sağ kap'], 0)],
    reading: ([labels, separate, open]) => (labels ? 'Sol kapta 12 Ağustos tüketim, sağ kapta 15 Ağustos tohumluk etiketi var. ' : 'Tarih etiketi yokken iki hasat gününü raftan ayırt edemezsin. ') +
      (separate ? 'Tohumluk kendi rafında. ' : 'Tohumluk tüketim kabının yanında duruyor. ') +
      (open === 0 ? '' : !labels ? 'Etiketsiz bir kap açıldı. Hangi partiyi açtığını bilemiyorsun.'
        : open === 1 ? 'Sol kap açıldı. Bu tüketim partisi, tohumluk değil.' : 'Sağ kap açıldı. Ekim için tohumluk partisi.'),
    quest: {
      task: 'Ekim günü geldi. Tohumluğu doğru kaptan al ve iki partiyi karışmayacak biçimde ayır.',
      start: [0, 0, 1],
      solution: [1, 1, 2],
      met: values => same(values, [1, 1, 2]),
      praise: 'Etiket partiyi tanıttı, ayrı raf karışmayı önledi. Tohumluğu doğru kaptan aldın.',
      hint: ([labels, separate, open]) => !labels ? 'Kapların tarihi görünmüyor. Önce partileri etiketle.'
        : open !== 2 ? 'Etiketleri oku. Tohumluk hangi kapta?'
        : !separate ? 'Tohumluk tüketim kabının yanında. Karışmasın diye ayrı rafa al.' : undefined,
    },
  },
  maintenance: {
    title: 'Boştaki milde iki ölçümü karşılaştır',
    controls: [toggle('Sürtünen kapağı ayır', 1), toggle('Yatak yüksekliğini değiştir'), toggle('Mile yağ sür')],
    reading: ([cover, support, oil]) => {
      const changed = [cover && 'kapak', support && 'yatak ayarı', oil && 'yağ'].filter((item): item is string => !!item)
      return 'İlk ölçüm 10 saniyede 4 tur. Yeni ölçüm bu örnekte ' + (4 + cover * 4 + support + oil * 2) + ' tur. ' +
        (!changed.length ? 'Düzen değişmedi. Başlangıç ölçümünü tekrar ediyorsun.'
          : changed.length === 1 ? 'Yalnız ' + changed[0] + ' değişti. Fark buna bağlanabilir.'
          : capital(list(changed)) + ' birlikte değişti. Farkı tek bir parçaya bağlayamazsın.')
    },
    quest: {
      task: 'Bu kez yalnız yatak ayarının etkisini ölç. Diğer her şey ilk ölçümdeki gibi kalsın.',
      start: [1, 1, 1],
      solution: [0, 1, 0],
      met: values => same(values, [0, 1, 0]),
      praise: 'Tek değişiklik yatak ayarıydı. 4 turdan 5 tura çıkış artık o ayara bağlanabilir.',
      hint: ([cover, support, oil]) => !support ? 'Yatak ayarını değiştir.'
        : cover ? 'Kapak da ayrıldı. Kapağı ilk ölçümdeki gibi yerinde bırak.'
        : oil ? 'Yağ da sürüldü. Yağ etkisini yatak ayarından ayıramazsın.' : undefined,
    },
  },
  jig: {
    title: 'Şablonun dayanma kenarını değiştir',
    controls: [toggle('Şablonu ters çevir'), dial('Kenar boşluğu', 'mm', 0, 8, 0), toggle('Parçayı ters çevir')],
    reading: (values) => {
      const [flipped, gap, turned] = values
      return 'İlk işaret A kenarından 12 mm. İkinci işaret A kenarından ' + amount(jigMark(values), 'mm') + '. ' +
        (gap ? 'Şablon kenara tam dayanmıyor, aradaki ' + amount(gap, 'mm') + ' işareti kaydırıyor. ' : '') +
        (flipped !== turned ? 'Şablonun dayanma kenarı parçanın B kenarına geldi.' : 'Şablon ve parça aynı kenardan referans alıyor.')
    },
    quest: {
      task: 'Şablon ters çevrilmiş olarak sabitlendi. İkinci parçadaki işaret de A kenarından 12 mm’ye düşsün.',
      start: [1, 3, 0],
      lock: [0],
      solution: [1, 0, 1],
      met: values => jigMark(values) === 12 && values[1] === 0,
      praise: 'Şablon ve parça aynı kenardan referans aldı. Dayanma kenarı aynı kaldıkça işaret aynı yere düşer.',
      hint: ([flipped, gap, turned]) => gap ? 'Şablonu kenara tam daya. Boşluk işareti kaydırır.'
        : flipped !== turned ? 'Şablon parçanın B kenarına dayanıyor. A kenarını şablona getirmek için parçayı çevir.' : undefined,
    },
  },
  fixture: {
    title: 'Sabitleme, hareket ve ölçümü izle',
    controls: [steps('Tezgâhta yapılan iş', ['Sabitle', 'İşle', 'Ölç']), toggle('Kelepçe sıkı', 1), dial('Geçiş sayısı', '', 0, 4, 2)],
    reading: ([stage, clamp, passes]) => [
      clamp ? 'Parça kelepçeyle dayanma yüzeyine sabit. Oynamadığını işlemden önce kontrol et.' : 'Kelepçe gevşek. Parça elle itince oynuyor.',
      clamp ? 'Takım kızak boyunca ' + passes + ' geçiş yapıyor, her geçiş çaptan 1 mm alıyor. Parça sabit. Ölçüm için hareketin durmasını bekle.'
        : 'Kelepçe gevşek. Takım parçayı yerinden oynatıyor. Makineyi durdur ve önce sabitle.',
      clamp ? 'İşlem durdu. Çap aynı doğrultudan ölçüldü · 22 − ' + passes + ' × 1 = ' + amount(22 - passes, 'mm') + '.'
        : 'Parça işlenirken oynadı. Bu ölçüm güvenilir değil.',
    ][stage],
    quest: {
      task: 'Takım her geçişte çaptan 1 mm alıyor. 22 mm mili 19 mm’ye indir ve ölçerek doğrula.',
      start: [0, 0, 0],
      solution: [2, 1, 3],
      met: values => same(values, [2, 1, 3]),
      live: ([stage, clamp, passes]) => [
        clamp ? 'Parça kelepçeyle sabit.' : 'Kelepçe gevşek. Parça elle itince oynuyor.',
        clamp ? 'Takım ' + passes + ' geçiş yapıyor. Parça sabit.' : 'Kelepçe gevşek. Takım parçayı yerinden oynatıyor.',
        clamp ? 'İşlem durdu. Ölçülen çap ' + amount(22 - passes, 'mm') + '.' : 'Parça işlenirken oynadı. Bu ölçüm güvenilir değil.',
      ][stage],
      praise: 'Önce sabitledin, sonra işledin, en son durmuş parçayı ölçtün. 22 − 3 × 1 = 19 mm.',
      hint: ([stage, clamp, passes]) => !clamp ? 'Parça sabit değilken işleme ve ölçüm güvenilmez. Önce kelepçeyi sık.'
        : passes !== 3 ? 'Bu ayarla çap ' + amount(22 - passes, 'mm') + ' olur. 19 mm için kaç geçiş gerektiğini hesapla.'
        : stage !== 2 ? 'Sonucu doğrulamak için işlem durunca ölç.' : undefined,
    },
  },
  shutoff: {
    title: 'Krokide bakım için bir kolu ayır',
    controls: [toggle('Ana vana açık', 1), toggle('Üst kol vanası açık'), toggle('Alt kol vanası açık', 1)],
    reading: ([main, upper, lower]) => !main ? 'Ana vana kapalı. Bütün hat durdu, iki kol da susuz.' :
      (upper ? 'Üst kola su gidiyor. ' : 'Üst kol kapalı. Bakımdan önce o noktada akışın durduğunu doğrula. ') +
      (lower ? 'Alt kol hizmette.' : 'Alt kol kapalı.'),
    quest: {
      task: 'Alt kolda bakım var. Yalnız alt kolu ayır, üst kol hizmette kalsın.',
      start: [0, 0, 1],
      solution: [1, 1, 0],
      met: values => same(values, [1, 1, 0]),
      praise: 'Yalnız bakım yapılan kolu ayırdın. Ana hat ve üst kol hizmette kaldı.',
      hint: ([main, upper, lower]) => !main ? 'Ana vana kapalıyken üst kol da susuz kalır. Yalnız ilgili kolu kapat.'
        : lower ? 'Alt kola hâlâ su gidiyor. Bakımdan önce alt kol vanasını kapat.'
        : !upper ? 'Üst kol gereksiz yere kapalı. Hizmeti sürdür.' : undefined,
    },
  },
  message: {
    title: 'Mesajın eksik parçasını yeniden gönder',
    controls: [steps('Alıcıya ulaşmayan parça', ['1. parça', '2. parça', '3. parça'], 1), toggle('Alıcı geri okusun', 1),
      steps('Yeniden gönder', ['Hiçbiri', '1. parça', '2. parça', '3. parça', 'Tüm mesaj'], 2)],
    reading: ([missing, readback, resend]) => {
      const parts = ['kuzey patikası', 'su kabı', 'sabah']
      const heard = parts.map((part, index) => (index + 1) + '. ' + part).filter((_, index) => index !== missing)
      return (readback ? 'Alıcı geri okur · ' + heard.join(', ') + '. ' + (missing + 1) + '. parça gelmedi. '
        : 'Alıcı mesajı aldığını söylüyor ama içeriği geri okumadı. ') +
        (resend === 0 ? '' : resend === 4 ? 'Tüm mesaj yeniden gönderildi. Kanal gereksiz yere meşgul.'
          : resend === missing + 1 ? resend + '. parça yeniden gönderildi. Mesaj tamam.' : resend + '. parça alıcıda zaten var. Eksik parça hâlâ gelmedi.')
    },
    quest: {
      task: 'Alıcı mesajı eksik aldı. Eksik parçayı bul ve yalnız onu yeniden gönder.',
      start: [2, 0, 0],
      lock: [0],
      hide: [0],
      solution: [2, 1, 3],
      met: ([missing, readback, resend]) => !!readback && resend === missing + 1,
      live: ([missing, readback, resend]) => {
        const heard = ['kuzey patikası', 'su kabı', 'sabah'].map((part, index) => (index + 1) + '. ' + part).filter((_, index) => index !== missing)
        return (readback ? 'Alıcı geri okur · ' + heard.join(', ') + '. ' : 'Alıcı mesajı aldığını söylüyor ama içeriği geri okumadı. ') +
          (resend === 0 ? '' : resend === 4 ? 'Tüm mesaj yeniden gönderildi.' : resend + '. parça yeniden gönderildi.')
      },
      praise: 'Geri okuma eksiği gösterdi, sıra numarası onu tek başına göndermeni sağladı.',
      hint: ([missing, readback, resend]) => !readback ? 'Alıcıya mesajı geri okut. Eksik parça ancak böyle görünür.'
        : resend === 4 ? 'Tüm mesajı göndermen gerekmiyor. Sıra numarasıyla yalnız eksik parçayı gönder.'
        : resend !== missing + 1 ? 'Geri okumada hangi sıra numarası yok? Yalnız onu gönder.' : undefined,
    },
  },
  experiment: {
    title: 'Aynı süre boyunca iki kabı karşılaştır',
    controls: [toggle('İkinci kaba yalıtım sar', 1), toggle('İkinci kabı daha sıcak başlat'), toggle('İkinci kabı daha kısa süre ölç')],
    reading: ([cover, hotter, shorter]) => {
      const changed = [cover && 'yalıtım', hotter && 'başlangıç sıcaklığı', shorter && 'ölçüm süresi'].filter((item): item is string => !!item)
      return 'İlk kap 40 °C’den 30 °C’ye, ikinci kap ' + (40 + hotter * 10) + ' °C’den ' + (30 + cover * 5 + hotter * 6 + shorter * 4) + ' °C’ye geldi. ' +
        (!changed.length ? 'İki koşul da aynı. Bu ölçüm karşılaştırma kaydıdır.'
          : changed.length === 1 ? capital(changed[0]) + ' tek fark. Son ölçümler bu farkla karşılaştırılabilir.'
          : capital(list(changed)) + ' farklı. Son sıcaklık farkı tek bir nedeni ölçmez.')
    },
    quest: {
      task: 'Bu kez başlangıç sıcaklığının etkisini sına. İki kap arasında tek fark başlangıç olsun.',
      start: [1, 1, 1],
      solution: [0, 1, 0],
      met: values => same(values, [0, 1, 0]),
      praise: 'Yalnız başlangıç farklı. Son ölçümler arasındaki fark artık başlangıç sıcaklığıyla karşılaştırılabilir.',
      hint: ([cover, hotter, shorter]) => !hotter ? 'İkinci kabı daha sıcak başlat.'
        : cover ? 'İkinci kap yalıtımlı. Yalıtım etkisini başlangıçtan ayıramazsın.'
        : shorter ? 'İkinci kap daha kısa süre ölçülüyor. Süreyi eşitle.' : undefined,
    },
  },
  lensQuality: {
    title: 'Yüzey çizgisini ve görüntüyü ayrı incele',
    controls: [toggle('Yüzeyde çizik var', 1), toggle('Ekran odakta', 1), steps('Defter kaydı', ['Kayıt yok', 'Bulanıklık odaktan', 'Bulanıklık yüzeyden'])],
    reading: ([scratch, focus, record]) => (scratch ? 'Yüzeyde ince bir çizik görülüyor. ' : 'Yüzeyde görünür bir iz yok. ') +
      (focus ? 'Ekran odakta. ' : 'Ekran odaktan uzakta, görüntünün kenarları dağılıyor. ') +
      (scratch && focus ? 'Odak doğru olsa da çizik çevresinde ışık saçılıyor. ' : !scratch && focus ? 'Görüntü net. ' : '') +
      (record ? 'Defter · ' + ['', 'bulanıklık odaktan', 'bulanıklık yüzeyden'][record] + '.' : 'Yüzey gözlemi ile görüntü kaydını ayrı satırlara yaz.'),
    quest: {
      task: 'Görüntü bulanık. Kaynağını bul ve deftere doğru kaydı yaz.',
      start: [0, 0, 0],
      lock: [0],
      solution: [0, 1, 1],
      met: ([scratch, focus, record]) => !scratch && !!focus && record === 1,
      praise: 'Yüzeyde iz yoktu ve ekran odağa gelince görüntü netleşti. Yüzeyi ve görüntüyü ayrı inceledin.',
      hint: ([, focus, record]) => !focus ? 'Ekran odakta değilken bulanıklığın kaynağını ayıramazsın. Önce ekranı odağa al.'
        : record !== 1 ? 'Yüzeyde iz yok ve odakta görüntü net. Bulanıklık nereden geliyordu?' : undefined,
    },
  },
  archive: {
    title: 'İkinci cihazdaki kopyayı aç',
    controls: [steps('İkinci cihaza aktarılan kopya', ['Yok', 'A kopyası', 'B kopyası', 'C kopyası'], 1), toggle('Kopyayı aç ve sürümü oku', 1)],
    reading: ([copy, open]) => copy === 0 ? 'İkinci cihazda yedek bulunmuyor. Geri yükleme yapılamaz.'
      : !open ? ['', 'A', 'B', 'C'][copy] + ' kopyası aktarıldı. Açılıp okunmadan işe yarayıp yaramadığı bilinmiyor.'
      : ['', 'A kopyası açıldı · EL-KİTABI 2. Kaynak sürümü 3. Okunabilen yedek bile eski olabilir.',
        'B kopyası açılmıyor. Dosya adı görünüyor ama içerik okunamıyor.',
        'C kopyası açıldı · EL-KİTABI 3. Kaynakla aynı sürüm.'][copy],
    quest: {
      task: 'Üç yedekten kaynakla aynı sürümü taşıyan ve açılabilen kopyayı bul.',
      start: [0, 0],
      solution: [3, 1],
      met: values => same(values, [3, 1]),
      praise: 'Bir yedek ancak açılıp içeriği kayıtla karşılaştırıldığında güvenilir olur. C kopyası iki sınamayı da geçti.',
      hint: ([copy, open]) => copy === 0 ? 'Önce bir kopyayı ikinci cihaza aktar.'
        : !open ? 'Kopyanın işe yaradığını görmek için aç ve sürümünü oku.'
        : copy === 1 ? 'Bu kopya okunuyor ama eski. Diğer kopyaları dene.'
        : copy === 2 ? 'Bu kopya açılmıyor. Başka bir kopya dene.' : undefined,
    },
  },
  wafer: {
    title: 'Plakanın geçtiği istasyonları izle',
    controls: [steps('Üretim istasyonu', ['Malzeme', 'Plaka', 'Desen', 'Ölçüm']), steps('Plakayı geri gönder', ['Seçilmedi', 'Malzeme', 'Plaka', 'Desen']),
      steps('Ölçüm raporu', ['Uygun', 'Kalınlık farklı'])],
    reading: ([stage, back, report]) => ['Malzeme hazırlanır. Bir sonraki istasyon girişte saflığı ve malzeme kaydını karşılaştırır.',
      'Düz plaka elde edilir. Kalınlık ve yüzey durumu desen aktarılmadan önce ölçülür.',
      'Katmanın deseni plakaya aktarılır. İşaretler desenin plaka üzerindeki konumunu gösterir.',
      report ? 'Ölçüm raporu · kalınlık plakanın iki noktasında farklı. Desen işaretleri referansla örtüşüyor.'
        : 'Bu ölçüm durağında çizgi ve bağlantı merkezleri referansla karşılaştırılır. Sonuç üretim kaydına girer.'][stage] +
      (back ? ' Geri gönderilen istasyon · ' + ['', 'Malzeme', 'Plaka', 'Desen'][back] + '.' : ''),
    quest: {
      task: 'Ölçüm istasyonunun raporunu oku. Plakayı hatanın oluştuğu istasyona geri gönder.',
      start: [0, 0, 1],
      lock: [2],
      hide: [2],
      solution: [3, 2, 1],
      met: ([, back, report]) => report === 1 && back === 2,
      praise: 'Kalınlık, plaka istasyonunun çıktısıdır. Her istasyon ölçülebilir bir çıktı verdiği için hata kaynağına geri izlendi.',
      hint: ([, back]) => back === 0 ? 'Önce ölçüm istasyonundaki raporu oku, sonra geri gönderilecek istasyonu seç.'
        : back === 3 ? 'Desen işaretleri referansla örtüşüyor. Sorun desende değil.'
        : back === 1 ? 'Malzeme kaydı girişte karşılaştırıldı. Kalınlık hangi istasyonda ölçülüyordu?' : undefined,
    },
  },
  source: {
    title: 'Özetin kullandığı stok kaydını değiştir',
    controls: [steps('Özetin kullandığı kayıt', ['Dünkü sayım · 40', 'Bugünkü sabah sayımı · 26', 'Model tahmini · 30', 'Öğleden sonra sayımı · 21'], 1),
      toggle('Ölçüm tarihini göster', 1), toggle('Öğleden sonra sayımı yapıldı')],
    reading: ([record, dated, fresh]) => {
      if (record === 3 && !fresh) return 'Öğleden sonra sayımı henüz yapılmadı. Özet kaynaksız bir sayıya dayanıyor.'
      const text = ['Özet · 40 adet' + (dated ? ' · dünkü ölçüm. Bugünkü stok için eski veri.' : '.'),
        'Özet · 26 adet' + (dated ? ' · bugünkü sabah ölçümü.' : '.'),
        'Özet · 30 adet. Bu sayı bir model tahmini, ölçüm değil.',
        'Özet · 21 adet' + (dated ? ' · bugün öğleden sonraki ölçüm.' : '.')][record]
      return text + (!dated && record !== 2 ? ' Tarih gösterilmediği için okur sayının ne zaman ölçüldüğünü göremiyor.' : '') +
        (fresh && record < 3 ? ' Daha yeni bir sayım var.' : '')
    },
    quest: {
      task: 'Öğleden sonra yeni sayım geldi. Özeti en güncel ölçüme bağla ve okur ölçüm zamanını görsün.',
      start: [2, 0, 1],
      lock: [2],
      hide: [2],
      solution: [3, 1, 1],
      met: values => same(values, [3, 1, 1]),
      praise: 'Özet en yeni ölçüme ve tarihine bağlandı. Okur sayıyı kaynağıyla birlikte doğrulayabilir.',
      hint: ([record, dated]) => record === 2 ? 'Model tahmini ölçüm değildir. Özeti bir sayım kaydına bağla.'
        : record !== 3 ? 'Bu kayıt daha eski. En son ölçümü seç.'
        : !dated ? 'Okur sayının ne zaman ölçüldüğünü görmeli. Tarihi göster.' : undefined,
    },
  },
  handover: {
    title: 'Yedekle başlangıç sırasını prova et',
    controls: [steps('1. adım', handoverSteps, 0), steps('2. adım', handoverSteps, 1), steps('3. adım', handoverSteps, 2), toggle('Eski sorumlu yanında', 1)],
    reading: (values) => handoverIssue(values) ||
      'Ekip önce kaydı okur, yedeği ayrı cihaza geri yükler, sonra yazılı başlangıç sırasını izler. Başlangıcı eski sorumlu olmadan tekrar etti.',
    quest: {
      task: 'Eski sorumlu ayrılıyor. Devir provasını doğru sırayla kur ve yeni ekibe tek başına tekrar ettir.',
      start: [2, 0, 1, 1],
      solution: [0, 1, 2, 0],
      met: values => same(values, [0, 1, 2, 0]),
      praise: 'Önce devralınan sürümü okudun, sonra yedeği sınadın, en son başlangıcı izledin. Ekip bunu tek başına tekrar edebiliyor.',
      hint: values => {
        const issue = handoverIssue(values)
        return !issue ? undefined : issue.includes('sırada yok') ? 'Her adım sırada bir kez yer almalı.'
          : issue.startsWith('Ekip başlangıca') ? 'Başlangıca geçmeden önce yedeğin açılabildiğini sına.'
          : issue.startsWith('Yedek geri') ? 'Yedeği yüklemeden önce hangi sürümü devraldığını kayıttan oku.'
          : 'Devir, eski sorumlu yanında olmadan tekrar edilebildiğinde tamamlanır.'
      },
    },
  },
} satisfies Record<string, Bench>

export type LabName = keyof typeof benches

/** Values the quest functions see: control values plus the stored bit when the bench has memory. */
export const questValues = (bench: Bench, controls: number[], stored = 0) => bench.memory ? [...controls, stored] : controls
