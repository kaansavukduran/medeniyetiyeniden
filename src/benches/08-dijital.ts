// "Kendin dene" scenes of chapter 8. Contract: README.md, "Kendin dene sahneleri".
import type { BenchExhibit } from '../exhibits/kit'
import { blend } from '../exhibits/kit'
import { run } from '../labs'
import {
  bakelite, brass, cable, card, cream, dark, drive, engraving, flipFlag, iron, knife, lamp, lens, numberPanel, ox, plate, plinth, post, rocker, seam, steel,
} from '../exhibits/digital'

const range = (count: number) => Array.from({ length: count }, (_, i) => i)
const program = ['EKLE 2', 'EKLE 3', 'EKLE 4', 'DUR']

// Four weighted rocker switches, each with its lamp; the panel adds the weights of the lamps that are lit.
const bits: BenchExhibit = k => {
  k.part('kaide')
  plinth(k)
  const weights = [8, 4, 2, 1]
  k.part('pano')
  const sum = numberPanel(k, 0, 2.46, -1.11, 3.55, 'AĞIRLIK TOPLAMI', range(16).map(String))
  k.box(0, 1.22, -1.16, .64, 1.4, .42, iron)
  k.box(0, .61, -1.17, 1.12, .12, .79, seam)
  const switches = weights.map((weight, i) => {
    const x = -3.27 + i * 2.18
    k.part('taban')
    k.box(x, .605, .42, 1.86, .18, 3.02, ox)
    k.part('anahtar')
    const toggle = rocker(k, x, 1.39, String(weight), 0)
    k.part('lamba')
    const bulb = lamp(k, x, .76, -.49, .24)
    k.part('kablo')
    post(k, x, .72, .95)
    post(k, x, .72, -.28)
    const trace = cable(k, [[x, .72, .95], [x, .72, -.28]])
    for (const dx of [-.74, .74]) {
      k.cylinder(x + dx, .72, -.73, .078, .09, .052, brass, k.root, 8)
      k.cylinder(x + dx, .72, 1.66, .078, .09, .052, brass, k.root, 8)
    }
    return { toggle, bulb, trace }
  })
  k.part('pano')
  const pattern = k.sign(0, 3.4, -1.1, .42)
  return view => {
    const total = view.values.reduce((n, bit) => n * 2 + bit, 0)
    sum.show(total)
    // Current runs to every lamp that is switched on.
    view.live = total > 0
    switches.forEach(({ toggle, bulb, trace }, i) => {
      toggle.set(view.shown[i])
      bulb.set(!!view.values[i])
      trace(!!view.values[i], .3 + i * .19 + view.seconds * .7)
    })
    pattern.set(view.values.join('') + ' → ' + view.values.map((bit, i) => bit * weights[i]).join(' + ') + ' = ' + total, view.solved > .5 ? 'good' : 'plain')
  }
}

// Two knife switches in series feed the AND lamp; behind them four flip cards hold the reader's truth table.
const logic: BenchExhibit = k => {
  k.part('kaide')
  plinth(k, '#3d5046')
  k.part('anahtar')
  const left = knife(k, -1.87, .53, 'A'), right = knife(k, .6, .53, 'B')
  k.part('guc')
  k.box(-3.69, .79, .53, 1.14, .48, .82, bakelite)
  k.box(-3.69, 1.05, .53, 1.02, .085, .71, steel)
  engraving(k, 'GÜÇ', -3.69, .79, .96, .85)
  post(k, -3.4, 1.13, .53)
  k.part('lamba')
  k.box(3.44, .77, .53, .82, .44, .74, bakelite)
  k.box(3.44, 1.0, .53, .74, .08, .67, steel)
  post(k, 3.44, 1.02, .53)
  const out = lamp(k, 3.44, 1.04, .53, .3)
  k.part('kablo')
  const traces = [cable(k, [[-3.4, 1.13, .53], [-2.7, 1.13, .53], [-2.7, 1.01, .53], [-2.39, 1.01, .53]]),
    cable(k, [[-1.35, 1.01, .53], [.08, 1.01, .53]]), cable(k, [[1.12, 1.01, .53], [3.44, 1.02, .53]])]
  cable(k, [[3.44, .67, .53], [3.44, .67, 1.42], [-3.69, .67, 1.42], [-3.69, .67, .93]])
  for (const x of [-2.85, -.95, 1.65, 2.62]) k.box(x, .73, 1.42, .21, .36, .25, seam)
  k.part('tablo')
  const rows = range(4).map(row => {
    const x = -3.29 + row * 2.19
    k.box(x, .82, -1.8, .37, .55, .32, seam)
    const face = plate(k, x, 1.36, -1.82, 1.98, .5)
    engraving(k, 'A ' + (row >> 1) + ' · B ' + (row & 1), 0, 0, .17, 1.6, face, .3)
    k.rod([x - .58, 1.62, -1.82], [x - .58, 1.95, -1.82], .035, brass)
    k.rod([x + .58, 1.62, -1.82], [x + .58, 1.95, -1.82], .035, brass)
    const flag = flipFlag(k, x, 2.02, -1.82)
    const current = lamp(k, x + .78, .55, -1.25, .1)
    return { flag, current }
  })
  k.part('lamba')
  engraving(k, 'VE ÇIKIŞI', 3.44, .77, .91, .7)
  k.part('tablo')
  const table = k.sign(0, .75, 2.2, .4)
  return view => {
    const [a, b, ...entries] = view.values
    const ready = a & b
    left.set(view.shown[0])
    right.set(view.shown[1])
    out.set(!!ready)
    rows.forEach(({ flag, current }, i) => {
      flag(view.shown[2 + i])
      current.set(i === a * 2 + b)
    })
    view.live = !!ready
    traces.forEach((trace, i) => trace(!!ready, .2 + i * .2 + view.seconds * .45))
    table.set('Tablo · ' + entries.join(' '), view.solved > .5 ? 'good' : 'plain')
  }
}

