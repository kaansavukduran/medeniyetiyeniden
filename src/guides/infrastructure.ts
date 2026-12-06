import type { GuidedLesson } from './types'

// Orthographic workshop plates. Positions and the instrument readings share each scene's state.
const ink = '#223f3c'
const steel = '#74918b'
const mist = '#c5d2c3'
const water = '#388b98'
const brass = '#cc9854'
const red = '#ae553e'
const paper = '#f9f4e6'
const green = '#48775c'
const fmt = (n: number) => Number(n.toFixed(2)).toLocaleString('tr-TR')
const clamp = (n: number, max = 1) => Math.max(0, Math.min(n, max))
const between = (p: number, start: number, end: number) => clamp((p - start) / (end - start))
const seq = (count: number, fn: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => fn(i)).join('')
const line = (x: number, y: number, X: number, Y: number, stroke = ink, width = 2, dash = '') =>
  `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
const path = (d: string, fill = 'none', stroke = ink, width = 2) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
const box = (x: number, y: number, w: number, h: number, fill: string, stroke = ink, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
const ring = (x: number, y: number, radius: number, fill: string, stroke = ink, w = 2) =>
  `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const label = (x: number, y: number, s: string, size = 20, anchor = 'middle', colour = ink) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="system-ui, sans-serif" font-size="${size}" font-weight="600" fill="${colour}" letter-spacing="0">${s}</text>`
const action = (step: number, svg: string) => `<g data-guide-step="${step}">${svg}</g>`
const heading = (title: string, context: string) =>
  label(25, 32, title, 22, 'start') +
  label(615, 32, context, 16, 'end', green) +
  line(25, 45, 615, 45, '#b4bcaa', 1)
const dimension = (x: number, X: number, y: number, s: string) =>
  line(x, y, X, y, red) +
  line(x, y - 6, x, y + 6, red) +
  line(X, y - 6, X, y + 6, red) +
  label((x + X) / 2, y + 22, s, 18, 'middle', red)
function board(x: number, y: number, w: number, h: number) {
  return (
    path(`M${x} ${y}h${w}l8 -6h-${w}Z`, '#eac895') +
    path(`M${x + w} ${y}l8 -6v${h}l-8 6Z`, '#ae8558') +
    box(x, y, w, h, '#efd8ae') +
    seq(3, (i) => path(`M${x + 4} ${y + 8 + i * 19}q18 -3 37 0t32 0`, 'none', '#c5a375', 1))
  )
}
const centerMark = (x: number, y: number, colour = red) =>
  ring(x, y, 10, paper, colour, 3) +
  line(x - 16, y, x + 16, y, colour, 1) +
  line(x, y - 16, x, y + 16, colour, 1)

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
  frame(p) {
    const step = Math.round(p)
    const offset = 20 + 40 * (between(p, 1, 2) - between(p, 2, 3))
    const x2 = 132 + 4.6 * offset
    const first = 224
    const plate = (x: number, y: number, flipped: boolean) =>
      box(x - 24, y - 22, 48, 44, steel, ink, 4) +
      ring(x, y, 10, paper, ink, 3) +
      path(
        flipped ? `M${x + 9} ${y - 29}h30l-7 -4m7 4l-7 4` : `M${x - 9} ${y - 29}h-30l7 -4m-7 4l7 4`,
        'none',
        red,
        3,
      )
    const svg =
      heading('Delik merkezini aktar', 'Aynı iki karton') +
      board(132, 87, 368, 56) +
      board(132, 198, 368, 56) +
      label(117, 120, 'A', 24, 'end') +
      label(117, 233, 'B', 24, 'end') +
      line(130, 76, 130, 267, ink, 4) +
      label(132, 297, 'Dayama', 17) +
      line(first, 67, first, 267, red, 1, '5 5') +
      action(1, step === 0 ? path('M146 88h-14v18', 'none', red, 4) : centerMark(first, 115)) +
      (step === 1 ? action(2, plate(first, 115, false)) : '') +
      (step >= 2 ? action(3, plate(x2, 226, offset > 40)) : '') +
      (step >= 2 ? dimension(first, Math.max(first + 1, x2), 273, `${fmt(offset - 20)} mm fark`) : '') +
      (step >= 1 ? label(524, 120, '20 mm', 19, 'start') : '') +
      (step >= 2 ? label(524, 232, `${fmt(offset)} mm`, 19, 'start') : '')
    return {
      svg,
      reading:
        step === 0
          ? 'Dayama · iki numunenin sol kenarı'
          : step === 1
            ? 'A merkezi · sol kenardan 20 mm'
            : `Sol kenardan A 20 mm · B ${fmt(offset)} mm · Merkez farkı ${fmt(offset - 20)} mm`,
    }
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
  frame(p) {
    const fixed = between(p, 0, 1),
      cut = between(p, 1, 2),
      measured = between(p, 2, 3)
    const front = 423 - 211 * cut,
      jaw = 4 * (1 - fixed),
      toolY = 196 + 29 * measured,
      gap = 48 - 21 * measured
    const svg =
      heading('Bir geçişte çap', 'Torna · yandan kesit') +
      box(65, 236, 507, 16, steel) +
      path('M70 252h493l-10 15H82Z', mist) +
      box(87, 116, 55, 111, steel, ink, 5) +
      box(105, 226, 89, 10, ink) +
      box(140, 131, 53, 73, '#566e68') +
      box(188, 128 - jaw, 22, 16, brass) +
      box(188, 191 + jaw, 22, 16, brass) +
      box(209, 137, front - 209, 60, '#b8c9c2') +
      (cut > 0 ? box(front, 140, 423 - front, 54, '#8ba7a0') : '') +
      seq(6, (i) => {
        const x = 414 - i * 32
        return x > front ? line(x, 147, x - 4, 158, '#64857b', 1) : ''
      }) +
      ring(115, 139, 4, brass) +
      ring(115, 201, 4, brass) +
      line(
        143,
        149 + 14 * Math.sin(cut * Math.PI * 6),
        185,
        149 + 14 * Math.sin(cut * Math.PI * 6),
        brass,
        2,
      ) +
      line(212, 145, front, 145, paper, 3) +
      line(front, 146, 423, 146, paper, 3) +
      path('M423 166l29 -16v32Z', brass) +
      box(452, 135, 47, 64, steel) +
      path('M452 199h45l20 37h-86Z', mist) +
      line(68, 167, 543, 167, ink, 1, '9 5') +
      action(2, path(`M${front} ${toolY - 2}l25 13v19h-25Z`, brass)) +
      box(front - 4, toolY + 28, 44, 9, steel) +
      action(3, path(`M332 ${167 - gap}v-14h39m-39 14h28m-28 ${gap * 2}h28m-28 0v14h39`, 'none', red, 4)) +
      label(168, 91, 'Bağlama', 19) +
      label(377, 86, measured === 1 ? 'Ölçülen çap 18 mm' : 'Başlangıç çapı 20 mm', 19) +
      label(
        340,
        295,
        cut === 0
          ? 'Takım başlangıçta'
          : measured === 1
            ? 'Mil durdu · bağımsız ölçüm'
            : 'Takımın ilerleme ekseni',
        19,
      )
    const reading =
      p >= 3
        ? 'Dönüş durdu · ölçülen çap 18 mm'
        : p > 1 && p <= 2
          ? `Geçiş %${fmt(Math.round(cut * 100))} · kesilen bölgede çap 18 mm`
          : p > 2
            ? 'Dönüş durdu · ölçüm çeneleri yaklaşıyor'
            : `Başlangıç çapı 20 mm · ${p >= 1 ? 'mil bağlı' : 'bağlama hazırlığı'}`
    return { svg, reading }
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
  frame(p) {
    const seconds = clamp(p, 2) * 15,
      liters = seconds / 5,
      head = 1 + between(p, 2, 3),
      low = 117 + head * 62
    const level = 240 - 20 * liters,
      hand = -90 + seconds * 6
    const svg =
      heading('Debi ve düşü', 'Hacim / zaman · düşey mesafe') +
      path('M56 77h49v18H89v12H72V92H56Z', steel) +
      (p > 0 && p < 2 ? line(81, 106, 81, level, water, 5) : '') +
      path('M62 111l8 130h107l9 -130', 'none', ink, 3) +
      path(
        `M${70 - (240 - level) * 0.06} ${level}h${107 + (240 - level) * 0.12}L177 240H70Z`,
        '#90c8ca',
        water,
        1,
      ) +
      seq(
        7,
        (i) =>
          line(153, 240 - i * 20, 177, 240 - i * 20, ink, i % 2 === 0 ? 2 : 1) +
          (i % 2 === 0 ? label(199, 245 - i * 20, `${i} L`, 16) : ''),
      ) +
      ring(274, 164, 43, paper, ink, 3) +
      seq(12, (i) => `<g transform="rotate(${i * 30} 274 164)">${line(274, 124, 274, 129, ink)}</g>`) +
      `<g transform="rotate(${hand} 274 164)">${line(274, 164, 305, 164, red, 3)}</g>` +
      ring(274, 164, 4, ink) +
      label(273, 237, `${fmt(seconds)} s`, 22) +
      line(348, 68, 348, 277, '#b4bcaa', 1) +
      path('M377 116h66v28h-66Z', mist) +
      line(375, 117, 461, 117, water, 4) +
      path(`M499 ${low}h76v26h-76Z`, mist) +
      line(494, low, 580, low, water, 4) +
      line(467, 117, 467, low, red) +
      line(458, 117, 477, 117, red) +
      line(458, low, 477, low, red) +
      label(521, 168, `${fmt(head)} m`, 21) +
      label(125, 282, `${fmt(liters)} L`, 22) +
      label(484, 278, 'Düşü cetveli', 19)
    return {
      svg,
      reading: `${fmt(liters)} L / ${fmt(seconds)} s · ${seconds > 0 ? '0,2 L/s' : 'ölçüm bekleniyor'} · Kayıtlı düşü ${fmt(head)} m`,
    }
  },
}

function wheelFace(x: number, y: number, r: number, turns: number, paddles: boolean) {
  return (
    ring(x, y, r, paper, ink, 3) +
    `<g transform="rotate(${360 * (turns % 1)} ${x} ${y})">` +
    seq(
      paddles ? 12 : 6,
      (i) =>
        `<g transform="rotate(${(i * 360) / (paddles ? 12 : 6)} ${x} ${y})">` +
        line(x, y, x, y - r + 3, steel, 5) +
        (paddles ? path(`M${x - 4} ${y - r + 9}l14 -4v9l-14 4Z`, brass, ink, 1) : '') +
        '</g>',
    ) +
    ring(x, y - r + 12, 6, red, paper, 2) +
    '</g>' +
    ring(x, y, 9, brass)
  )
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
  frame(p) {
    const a = between(p, 0.5, 1),
      b = between(p, 1.5, 2),
      c = between(p, 2.5, 3)
    const inTurns = 2 * a + 3 * b + 2 * c,
      outTurns = 2 * a + 2 * c,
      open = Math.round(p) === 2
    const svg =
      heading('Çarktan yüke', 'Eşit gözlem aralıkları') +
      path('M28 88h80l27 21 -11 10 -23 -17H28Z', mist) +
      path('M29 84h81l31 24', 'none', water, 4) +
      (p > 0
        ? seq(4, (i) => {
            const pos = (i / 4 + p * 1.5) % 1
            return line(108 + pos * 40, 86 + pos * 27, 113 + pos * 40, 90 + pos * 27, water, 2)
          })
        : '') +
      path('M32 226q24 -8 49 0t51 0t52 0t53 0v9H32Z', '#a0cdd0', water, 1) +
      path('M140 228l25 -72h22l30 72Z', steel) +
      path('M444 224l20 -58h23l24 58Z', steel) +
      box(157, 147, 166, 13, '#9aafa7') +
      box(345, 147, 153, 13, '#9aafa7') +
      action(1, wheelFace(162, 155, 65, inTurns, true)) +
      action(3, wheelFace(477, 155, 46, outTurns, false)) +
      box(296, 139, 23, 30, brass, ink, 3) +
      action(2, box(open ? 344 : 319, 139, 25, 30, steel, ink, 3)) +
      line(118, 78, 135, 92, red) +
      label(124, 263, `Giriş ${fmt(inTurns)} tur`, 20) +
      label(479, 263, `Çıkış ${fmt(outTurns)} tur`, 20) +
      label(335, 213, open ? 'Kaplin açık' : 'Kaplin bağlı', 18) +
      line(335, 191, 324, 171, ink, 1) +
      label(319, 296, 'Kırmızı işaret bir tam dönüşü gösterir.', 17)
    return {
      svg,
      reading: `Giriş ${fmt(inTurns)} tur · Çıkış ${fmt(outTurns)} tur · ${open ? 'Aktarım kesik' : 'Yük bağlı'}`,
    }
  },
}
function valve(x: number, y: number, open: boolean) {
  return (
    path(`M${x - 14} ${y - 8}l28 16v-16l-28 16Z`, paper, ink, 2) +
    line(x, y - 3, x, y - 22, ink) +
    line(
      open ? x - 12 : x,
      open ? y - 22 : y - 30,
      open ? x + 12 : x,
      open ? y - 22 : y - 15,
      open ? green : red,
      4,
    )
  )
}
function home(x: number, y: number) {
  return (
    path(`M${x - 23} ${y + 3}v30h46V${y + 3}Z`, '#e3ceb0') +
    path(`M${x - 30} ${y + 5}l30 -24 29 24Z`, brass) +
    box(x - 6, y + 16, 12, 17, mist)
  )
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
  frame(p) {
    const step = Math.round(p),
      open = step === 0 || step === 3
    const pipe = (d: string, active: boolean) =>
      path(d, 'none', ink, 11) + path(d, 'none', active ? water : '#c5c4b8', 6)
    const svg =
      heading('Dağıtım krokisi', 'Tek depo · iki kol') +
      path('M39 105h83v92H39Z', mist) +
      box(44, 130, 73, 62, '#8ac4cc', water) +
      line(44, 128, 118, 128, water, 3) +
      path('M31 106l49 -23 49 23Z', steel) +
      label(81, 225, 'Depo', 20) +
      pipe('M123 154H255V106H457', true) +
      pipe('M255 154v60h95', true) +
      pipe('M350 214h107', open) +
      ring(255, 154, 7, ink) +
      valve(351, 106, true) +
      action(open ? 1 : 3, valve(350, 214, open)) +
      home(486, 95) +
      home(486, 203) +
      label(520, 111, 'Atölye', 18, 'start') +
      label(520, 220, 'Avlu', 18, 'start') +
      label(329, 73, 'A · açık', 19) +
      label(330, 267, open ? 'B · açık' : 'B · kapalı', 19, 'middle', open ? green : red) +
      (step === 3 ? label(328, 299, 'Bakım sonrası iki kol da kontrol edildi.', 17, 'middle', green) : '') +
      (step === 2
        ? ring(415, 214, 16, 'none', red, 3) +
          path('M415 231v15h66', 'none', red) +
          label(482, 266, 'Bakım noktası', 17, 'start', red)
        : '')
    return {
      svg,
      reading: `A kolu besleniyor · B kolu ${open ? 'besleniyor' : step === 2 ? 'bakımda' : 'ayrıldı'} · ${open ? 2 : 1} etkin kol`,
    }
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
  frame(p) {
    const a = between(p, 0, 1),
      b = between(p, 1, 2),
      c = between(p, 2, 3)
    const rpm = 60 * (a + b - c),
      volts = rpm * 0.03
    // Each leg represents one model second; integrate angular speed to place the crank.
    const turns = 0.5 * a * a + b + 0.5 * b * b + 2 * c - 0.5 * c * c
    const needle = ((190 - volts * 47) * Math.PI) / 180
    const svg =
      heading('Kranklı jeneratör', 'Sabit yük • temsilî doğru akım modeli') +
      path('M211 127v-28h293v28m0 58v24H211v-28M377 99v21m0 58v31', 'none', steel, 4) +
      box(159, 125, 103, 60, '#839e91', ink, 8) +
      box(168, 133, 83, 44, '#d6ddd0', ink, 4) +
      path(
        'M174 162h8q-5 -24 3 -24t6 24q-4 -24 4 -24t5 24q-3 -24 5 -24t5 24q-3 -24 5 -24t5 24h13',
        'none',
        '#ac713d',
        3,
      ) +
      line(174, 168, 242, 168, steel, 2) +
      box(171, 184, 79, 12, steel) +
      box(140, 149, 20, 12, brass) +
      ring(127, 155, 32, steel) +
      `<g transform="rotate(${turns * 360} 127 155)">${line(127, 155, 103, 135, brass, 8)}${ring(104, 135, 8, ink)}</g>` +
      ring(127, 155, 5, brass) +
      ring(377, 151, 36, paper, ink, 2) +
      path('M351 163q26 -56 52 0', 'none', steel) +
      line(377, 159, 377 + 27 * Math.cos(needle), 159 - 27 * Math.sin(needle), red, 3) +
      ring(377, 159, 4, ink) +
      label(377, 178, 'V', 15) +
      path('M504 125v7l-10 5 20 8 -20 8 20 8 -20 8 10 5v11', 'none', red, 3) +
      ring(211, 99, 4, ink) +
      ring(211, 209, 4, ink) +
      label(130, 244, 'Krank', 18) +
      label(219, 245, 'Jeneratör', 18) +
      label(375, 245, `${fmt(volts)} V`, 22) +
      label(505, 245, 'Sabit yük', 18) +
      label(319, 284, `${fmt(rpm)} tur/dk`, 21)
    return { svg, reading: `Krank ${fmt(rpm)} tur/dk · Sabit yük uçlarında ${fmt(volts)} V` }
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
  frame(p) {
    const hours = Math.min(2, p),
      energy = 10 * hours,
      off = Math.round(p) === 3,
      elapsed = hours + between(p, 2.5, 3),
      plotX = 98 + 146 * hours,
      now = 98 + 146 * elapsed
    const svg =
      heading('Güç-zaman grafiği', 'Taralı alan = harcanan enerji') +
      seq(
        4,
        (i) =>
          line(98 + i * 146, 91, 98 + i * 146, 238, '#d4d8c8', 1, '4 5') +
          label(98 + i * 146, 261, `${i}`, 17),
      ) +
      seq(
        3,
        (i) =>
          line(98, 236 - i * 60, 552, 236 - i * 60, '#d4d8c8', 1, '4 5') +
          label(79, 242 - i * 60, `${i * 5}`, 17, 'end'),
      ) +
      box(98, 116, 146 * hours, 120, '#a8c9b0', 'none') +
      seq(Math.floor(hours * 16), (i) => line(99 + 9 * i, 231, 105 + 9 * i, 223, green, 1)) +
      line(98, 116, plotX, 116, green, 4) +
      (off ? path(`M390 116v120H${now}`, 'none', red, 4) : '') +
      line(98, 237, 554, 237, ink) +
      line(98, 238, 98, 85, ink) +
      ring(now, off ? 236 : 116, 6, brass, ink) +
      label(97, 76, 'W', 18) +
      label(578, 261, 'saat', 17) +
      label(322, 296, `${fmt(energy)} Wh`, 23) +
      (hours > 0.55 ? label((98 + plotX) / 2, 185, `${fmt(energy)} Wh`, 21) : '')
    return {
      svg,
      reading: `Süre ${fmt(elapsed)} saat · Güç ${off ? '0' : '10'} W · Harcanan enerji ${fmt(energy)} Wh`,
    }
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
  frame(p) {
    const contents = ['Depo', '6 L', '09.00']
    const step = Math.round(p)
    const normal = between(p, 0, 0.5),
      resend = between(p, 2, 2.5)
    const arrived = contents.map((_, i) => (i === 1 ? step >= 3 : step >= 1))
    const row = (x: number, y: number, i: number, has: boolean) =>
      box(x, y, 149, 40, has ? '#cfdfcb' : paper, has ? ink : steel, 4) +
      line(x + 33, y + 3, x + 33, y + 37, steel, 1) +
      label(x + 17, y + 27, `${i + 1}`, 18) +
      label(x + 89, y + 27, has ? contents[i] : '···', 19)
    const svg =
      heading('Sıra numaralı aktarım', 'Aynı mesaj • üç alan') +
      label(117, 78, 'Gönderen', 19) +
      label(523, 78, 'Alıcı', 19) +
      contents
        .map((s, i) => {
          const y = 93 + i * 55,
            t = i === 1 ? resend : normal
          return (
            row(43, y, i, true) +
            row(447, y, i, arrived[i]) +
            line(198, y + 20, 439, y + 20, i === 1 && !arrived[i] ? red : steel, 1, '4 5') +
            (t > 0 && t < 1
              ? ring(209 + 218 * t, y + 20, 13, brass) + label(209 + 218 * t, y + 25, `${i + 1}`, 14)
              : '') +
            (i === 1 && step >= 2 && step < 3
              ? path('M425 274H211l8 -5m-8 5l8 5', 'none', red, 3) +
                label(320, 300, '2. parçayı yinele', 16, 'middle', red)
              : '') +
            (step >= 3 && s === '6 L' ? label(320, y + 12, '2 · 6 L', 15) : '')
          )
        })
        .join('')
    return {
      svg,
      reading: `Alıcıda ${arrived.filter(Boolean).length}/3 parça · ${step >= 3 ? 'İçerik ve sıra eşleşti' : step >= 2 ? 'Geri istek 2' : step >= 1 ? 'Eksik sıra 2' : 'Aktarım hazırlanıyor'}`,
    }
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
  frame(p) {
    const radio = Math.round(15 * between(p, 0, 1)),
      light = Math.round(10 * between(p, 1, 2)),
      free = 25 - radio - light,
      requested = Math.round(p) === 3 ? 8 : 0
    const cell = (i: number) => {
      const x = 59 + (i % 5) * 36,
        y = 87 + Math.floor(i / 5) * 34
      return (
        box(x, y, 32, 30, i < radio ? '#9bb9a4' : i < radio + light ? '#efcd82' : paper, steel, 3) +
        (i < radio
          ? path(`M${x + 6} ${y + 16}h5l3 -7 3 14 3 -7h6`, 'none', ink, 1.5)
          : i < radio + light
            ? ring(x + 16, y + 15, 5, paper, ink, 1.5) +
              seq(
                4,
                (j) =>
                  `<g transform="rotate(${j * 90} ${x + 16} ${y + 15})">${line(x + 16, y + 4, x + 16, y + 7, ink, 1)}</g>`,
              )
            : '')
      )
    }
    const row = (i: number, name: string, amount: string, fill: string) =>
      box(299, 88 + i * 55, 280, 42, fill, steel, 4) +
      label(314, 115 + i * 55, name, 18, 'start') +
      label(563, 115 + i * 55, amount, 19, 'end')
    const svg =
      heading('Kesinti bütçesi', 'Her kare 1 Wh') +
      box(48, 77, 198, 181, '#d3dbcc', ink, 8) +
      box(123, 68, 48, 9, steel) +
      seq(25, cell) +
      action(1, row(0, 'Haberleşme', `${radio} Wh`, '#d4e3d3')) +
      action(2, row(1, 'Çalışma ışığı', `${light} Wh`, '#f3dfaa')) +
      action(3, row(2, 'Ek lamba', requested ? '8 Wh bekliyor' : '—', paper)) +
      label(147, 289, `${free} Wh serbest`, 19) +
      label(433, 291, `${radio + light} / 25 Wh ayrıldı`, 20)
    return {
      svg,
      reading: `${radio} Wh haberleşme + ${light} Wh ışık + ${free} Wh serbest = 25 Wh${requested ? ' · Bekleyen yük için 8 Wh eksik' : ''}`,
    }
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
