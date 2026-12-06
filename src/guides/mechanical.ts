import type { GuidedLesson } from './types'

const palette = {
  ink: '#24382f', muted: '#54645a', paper: '#f8f0dc', linen: '#fff9ec', rule: '#b7a98a',
  iron: '#4b675d', shadow: '#344d43', mint: '#9bb4a0', teal: '#467563',
  oak: '#b28752', darkOak: '#765637', grain: '#d3ab6c', brass: '#bc8841',
  orange: '#a04c33', amber: '#f5d4a2', greenLight: '#dbe9db', copper: '#b77048',
}

const c = palette
const n = (value: number) => Number(value.toFixed(2))
const number = (value: number) => n(value).toLocaleString('tr-TR', { maximumFractionDigits: 2 })
const signed = (value: number) => n(value) < 0 ? '−' + number(Math.abs(value)) : n(value) > 0 ? '+' + number(value) : '0'
const text = (x: number, y: number, s: string, size = 17, color = c.ink, weight = 600, anchor = 'start') =>
  `<text x="${n(x)}" y="${n(y)}" fill="${color}" font-family="system-ui, sans-serif" font-weight="${weight}" font-size="${size}" text-anchor="${anchor}">${s}</text>`
const rect = (x: number, y: number, width: number, height: number, fill: string, stroke = 'none', radius = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`
const circle = (x: number, y: number, radius: number, fill: string, stroke = 'none', weight = 1) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`
const line = (x: number, y: number, u: number, v: number, stroke = c.ink, width = 2, dash = '') =>
  `<path d="M${n(x)} ${n(y)}L${n(u)} ${n(v)}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
const path = (definition: string, fill: string, stroke = 'none', width = 1) =>
  `<path d="${definition}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
const group = (body: string, attributes = '') => `<g${attributes ? ' ' + attributes : ''}>${body}</g>`
const target = (step: number, description: string, body: string) => group(body,
  `data-guide-step="${step}" aria-label="${description}" style="cursor:pointer"`)
const screw = (x: number, y: number) => circle(x, y, 3.3, '#d9c094', c.darkOak) + line(x - 1.6, y + 1, x + 1.6, y - 1, c.darkOak, .8)
const centerMark = (x: number, y: number, color: string) =>
  circle(x, y, 6.5, c.linen, color, 1.2) + line(x - 9, y, x + 9, y, color, 1.2) + line(x, y - 9, x, y + 9, color, 1.2)
const backing = (title: string) => rect(0, 0, 640, 320, c.paper) + line(24, 59, 616, 59, c.rule, 1) + text(26, 45, title, 24, c.ink, 730)
const panel = (x: number, y: number, w: number, h: number, title?: string) =>
  rect(x, y, w, h, c.linen, c.rule, 9) + (title ? text(x + 13, y + 24, title, 15, c.muted, 670) : '')
const chip = (x: number, y: number, w: number, title: string, value: string, active = false) =>
  rect(x, y, w, 55, active ? c.greenLight : c.linen, c.rule, 7) + text(x + 11, y + 19, title, 14, c.muted, 620) +
  text(x + 11, y + 43, value, 21, active ? c.teal : c.ink, 760)

function deck(x: number, y: number, width: number, depth = 24) {
  const rise = depth * .48
  return path(`M${x + 8} ${y + 16}h${width + depth}l-11 15h-${width + depth}Z`, '#51473416') +
    path(`M${x} ${y}h${width}l${depth} -${rise}v12l-${depth} ${rise}h-${width}Z`, c.darkOak, '#634b34') +
    path(`M${x} ${y}l${depth} -${rise}h${width}l-${depth} ${rise}Z`, c.grain, c.darkOak) +
    line(x + 12, y + 5, x + width - 12, y + 5, c.oak, 1) + screw(x + 20, y - 1) + screw(x + width - 12, y - 1)
}

function measure(x: number, y: number, u: number, v: number, color: string) {
  const angle = Math.atan2(v - y, u - x)
  const perpendicular = angle + Math.PI / 2
  const cap = (a: number, b: number) => line(a - Math.cos(perpendicular) * 5, b - Math.sin(perpendicular) * 5,
    a + Math.cos(perpendicular) * 5, b + Math.sin(perpendicular) * 5, color, 1.5)
  return line(x, y, u, v, color, 1.5) + cap(x, y) + cap(u, v)
}

function progress(values: number[], position: number) {
  const index = Math.min(values.length - 1, Math.max(0, Number.isFinite(position) ? position : 0))
  const previous = Math.floor(index)
  return values[previous] + (values[Math.min(previous + 1, values.length - 1)] - values[previous]) * (index - previous)
}

const phase = (position: number, last: number) => Math.max(0, Math.min(last, Math.round(position)))

export function alignmentHeights(position: number): [number, number] {
  return [22, progress([15, 15, 16, 22, 23, 22], position)]
}

const straightedge: GuidedLesson = {
  steps: [
    { title: 'İlk izi bırak', text: 'Çıtayı iki sabit uca dayayıp çiz. Tek iz, orta sapmanın ne kadar olduğunu göstermez.' },
    { title: 'Çıtayı ters çevir', text: 'Çıta öbür yüzüne çevrilirken iki uç aynı pimlerde kalır.' },
    { title: 'İki izi karşılaştır', text: 'Ortadaki 6 mm açıklık, iki yöndeki ayrı ayrı 3 mm sapmadan oluşur.' },
    { title: 'Düz çıtayı karşılaştır', text: 'Düz örneği de aynı iki uçtan çevir. İki iz bütün boy boyunca çakışır.' },
  ],
  frame(position) {
    const bend = progress([3, 3, 3, 0], position)
    const lift = progress([0, 32, 0, 0], position)
    const reveal = progress([0, 0, 1, 1], position)
    const active = phase(position, 3)
    const amplitude = bend * 8
    const trace = (direction: number) => `M84 160 Q238 ${n(160 - direction * amplitude * 2)} 392 160`
    const facing = active > 0 ? -1 : 1
    const edge = 150 - lift
    const board = path(`M84 ${n(edge + 11)}Q238 ${n(edge + 11 - facing * amplitude * 2)} 392 ${n(edge + 11)}l13 -19q-159 ${n(-facing * amplitude * 2)} -308 0Z`,
      c.oak, c.darkOak, 1.4) + line(105, edge - 4, 159, edge - 4, c.grain, 2) + line(308, edge - 5, 385, edge - 5, c.grain, 2)
    const trade = bend ? 'Orta sapma ' + number(bend) + ' mm' : 'Düz yüzey · izler çakıştı'
    const zoom = panel(445, 79, 167, 146, 'Orta nokta') + line(462, 155, 594, 155, c.rule, 1, '4 5') +
      path(`M466 ${n(155 - amplitude)}H592`, 'none', c.teal, 3) +
      group(path(`M466 ${n(155 + amplitude)}H592`, 'none', c.orange, 3) + measure(552, 155 - amplitude, 552, 155 + amplitude, c.ink), `opacity="${n(reveal)}"`) +
      text(531, 210, reveal > .98 ? number(2 * bend) + ' mm' : 'Tek iz', 24, c.ink, 750, 'middle')
    const svg = backing('Aynı uçlar, iki iz') + deck(40, 229, 375) + rect(63, 91, 353, 122, c.linen, c.rule, 3) +
      target(Math.min(3, active + 1), 'Çıtanın sonraki konumu', board) +
      path(trace(1), 'none', c.teal, 2.8) + group(path(trace(-1), 'none', c.orange, 2.8), `opacity="${n(reveal)}"`) +
      [84, 392].map(x => circle(x, 160, 5.3, c.brass, c.darkOak)).join('') + zoom +
      chip(445, 239, 167, 'İki izden', reveal > .98 ? number(bend) + ' mm' : '—', reveal > .98)
    return { svg, reading: reveal > .98 ? 'İki iz arası ' + number(2 * bend) + ' mm. ' + trade + '.' : 'İki uç pimi sabit. Çıtayı çevirerek ikinci izi karşılaştır.' }
  },
}

function rulerStrip(x: number, y: number, pitch: number, fill: string) {
  const width = pitch * 5 + 30
  return path(`M${n(x - 10)} ${y}h${n(width)}l9 -8h-${n(width)}Z`, c.grain, c.darkOak) +
    rect(x - 10, y, width, 26, fill, c.ink, 1) +
    Array.from({ length: 21 }, (_, index) => {
      const at = x + index * pitch / 4
      return line(at, y + 26, at, y + (index % 4 ? 18 : 10), c.ink, index % 4 ? 1 : 1.5)
    }).join('') + screw(x + width - 17, y + 11)
}

const ruleLesson: GuidedLesson = {
  steps: [
    { title: 'İki ucu da gör', text: 'Sabit ana cetvelin altında kopya var. Kopyanın sıfırı 5 mm ileride, aralıkları 11 mm.' },
    { title: 'Sıfırı çakıştır', text: 'Kopyayı geri kaydır ve iki başlangıç işaretini aynı düşey doğruda buluştur.' },
    { title: 'Son çizgiyi karşılaştır', text: 'Başlangıç doğru olsa da kopyanın beşinci çizgisi 55 mm’ye gelir. Ana cetvel 50 mm’de kalır.' },
    { title: 'Aralığı düzelt', text: 'Beş eşit aralığın her birini 10 mm’ye getir. Başlangıç ve bitiş çizgileri birlikte çakışır.' },
  ],
  frame(position) {
    const offset = progress([5, 0, 0, 0], position)
    const spacing = progress([11, 11, 11, 10], position)
    const end = offset + 5 * spacing
    const scale = 4.5
    const start = 66
    const close = (x: number, title: string, difference: number, selector: number) => target(selector, title,
      panel(x, 220, 266, 76, title) +
      (phase(position, 3) === selector ? rect(x + 2, 222, 262, 72, 'none', c.orange, 4) : '') +
      line(x + 143, 253, x + 143, 281, c.teal, 2) +
      line(x + 143 + difference * 7, 261, x + 143 + difference * 7, 285, c.orange, 2, '3 2') +
      text(x + 13, 280, signed(difference) + ' mm', 22, difference ? c.orange : c.teal, 740))
    const svg = backing('Referans ve kopya') + deck(45, 183, 393) +
      rulerStrip(start, 88, 10 * scale, c.mint) + target(1, 'Kopyayı sıfıra kaydır', rulerStrip(start + offset * scale, 134, spacing * scale, c.amber)) +
      text(455, 109, 'Ana cetvel', 21, c.teal, 710) + text(455, 154, 'Kopya', 21, c.orange, 710) +
      line(start, 114, start, 164, c.teal, 1.2, '3 4') + line(start + 50 * scale, 114, start + 50 * scale, 164, c.teal, 1.2, '3 4') +
      close(31, 'Sıfır çizgisi', offset, 1) + close(343, 'Son çizgi', end - 50, 2)
    return { svg, reading: 'Sıfır kayması ' + signed(offset) + ' mm. Kopyanın beşinci çizgisi ' + number(end) + ' mm, referans 50 mm.' }
  },
}

const area: GuidedLesson = {
  steps: [
    { title: 'İki kenarı karşılaştır', text: 'Gönye, iki kenarın birbiriyle dik olup olmadığını kontrol eden sabit açılı bir araçtır.' },
    { title: 'Dik köşeyi kur', text: 'Gönye iç köşeye tam oturunca iki kenar arasındaki açı 90° olur.' },
    { title: 'İlk sırayı doldur', text: 'Uzunluk 4 m. Birim kareler bir sırada dört genişlik birimi kaplar.' },
    { title: 'Üç sırayı say', text: 'Genişlik boyunca üç sıra var. 4 × 3 = 12 kare, yani 12 m² eder.' },
  ],
  frame(position) {
    const angle = progress([67, 90, 90, 90], position)
    const count = Math.round(progress([0, 0, 4, 12], position))
    const origin = [128, 103]
    const side = 49
    const angleRad = angle * Math.PI / 180
    const xRise = side * Math.cos(angleRad) - 10 * Math.sin(angleRad)
    const yRise = 44 * Math.sin(angleRad)
    const cell = (x: number, y: number): [number, number] => [origin[0] + x * side + xRise * y, origin[1] + y * yRise]
    const point = (x: number, y: number) => cell(x, y).map(n).join(' ')
    const tiles = Array.from({ length: 12 }, (_, index) => {
      const x = index % 4
      const y = Math.floor(index / 4)
      return path(`M${point(x, y)}L${point(x + 1, y)} ${point(x + 1, y + 1)} ${point(x, y + 1)}Z`,
        index < count ? c.mint : c.linen, c.teal, 1.2)
    }).join('')
    const square = target(1, 'Gönyeyi dik köşeye yerleştir', path('M113 93h92v13h-70v69h-22Z', c.brass, c.darkOak, 1.6) +
      path('M118 99h72M119 108v55', 'none', c.grain, 2) + screw(122, 103))
    const svg = backing('Gönye ve birim kareler') + deck(42, 263, 405) + tiles + square +
      measure(128, 80, 324, 80, c.teal) + text(226, 76, '4 m', 17, c.teal, 730, 'middle') +
      measure(425, 103, 425, 235, c.teal) + text(440, 176, '3 m', 17, c.teal, 700) +
      chip(485, 81, 129, 'İç köşe', number(angle) + '°') +
      target(2, 'İlk kare sırasını doldur', chip(485, 156, 129, 'Dolu kare', String(count), count > 0)) +
      target(3, 'Üç sırayı say', chip(485, 229, 129, 'Alan', count + ' m²', count === 12))
    return { svg, reading: count === 12 ? '90° köşe. 4 m × 3 m = 12 m².' : 'İç köşe ' + number(angle) + '°. 12 birim karenin ' + count + ' tanesi yerleşti.' }
  },
}

function specimen(x: number, y: number, width: number, material: string) {
  return path(`M${n(x)} ${n(y - width / 2)}l12 -10h142l-10 10Z`, material, c.ink) +
    rect(x, y - width / 2, 145, width, material, c.ink, 2) +
    path(`M${n(x + 145)} ${n(y - width / 2)}l10 -10v${n(width)}l-10 10Z`, c.shadow, c.ink) +
    line(x + 12, y - width / 2 + 10, x + 129, y - width / 2 + 10, c.grain, 1.3) + screw(x + 17, y + 5)
}

const fit: GuidedLesson = {
  steps: [
    { title: 'Mastarı kur', text: 'Aynı 22 mm’lik yuvada iki örneği sırayla karşılaştır.' },
    { title: 'İlk parçayı yerleştir', text: '22 mm’lik birinci örnek mastarın iki kenarı arasına oturur.' },
    { title: 'İkinci köşeye bak', text: 'İkinci örnek 24 mm. Fazla 2 mm, girişteki köşesinin mastara dayanmasına neden olur.' },
    { title: 'Aynı yuvada yeniden sına', text: '21 mm’lik düzeltilmiş örnek geçer. 22 mm’lik yuvada 1 mm açıklık kalır.' },
  ],
  frame(position) {
    const first = phase(position, 3) < 2
    const width = first ? 22 : progress([24, 24, 24, 21], position)
    const approach = progress([88, 226, 124, 227], position)
    const move = width > 22 ? Math.min(124, approach) : approach
    const inSlot = width <= 22 && move > 210
    const excess = width - 22
    const status = inSlot ? excess ? number(-excess) + ' mm boşluk' : 'Tam geçme' : excess > .1 && !first ? 'Girişte durdu' : 'Yaklaşıyor'
    const oversize = Math.max(0, excess) * 6
    const corner = panel(450, 81, 163, 144, 'Köşe kesiti') + rect(475, 124, 112, 17, c.iron, c.ink, 1) +
      rect(475, 180, 112, 16, c.iron, c.ink, 1) + rect(483, 141 - oversize, 86, Math.min(52, width * 1.54), first ? c.grain : c.mint, c.ink, 1) +
      (oversize > .5 ? path('M481 142l11 -9m-3 12l12 -11m-1 11l8 -8', 'none', c.orange, 2) : '') +
      text(531, 215, signed(excess) + ' mm', 22, excess > 0 ? c.orange : c.teal, 740, 'middle')
    const svg = backing('İki parça, aynı mastar') + deck(40, 240, 385) + rect(280, 104, 132, 113, c.mint, c.ink, 8) +
      path('M281 126h131l8 -8h-131Zm0 82h131l8 -8h-131Z', c.iron, c.shadow) +
      rect(281, 132, 131, 10, c.shadow, c.ink) + rect(281, 185, 131, 11, c.shadow, c.ink) +
      line(280, 142, 415, 142, c.teal, 2) + line(280, 185, 415, 185, c.teal, 2) +
      [288, 349, 401].map(x => screw(x, 133) + screw(x, 197)).join('') +
      target(Math.min(3, phase(position, 3) + 1), 'Sonraki geçmeyi incele', specimen(move, 163.5, width * 1.95, first ? c.grain : c.mint)) +
      text(50, 272, first ? 'I. parça' : 'II. parça', 20, c.muted, 660) + text(154, 272, number(width) + ' mm', 23, c.ink, 740) +
      corner + chip(450, 237, 163, '22 mm yuva', status, inSlot)
    return { svg, reading: (first ? 'Birinci' : 'İkinci') + ' parça ' + number(width) + ' mm. ' + status + '.' }
  },
}

const lever: GuidedLesson = {
  steps: [
    { title: 'Yükün kolunu bul', text: '6 N yükün düşey doğrusu destekten 2 cm uzakta. Bu tarafın momenti 12 N·cm.' },
    { title: 'Aynı uzaklıkta dene', text: '3 N kuvveti karşı tarafta 2 cm uzağa uygula. 6 N·cm, yükün momentinden küçük.' },
    { title: 'Kuvvet kolunu uzat', text: '3 N aynı kaldı. Kuvvet kolu 4 cm olunca iki tarafta da 12 N·cm var ve kol yatay.' },
    { title: 'Dengeyi geç', text: 'Kuvvet kolunu 5 cm’ye uzatırsan 15 N·cm olur. Bu kez kuvvet tarafı aşağı iner.' },
  ],
  frame(position) {
    const load = 6
    const loadArm = 2
    const force = progress([0, 3, 3, 3], position)
    const forceArm = progress([2, 2, 4, 5], position)
    const loadMoment = load * loadArm
    const forceMoment = force * forceArm
    const balanceMoment = n(loadMoment - forceMoment)
    const angle = -Math.tanh(balanceMoment / 10) * 12
    const pivot = { x: 250, y: 176 }
    const armScale = 31
    const radians = angle * Math.PI / 180
    const end = (offset: number) => [pivot.x + offset * Math.cos(radians), pivot.y + offset * Math.sin(radians)] as const
    const [xLoad, yLoad] = end(-loadArm * armScale)
    const [xForce, yForce] = end(forceArm * armScale)
    const arrow = (x: number, top: number, bottom: number, color: string) => line(x, top, x, bottom, color, 2.6) +
      path(`M${n(x - 5)} ${n(bottom - 7)}l5 7 5 -7`, 'none', color, 2.6)
    const beam = group(path('M65 164h364l11 11-11 7H65Z', c.oak, c.darkOak, 1.3) +
      rect(65, 164, 364, 14, c.grain, c.darkOak, 2) +
      Array.from({ length: 11 }, (_, i) => line(95 + i * armScale, 177, 95 + i * armScale, i === 5 ? 164 : 170, c.darkOak, 1)).join(''),
    `transform="rotate(${n(angle)} ${pivot.x} ${pivot.y})"`)
    const supports = path('M216 228h67l-28 -49h-9Z', c.iron, c.shadow) + path('M216 228l-8 7h85l-10 -7Z', c.shadow, c.ink) +
      screw(222, 232) + screw(278, 232)
    const loadMark = rect(xLoad - 18, yLoad - 36, 36, 20, c.copper, c.darkOak, 3) + arrow(xLoad, yLoad - 63, yLoad - 40, c.orange) +
      text(xLoad, yLoad - 70, load + ' N', 19, c.orange, 720, 'middle')
    const forceMark = force > .05 ? rect(xForce - 13, yForce - 30, 26, 14, c.mint, c.teal, 3) +
      arrow(xForce, yForce - 53, yForce - 33, c.teal) + text(xForce, yForce - 60, number(force) + ' N', 19, c.teal, 720, 'middle') : ''
    const status = balanceMoment === 0 ? 'Yatay' : balanceMoment > 0 ? 'Yük aşağı' : 'Kuvvet aşağı'
    const svg = backing('Destek ve moment kolları') + deck(43, 255, 397) + supports + beam +
      circle(pivot.x, pivot.y, 10, c.shadow, c.ink) + screw(pivot.x, pivot.y) + loadMark +
      target(Math.min(3, phase(position, 3) + 1), 'Kuvveti ve yerini değiştir', forceMark + circle(xForce, yForce - 20, 21, 'transparent')) +
      line(xLoad, yLoad + 8, xLoad, 269, c.orange, 1, '3 4') + line(xForce, yForce + 8, xForce, 287, c.teal, 1, '3 4') +
      line(pivot.x, 194, pivot.x, 289, c.rule, 1, '3 4') +
      measure(xLoad, 269, pivot.x, 269, c.orange) + measure(pivot.x, 287, xForce, 287, c.teal) +
      text((xLoad + pivot.x) / 2, 290, loadArm + ' cm', 17, c.orange, 720, 'middle') +
      text((xForce + pivot.x) / 2, 281, number(forceArm) + ' cm', 17, c.teal, 720, 'middle') +
      chip(468, 82, 147, 'Yük momenti', loadMoment + ' N·cm') +
      chip(468, 153, 147, 'Kuvvet momenti', number(forceMoment) + ' N·cm') +
      chip(468, 224, 147, 'Kolun durumu', status, !balanceMoment)
    return { svg, reading: 'Yük ' + loadMoment + ' N·cm, karşı kuvvet ' + number(forceMoment) + ' N·cm. ' + status + '.' }
  },
}

function hatch(x: number, y: number, w: number, h: number) {
  let drawing = ''
  for (let at = -h; at < w; at += 7) {
    const start = Math.max(at, 0)
    const finish = Math.min(at + h, w)
    if (finish > start) drawing += line(x + start, y + h - (start - at), x + finish, y + h - (finish - at), c.darkOak, .8)
  }
  return drawing
}

function dialGauge(x: number, y: number, radius: number, difference: number) {
  const start = -Math.PI * 1.26
  const sweep = Math.PI * 1.52
  const point = (angle: number, r: number) => [x + Math.cos(angle) * r, y + Math.sin(angle) * r] as const
  const tickAngle = (value: number) => start + sweep * (value + 8) / 16
  const ticks = Array.from({ length: 17 }, (_, i) => {
    const value = 8 - i
    const angle = tickAngle(value)
    return line(...point(angle, radius - 9), ...point(angle, radius - (value % 4 ? 14 : 18)),
      value ? c.muted : c.teal, value % 4 ? 1 : 1.9)
  }).join('')
  const angle = tickAngle(Math.max(-8, Math.min(8, difference)))
  return circle(x, y, radius, c.shadow, c.ink) + circle(x, y, radius - 4, c.linen, c.darkOak) + ticks +
    text(x + 11, y - radius + 18, '0', 13, c.teal, 770, 'middle') +
    line(x, y, ...point(angle, radius - 9), difference ? c.orange : c.teal, 3.2) +
    circle(x, y, 4.8, c.brass, c.darkOak) + text(x, y + radius + 28, signed(difference) + ' mm', 25,
      difference ? c.orange : c.teal, 760, 'middle')
}

const alignment: GuidedLesson = {
  steps: [
    { title: 'İki merkezi bul', text: 'Birinci yatak 22 mm, ikinci yatak 15 mm. Referans çizgisi birinci merkezden yatay ilerler.' },
    { title: 'Sağ yatağı yakından oku', text: 'Sağ yatak 7 mm alçakta. Gösterge sağ eksi sol farkını −7 mm olarak gösterir.' },
    { title: 'İkinci yatağı 1 mm kaldır', text: 'İkinci merkez 16 mm’ye yükseldi. İlk 15 mm izi yerinde kaldı, gösterge −6 mm oldu.' },
    { title: 'Yatakları hizala', text: 'İki yatak 22 mm. Merkezler aynı doğruya gelir ve gösterge 0 mm okur.' },
    { title: 'Hizayı 1 mm geç', text: 'İkinci yatak 23 mm olunca fark +1 mm olur. İbre işaret değiştirir, mil sağa doğru yükselir.' },
    { title: 'Kesiti hizalı konumda aç', text: '22 mm ayarına dön. Kapakla bilezikleri ayırarak milin ve yatağın hangi yüzlerde birleştiğini gör.' },
  ],
  frame(position) {
    const [fixed, level] = alignmentHeights(position)
    const difference = level - fixed
    const leftY = 153
    const rightY = leftY - difference * 5
    const exploded = progress([0, 0, 0, 0, 0, 1], position)
    const closeUp = phase(position, 5) > 0
    const riser = (x: number, y: number, openness: number) => {
      const top = y - 27 - openness
      return path(`M${x - 36} 234h72l15 -8h-72Z`, c.mint, c.ink) + rect(x - 36, 234, 72, 11, c.iron, c.ink, 2) +
        rect(x - 24, y + 8, 48, 225 - y, c.mint, c.shadow, 4) +
        path(`M${x + 24} ${n(y + 9)}l12 -9v${n(223 - y)}l-12 9Z`, c.shadow, c.ink) +
        circle(x, y, 27, c.iron, c.ink) + circle(x, y, 14, c.linen, c.shadow, 2) +
        path(`M${x - 28} ${n(top + 27)}a28 28 0 0 1 56 0h-11a17 17 0 0 0 -34 0Z`, c.mint, c.shadow, 1.2) +
        screw(x - 23, top + 23) + screw(x + 23, top + 23) + screw(x - 27, 238) + screw(x + 31, 238)
    }
    const leftX = 108
    const rightX = 345
    const axis = (x: number) => leftY + (rightY - leftY) * (x - leftX) / (rightX - leftX)
    const ghost = position > 1 ? centerMark(rightX, 188, c.rule) : ''
    const rightBearing = target(Math.min(5, phase(position, 5) + 1), 'Sağ yatağın sonraki konumu',
      riser(rightX, rightY, exploded * 32) + circle(rightX, rightY, 38, 'transparent'))
    const cutX = 486
    const cutY = 111 - difference * 2.55
    const cutaway = panel(414, 71, 201, 102, 'Sağ yatak kesiti') +
      rect(449, cutY - 12 - 12 * exploded, 91, 9, c.mint, c.iron, 1) + hatch(449, cutY - 12 - 12 * exploded, 91, 9) +
      rect(449, cutY + 8, 91, 10, c.mint, c.iron, 1) + hatch(449, cutY + 8, 91, 10) +
      rect(437, cutY - 4, 151, 8, c.brass, c.darkOak, 2) +
      rect(459 - exploded * 18, cutY - 7, 9, 14, c.iron, c.ink, 2) + rect(519 + exploded * 20, cutY - 7, 9, 14, c.iron, c.ink, 2) +
      line(431, 111, 598, 111, c.teal, 1, '4 4') + centerMark(cutX, cutY, difference ? c.orange : c.teal)
    const svg = backing('Mil ekseni ve referans') + deck(41, 261, 348) + riser(leftX, leftY, 0) + rightBearing +
      path(`M71 ${n(axis(71) - 4)}L387 ${n(axis(387) - 4)}v8L71 ${n(axis(71) + 4)}Z`, c.brass, c.darkOak, 1.2) +
      line(66, leftY, 391, leftY, c.teal, 1.5, '5 5') + ghost +
      centerMark(leftX, leftY, c.teal) + centerMark(rightX, rightY, difference ? c.orange : c.teal) +
      text(leftX, 291, number(fixed) + ' mm', 21, c.teal, 750, 'middle') +
      text(rightX, 291, number(level) + ' mm', 21, difference ? c.orange : c.teal, 750, 'middle') +
      (closeUp ? cutaway : panel(414, 71, 201, 102, 'Merkez farkı') + text(430, 113, 'Sağ eksi sol', 21, c.ink, 700) +
        text(430, 144, 'Aynı referanstan ölç', 16, c.muted, 620)) +
      dialGauge(520, 230, 45, difference)
    const note = difference ? 'Sağdaki merkez ' + number(Math.abs(difference)) + ' mm ' + (difference < 0 ? 'aşağıda' : 'yukarıda') + '.' : 'İki merkez aynı yükseklikte.'
    return { svg, reading: 'Sol ' + number(fixed) + ' mm, sağ ' + number(level) + ' mm. Sağ eksi sol ' + signed(difference) + ' mm. ' + note }
  },
}

function gearShape(x: number, y: number, count: number, rotation: number, fill: string) {
  const pitch = count * 3.7
  const tooth = [[-.5, pitch - 6.1], [-.29, pitch - 6.1], [-.18, pitch], [-.12, pitch + 4.26],
    [.12, pitch + 4.26], [.18, pitch], [.29, pitch - 6.1]]
  const polar = (angle: number, radius: number) => [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius] as const
  const outline = Array.from({ length: count }, (_, index) => tooth.map(([offset, radius]) =>
    polar((index + offset) * 2 * Math.PI / count, radius).map(n).join(' '))).flat().join('L')
  const boltRing = [0, 1, 2, 3, 4, 5].map(index => screw(...polar(index * Math.PI / 3, pitch * .54))).join('')
  return group(group(path('M' + outline + 'Z', c.shadow, c.ink), 'transform="translate(0 5)"') +
    path('M' + outline + 'Z', fill, c.ink, 1.3) + circle(x, y, pitch - 12, 'none', c.shadow, 1.2) +
    circle(x, y, pitch * .34, c.iron, c.ink) + boltRing +
    path(`M${n(x + pitch * .58)} ${y - 2.4}H${n(x + pitch + 2)}v4.8H${n(x + pitch * .58)}Z`, c.amber, c.darkOak) +
    circle(x, y, pitch * .13, c.brass, c.darkOak, 1.5), `transform="rotate(${n(rotation)} ${x} ${y})"`)
}

const gears: GuidedLesson = {
  steps: [
    { title: 'İki dişi işaretle', text: '12 giriş dişi ile 24 çıkış dişi aynı adımla kavraşır. Başlangıç konumu iki çarkta işaretli.' },
    { title: 'Bir giriş turu çevir', text: 'Giriş bir tam tur dönerken çıkış ters yönde yarım tur döner.' },
    { title: 'Bir çıkış turunu say', text: 'İki giriş turuna karşı çıkışta bir ters tur var. Başlangıç işareti yeniden aynı yere gelir.' },
    { title: 'İki tur daha izle', text: 'Dört giriş turu iki ters çıkış turuna karşılık gelir.' },
    { title: 'Altı turu karşılaştır', text: 'Altı giriş turu, 12 ÷ 24 oranıyla üç ters çıkış turu eder.' },
  ],
  frame(position) {
    const turns = progress([0, 1, 2, 4, 6], position)
    const output = -turns * 12 / 24
    const x1 = 132
    const x2 = x1 + (12 + 24) * 3.7
    const y = 174
    const svg = backing('Dişli çiftinin iki tur sayacı') + deck(37, 278, 392) +
      path('M63 118h305l32 -19H96Z', '#ccc5a9', c.rule) + rect(82, 143, 310, 82, '#ddd4b8', c.rule, 9) +
      [91, 378].map(x => screw(x, 150) + screw(x, 216)).join('') +
      target(Math.min(4, phase(position, 4) + 1), 'Giriş çarkını bir sonraki aşamaya çevir', gearShape(x1, y, 12, turns * 360, c.copper)) +
      gearShape(x2, y, 24, 172.5 + output * 360, c.mint) +
      line(177, 90, 177, 164, c.orange, 1, '3 4') + circle(177, 174, 3.4, c.orange) +
      text(389, 108, 'Kavrama', 16, c.muted, 680) + line(381, 112, 215, 113, c.rule, 1) + line(215, 113, 181, 158, c.rule, 1) +
      chip(474, 85, 141, '12 diş · giriş', number(turns) + ' tur') +
      chip(474, 158, 141, '24 diş · çıkış', signed(output) + ' tur', !!turns) +
      text(476, 260, 'Ters yön', 19, c.teal, 720)
    return { svg, reading: '12 dişli giriş ' + number(turns) + ' tur. 24 dişli çıkış ters yönde ' + number(Math.abs(output)) + ' tur.' }
  },
}

const maintenance: GuidedLesson = {
  steps: [
    { title: 'İlk ölçümü başlat', text: 'Kapağı, yağ durumunu ve yatak konumunu not et. Örnek başlangıçta 10 saniyede 4 tur sayılıyor.' },
    { title: 'İlk izi sabitle', text: 'Aynı zaman çizgisinde başlangıç ölçümü saklanır. İkinci deneme bu iz ile birlikte görülecek.' },
    { title: 'Yalnız yatak ayarını değiştir', text: 'Sağ yatağın altına ayar altlığı ekle. Kapağı ve yağ durumunu önceki gibi bırak.' },
    { title: 'Aynı sürede yeniden ölç', text: 'İkinci deneme de 10 saniye sürer. Bu örnekte 5 tur olur, aynı sürede bir tur fark oluşur.' },
  ],
  frame(position) {
    const beforeTime = progress([0, 10, 10, 10], position)
    const afterTime = progress([0, 0, 0, 10], position)
    const height = progress([0, 0, 10, 10], position)
    const before = beforeTime * .4
    const after = afterTime * .5
    const x = 390
    const y = 237
    const tScale = 19.5
    const turnScale = 24
    const chart = panel(369, 74, 250, 215, 'Aynı zaman ölçeği') +
      line(x, y, x + 198, y, c.ink, 1.4) + line(x, y, x, y - 120, c.ink, 1.4) +
      [1, 2, 3, 4, 5].map(turns => line(x, y - turns * turnScale, x + 195, y - turns * turnScale, c.rule, .7, '2 5')).join('') +
      text(x, y + 19, '0 s', 14, c.muted) + text(x + 195, y + 19, '10 s', 14, c.muted, 670, 'end') +
      text(x + 21, y - 100, 'tur', 14, c.muted, 670) +
      line(x, y, x + beforeTime * tScale, y - before * turnScale, c.iron, 3.2) +
      circle(x + beforeTime * tScale, y - before * turnScale, 4.5, c.iron) +
      (afterTime > .001 ? line(x, y, x + afterTime * tScale, y - after * turnScale, c.orange, 3.2, '6 3') +
        circle(x + afterTime * tScale, y - after * turnScale, 4.5, c.orange) : '') +
      text(382, 274, 'Önce ' + number(before), 17, c.iron, 730) + text(502, 274, 'Sonra ' + (afterTime ? number(after) : '—'), 17, c.orange, 730)
    const bearingX = 278
    const bearingY = 182 - height
    const machine = deck(40, 247, 301) + rect(67, 204, 257, 28, c.iron, c.shadow, 5) +
      rect(84, 172, 35, 42, c.mint, c.shadow, 4) + rect(bearingX - 23, bearingY - 8, 43, 214 - bearingY + 8, c.mint, c.shadow, 4) +
      rect(bearingX - 26, 213, 49, 7, c.brass, c.darkOak, 1) +
      (height > .25 ? rect(bearingX - 29, 211 - height, 55, height, c.amber, c.orange, 1) + hatch(bearingX - 29, 211 - height, 55, height) : '') +
      path(`M88 175L303 ${n(bearingY - 6)}v10L88 185Z`, c.brass, c.darkOak, 1.3) +
      path('M146 166a42 42 0 0 1 84 0v25h-15v-25a27 27 0 0 0-54 0v25h-15Z', c.iron, c.shadow, 1.3) +
      circle(188, 177, 22, c.oak, c.darkOak, 1.4) +
      group(line(188, 177, 206, 177, c.amber, 3) + screw(188, 177), `transform="rotate(${n((before + after) * 360)} 188 177)"`) +
      screw(98, 213) + screw(292, 210) + screw(151, 187) + screw(225, 187)
    const svg = backing('Bakım öncesi ve sonrası') + machine +
      target(2, 'Yalnız sağ yatağa ayar altlığı ekle', centerMark(bearingX, bearingY, height ? c.orange : c.teal) +
        circle(bearingX, bearingY, 25, 'transparent')) +
      text(52, 292, height ? 'Değişen · yatak ayarı' : 'Başlangıç · kapak yerinde', 17, c.muted, 680) +
      target(Math.min(3, phase(position, 3) + 1), 'Ölçüm izinin sonraki aşaması', chart)
    const afterReading = afterTime ? ' Sonraki ölçüm ' + number(after) + ' tur / ' + number(afterTime) + ' s.' : ''
    return { svg, reading: 'Başlangıç ' + number(before) + ' tur / ' + number(beforeTime) + ' s.' + afterReading +
      (afterTime === 10 ? ' Yalnız yatak ayarı değişti. Fark +1 tur.' : '') }
  },
}

export const mechanicalGuides: Record<string, GuidedLesson> = {
  'ortak-olcu/malzeme': straightedge,
  'ortak-olcu/cetvel': ruleLesson,
  'ortak-olcu/gonye': area,
  'ortak-olcu/mastarla-kopyala': fit,
  'cark-makine/kaldirac': lever,
  'cark-makine/mil-yatak': alignment,
  'cark-makine/disli-orani': gears,
  'cark-makine/bakim': maintenance,
}