// The half adder: two input rockers, sum and carry panels, a write switch and the latch that keeps one bit.
const memory: BenchExhibit = k => {
  k.part('kaide')
  plinth(k)
  k.part('girisler')
  const a = rocker(k, -3.87, .76, 'A', 0), b = rocker(k, -2.73, .76, 'B', 0)
  k.part('toplayici')
  k.box(-1.25, .91, -.52, 1.25, .71, 1.92, iron)
  k.box(-1.25, 1.29, -.52, 1.04, .08, 1.72, ox)
  engraving(k, 'TOPLAYICI', -1.25, 1.01, .464, 1.07)
  for (const side of [-1, 1]) for (let row = 0; row < 5; row++) k.box(-1.25 + side * .6, 1.29, -1.19 + row * .32, .23, .09, .12, brass)
  k.part('toplam')
  const sum = numberPanel(k, .12, 2.32, -.82, 1.74, 'TOPLAM', ['0', '1'])
  k.part('elde')
  const carry = numberPanel(k, .16, 1.91, .65, 1.74, 'ELDE', ['0', '1'])
  k.part('toplam')
  k.box(.12, 1.28, -.82, .31, 1.46, .3, seam)
  k.part('elde')
  k.box(.16, 1.03, .65, .31, .98, .3, seam)
  k.part('yaz')
  const write = knife(k, 1.91, -.25, 'YAZ')
  k.part('elde')
  const glow = lamp(k, 2.15, .67, .96, .14)
  k.part('bellek')
  k.box(3.67, .69, -.44, 1.5, .26, 1.57, bakelite)
  for (const x of [3.07, 4.27]) {
    k.box(x, 1.1, -.45, .15, .65, 1.27, steel)
    k.cylinder(x, 1.43, -.1, .11, .14, .055, brass, k.root, 10)
  }
  const latch = flipFlag(k, 3.67, 1.34, -.09)
  const title = plate(k, 3.67, 2.03, -.16, 1.55, .42)
  engraving(k, 'BELLEK', 0, 0, .17, 1.26, title)
  k.part('kablo')
  const inputA = cable(k, [[-3.87, .83, .31], [-3.87, .83, -1.25], [-1.88, .83, -1.25]])
  const inputB = cable(k, [[-2.73, .83, .31], [-2.73, .83, -.67], [-1.88, .83, -.67]])
  const sumPath = cable(k, [[-.62, .82, -.78], [.63, .82, -.78], [.63, 1.01, -.25], [1.28, 1.01, -.25]])
  const memoryPath = cable(k, [[2.68, 1.01, -.25], [2.87, 1.01, -.25], [2.87, .85, -.25], [3.07, .85, -.25]], lens)
  const carryPath = cable(k, [[-.62, .82, .18], [-.12, .82, .18], [-.12, .82, .96], [2.15, .82, .96]])
  k.part('bellek')
  const kept = k.sign(3.67, 2.95, -.16, .4)
  // The panels' digits are small on a phone; the sign repeats them.
  k.part('toplam')
  const sumSign = k.sign(.12, 3.05, -.82, .38)
  return view => {
    const [x, y, w, stored] = view.values
    a.set(view.shown[0]); b.set(view.shown[1]); write.set(view.shown[2])
    sum.show(x ^ y)
    carry.show(x & y)
    glow.set(!!(x & y))
    latch(view.shown[3])
    view.live = !!(x | y)
    const t = .35 + view.seconds * .7
    inputA(!!x, t); inputB(!!y, t + .3)
    sumPath(!!(x ^ y), t); carryPath(!!(x & y), t + .22)
    memoryPath(!!(w && x ^ y), t + .18)
    sumSign.set('Toplam ' + (x ^ y) + ' · elde ' + (x & y), 'note')
    kept.set('Bellek · ' + stored + (w ? ' · yazılıyor' : ' · korunuyor'), view.solved > .5 ? 'good' : 'plain')
  }
}

// Three program cards, the fetch–decode–execute lamps, the register and the trace of each step.
const processor: BenchExhibit = k => {
  k.part('kaide')
  plinth(k)
  k.part('program')
  k.box(-3.31, 1.08, -.7, 2.48, 1.05, 1.44, iron)
  k.box(-3.31, 1.68, -.73, 2.38, .17, 1.52, seam)
  engraving(k, 'PROGRAM', -3.32, 1.8, .05, 1.64)
  // Each instruction has its own colour tab, so a changed card reads even before its text does.
  const tabs = ['#6fb38a', '#d9a54a', '#5a8fd0', '#c0503a']
  k.part('kartlar')
  const slots = range(3).map(i => program.map((name, n) => {
    const one = card(k, (i + 1) + '  ' + name, -3.31, 1.53 - i * .39, .09, 2.14, 0)
    k.box(1.13, 0, 0, .13, .37, .12, tabs[n], one)
    return one
  }))
  k.part('islemci')
  k.box(-.49, .78, -.79, 2.29, .44, 1.87, bakelite)
  k.box(-.49, 1.04, -.79, 2, .09, 1.58, ox)
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) k.box(-.49 + side * 1.02, 1.1, -1.44 + i * .26, .34, .07, .13, brass)
  k.box(-.49, 1.19, -.79, 1.06, .18, .94, iron)
  engraving(k, 'İŞLEMCİ', -.49, 1.17, -.301, .94)
  k.part('adimlar')
  const stages = ['AL', 'ÇÖZ', 'YÜRÜT'].map((name, i) => {
    const x = -1.42 + i * .93
    // Each step's plate stands on a post, its lamp on a low block.
    k.box(x, .77, .99, .14, .44, .14, seam)
    k.box(x, .61, .65, .3, .12, .3, seam)
    const body = plate(k, x, 1.15, .99, .83, .32)
    engraving(k, name, 0, 0, .17, .74, body)
    return lamp(k, x, .73, .65, .115)
  })
  k.part('yazmac')
  const register = numberPanel(k, 3.23, 2.1, -.95, 2.39, 'YAZMAÇ', range(13).map(String))
  k.box(3.23, 1.1, -.98, .55, 1.19, .52, seam)
  k.part('kablo')
  const fetch = cable(k, [[-2.08, .71, .12], [-1.7, .71, .12], [-1.7, .71, -.73], [-1.52, .71, -.73]])
  const execute = cable(k, [[.64, .77, -.71], [2.47, .77, -.71], [2.47, 1.64, -.71], [3.03, 1.64, -.71]])
  // One plate per step: the register after that step, a dot while the step has not run.
  k.part('iz')
  const trace = range(4).map(i => {
    const x = .76 + i * 1.07
    const face = plate(k, x, .92, 1.69, .94, .51)
    const digits = ['·', ...range(13).map(String)].map(text => engraving(k, text, 0, 0, .17, .6, face))
    const state = lamp(k, x, .59, 1.32, .09)
    return (value: number | undefined, current: boolean) => {
      digits.forEach((digit, n) => { digit.visible = value === undefined ? !n : n === value + 1 })
      state.set(current)
    }
  })
  k.part('yazmac')
  const status = k.sign(3.23, 3.05, -.95, .4)
  return view => {
    const chosen = view.values.slice(0, 3)
    const step = view.values[3]
    const { trace: registers, halt } = run(chosen)
    const at = Math.min(step, registers.length - 1)
    slots.forEach((cards, i) => cards.forEach((one, n) => {
      one.visible = n === chosen[i]
      // The card being executed slides out of the program box.
      const pulled = (s: number) => [0, 0, Math.round(s) - 1 === i && Math.round(s) <= at ? .45 : 0] as [number, number, number]
      one.position.z = .09 + blend(view, 3, pulled)[2]
    }))
    const running = view.progress[3] < 1 && step > 0
    // Without a DUR card the processor never stops: past the last card it keeps fetching and executing.
    const endless = halt < 0 && step >= 3
    view.live = endless && !running
    const phase = running ? Math.min(2, Math.floor(view.progress[3] * 3)) : endless ? Math.floor(view.seconds * .8) % 3 : step > 0 && step <= at ? 2 : -1
    stages.forEach((stage, i) => stage.set(i === phase))
    register.show(registers[at])
    trace.forEach((show, i) => show(i <= at ? registers[i] : undefined, i === at))
    fetch(phase === 0, .3 + view.seconds * .84)
    execute(phase === 2, .3 + view.seconds * .7)
    const stopped = halt > 0 && step >= halt
    status.set(stopped ? 'DUR · yazmaç ' + registers[halt] : halt < 0 && step >= 3 ? 'DUR yok · devam ediyor' : 'Adım ' + step + ' · yazmaç ' + registers[at],
      view.solved > .5 ? 'good' : halt < 0 && step >= 3 ? 'bad' : 'plain')
  }
}

// The source drive, three backup cartridges and the second device that opens the one carried over.
const archive: BenchExhibit = k => {
  k.part('kaide')
  plinth(k, '#405446')
  const screens = ['Yedek yok', 'A · açılmadı', 'B · açılmadı', 'C · açılmadı', 'EL-KİTABI 2', 'Okunamıyor', 'EL-KİTABI 3']
  k.part('kaynak')
  const source = drive(k, -2.74, 'KAYNAK', 0, ['EL-KİTABI 3'])
  k.part('cihaz')
  const target = drive(k, 2.74, 'İKİNCİ CİHAZ', 0, screens)
  k.part('kablo')
  const link = cable(k, [[-2.71, .75, .61], [-2.71, .75, 1.51], [2.71, .75, 1.51], [2.71, .75, .61]], lens)
  k.box(0, .59, 1.51, 5.44, .08, .42, seam)
  for (const x of [-1.99, -.99, 0, .99, 1.99]) k.box(x, .67, 1.51, .14, .07, .26, brass)
  const rack = [-4, -3.05, -2.1]
  k.part('raf')
  k.box(-3.05, .62, 1.62, 2.95, .1, .7, bakelite)
  k.part('yedekler')
  const cartridges = ['A', 'B', 'C'].map(name => {
    const part = k.group(0, .83, 1.51)
    k.box(0, 0, 0, .86, .29, .52, bakelite, part)
    k.box(0, .147, -.02, .7, .055, .38, cream, part)
    k.box(.1, 0, .264, .58, .21, .027, dark, part)
    engraving(k, name, .1, 0, .284, .4, part)
    for (let i = 0; i < 4; i++) k.box(-.35, -.077 + i * .05, .27, .1, .022, .023, brass, part)
    return part
  })
  k.part('kontrol')
  const equal = plate(k, 0, 2.22, -1.24, 1.76, .59)
  k.box(0, -.82, -.02, .17, 1.72, .24, iron, equal)
  engraving(k, 'EŞLEŞTİ', 0, 0, .17, 1.55, equal)
  const check = lamp(k, 0, .64, 2.02, .18)
  k.part('cihaz')
  const verdict = k.sign(0, 3.3, -1.24, .4)
  source.show(0)
  return view => {
    const [copy, open] = view.values
    cartridges.forEach((part, i) => {
      const place = (value: number) => (value === i + 1 ? [2.72, .83, 1.51] : [rack[i], .83, 1.62]) as [number, number, number]
      part.position.set(...blend(view, 0, place))
    })
    target.show(!copy ? 0 : !open ? copy : 3 + copy)
    const moving = view.progress[0] < 1
    source.spin(view.seconds, moving)
    // The second device keeps reading the copy it opened.
    view.live = !!(copy && open)
    target.spin(view.seconds + .67, !!(copy && open))
    link(moving && !!copy, view.seconds * .45)
    const matched = copy === 3 && !!open
    equal.visible = matched
    check.set(matched)
    verdict.set(!copy ? 'İkinci cihazda yedek yok' : !open ? 'Kopya henüz açılmadı'
      : copy === 2 ? 'Kaynak sürüm 3 · kopya okunamıyor' : 'Kaynak sürüm 3 · kopya sürüm ' + (copy === 1 ? 2 : 3),
    view.solved > .5 ? 'good' : open && copy && !matched ? 'bad' : 'note')
  }
}

export default {
  'dijital-sistemler/bit': bits,
  'dijital-sistemler/mantik': logic,
  'dijital-sistemler/toplayici-bellek': memory,
  'dijital-sistemler/program': processor,
  'dijital-sistemler/arsiv': archive,
} satisfies Record<string, BenchExhibit>
