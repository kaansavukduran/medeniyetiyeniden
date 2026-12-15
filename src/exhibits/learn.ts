/*
 * Markup of the bench stage's learning views (exploded-3d-q): the part card, the "Malzeme listesi"
 * table and the "Montaj sırası" steps. Pure functions of the part list and the build guide, so the
 * stage (bench.ts) only wires events. Every section is written only when it has something to say:
 * the card never shows an empty heading.
 */
import type { BuildGuide, LearnPart, MakeMode } from './parts'

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!))

/** The three ways to have a part, as the card and the table name them, and the short tag of the part list. */
export const pathNames: Record<MakeMode, { name: string; tag: string; how: string }> = {
  diy: { name: 'Kendin yap', tag: 'Yap', how: 'Nasıl yapılır' },
  mod: { name: 'Uyarla', tag: 'Uyarla', how: 'Nasıl uyarlanır' },
  buy: { name: 'Hazır al', tag: 'Al', how: '' },
}

// The colour is set through the CSSOM (paintSwatches), not a style attribute: the desktop and Android
// packages run under a Content-Security-Policy without 'unsafe-inline', which drops style attributes.
export const swatch = (color: string) => '<span class="part-swatch" data-color="' + escapeHtml(color) + '"></span>'
/** Colours every swatch written by `swatch` inside `root`. Call after setting the markup. */
export function paintSwatches(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.part-swatch[data-color]').forEach(element => { element.style.backgroundColor = element.dataset.color! })
}
const line = (label: string, text: string | undefined) => text ? '<p><b>' + label + ' · </b>' + escapeHtml(text) + '</p>' : ''
const section = (id: string, title: string, body: string, extra = '') =>
  body ? '<section class="card-sec' + extra + '" data-sec="' + id + '"><h4>' + title + '</h4>' + body + '</section>' : ''

/** The path tag shown on a part list row. */
export function pathTag(part: LearnPart) {
  const mode = part.make?.mode
  return mode ? '<span class="path-tag" data-path="' + mode + '">' + pathNames[mode].tag + '</span>' : ''
}

/** The card of one part: Ne işe yarar · Yapılabilir mi · Nasıl yapılır · Nereden temin edilir · Nasıl bağlanır · Güvenlik. */
export function cardMarkup(part: LearnPart, list: LearnPart[]) {
  const make = part.make
  const byId = new Map(list.map(item => [item.id, item]))
  const at = list.indexOf(part)
  let html = '<div class="part-head">' + swatch(part.color) + '<p class="part-name"><strong>' + escapeHtml(part.name) + '</strong> <span class="part-group">' +
    escapeHtml(part.group) + '</span></p><button type="button" class="part-close" aria-label="Seçimi kaldır" title="Seçimi kaldır (Esc)">×</button></div>'
  html += section('what', 'Ne işe yarar', '<p class="part-plain">' + escapeHtml(part.plain) + '</p>' + line('Benzetme', part.like) + line('Olmasaydı', part.without) +
    '<details class="part-detail"><summary>Ayrıntı</summary><p>' + escapeHtml(part.detail) + '</p></details>')
  if (make) {
    const meta = '<p class="make-meta"><span class="path-badge" data-path="' + make.mode + '">' + pathNames[make.mode].name + '</span>' +
      '<span>Zorluk ' + make.difficulty + '/5</span><span>Süre: ' + escapeHtml(make.time) + '</span>' + (make.qty ? '<span>Adet: ' + escapeHtml(make.qty) + '</span>' : '') + '</p>'
    html += section('can', 'Yapılabilir mi', meta + (make.why ? '<p>' + escapeHtml(make.why) + '</p>' : ''))
    if (make.mode !== 'buy') {
      const steps = make.steps?.length ? '<ol class="make-steps">' + make.steps.map(step => '<li>' + escapeHtml(step) + '</li>').join('') + '</ol>' : ''
      html += section('how', pathNames[make.mode].how, line('Malzeme', make.materials?.join(', ')) + line('Araç', make.tools?.join(', ')) + steps +
        (make.check ? '<p class="make-check"><b>Doğru oldu mu · </b>' + escapeHtml(make.check) + '</p>' : ''))
    }
    const source = make.source
    if (source) {
      const chips = source.search?.length ? '<p class="make-search"><b>Arama terimi · </b>' + source.search.map(term =>
        '<button type="button" class="copy-chip" data-copy="' + escapeHtml(term) + '" title="Kopyala"><span>' + escapeHtml(term) + '</span></button>').join('') + '</p>' : ''
      const links = source.links?.length ? '<p><b>Resmî sayfa · </b>' + source.links.map(link => '<a href="' + escapeHtml(link.url) + '" target="_blank" rel="noopener">' +
        escapeHtml(link.t) + '</a>').join(', ') + '</p>' : ''
      html += section('source', 'Nereden temin edilir', line('Piyasadaki adı', source.names.join(' · ')) + line('Alırken bak', source.spec) + chips +
        line('Nerede bulunur', source.where.join(', ')) + line('Alternatif', source.alt) + links)
    }
    const links = make.connects.map(id => byId.get(id)).filter((item): item is LearnPart => !!item)
    html += section('joins', 'Nasıl bağlanır', '<p>' + escapeHtml(make.joins) + '</p>' + (links.length ? '<p class="make-connects"><b>Bağlandığı parçalar · </b>' +
      links.map(item => '<button type="button" class="connect" data-part="' + item.id + '">' + swatch(item.color) + escapeHtml(item.name) + '</button>').join('') + '</p>' : ''))
    if (make.safety) html += section('safety', 'Güvenlik', '<p>' + escapeHtml(make.safety) + '</p>', ' card-safety')
  }
  const prev = list[at - 1], next = list[at + 1]
  html += '<div class="card-nav"><button type="button" class="card-prev"' + (prev ? ' data-part="' + prev.id + '"' : ' disabled') + '>‹ Önceki parça</button>' +
    '<button type="button" class="card-next"' + (next ? ' data-part="' + next.id + '"' : ' disabled') + '>Sonraki parça ›</button></div>'
  return html
}

const number = String.raw`\d+(?:[.,]\d+)?`
const unit = String.raw`(?:mm|cm|m|L)`
/** A size such as "18 mm", "60 × 30 cm", "2 adet 12 cm çaplı" or "1 m uzunluğunda". */
const measure = new RegExp(String.raw`(?:^|\s)(?:\d+\s+adet\s+)?${number}\s*${unit}?(?:\s*×\s*${number}\s*${unit}?)*\s*${unit}(?=\s|$)(?:\s+(?:çaplı|uzunluğunda|boy))?`, 'g')

/**
 * The Malzeme listesi's short noun for a part: its `bomName`, else the market name or first material
 * without sizes, counts, a parenthesis or a second choice when long ("18 mm kontrplak, 60 × 30 cm" is
 * "Kontrplak"). The card still gives the full text.
 */
export function bomName(part: LearnPart) {
  const make = part.make
  if (!make) return ''
  if (make.bomName) return make.bomName
  const full = make.source?.names[0] ?? make.materials?.[0] ?? ''
  let name = full.split(/,\s(?=.*\d)|\s\(|\s·\s|;\s/)[0]
  name = name.replace(measure, ' ').replace(/^\s*\d+\s+(?:adet\s+)?(?=[a-zçğıöşü])/, '').replace(/\s+/g, ' ').trim()
  if (name.length > 28) {
    const cut = name.indexOf(' ya da ')
    if (cut > 3) name = name.slice(0, cut)
  }
  if (!name) name = full
  return name.charAt(0).toLocaleUpperCase('tr') + name.slice(1)
}

/** The bill of materials: one row per part, then the tools of the whole job. */
export function bomMarkup(list: LearnPart[]) {
  const count = (mode: MakeMode) => list.filter(part => part.make?.mode === mode).length
  const tools: string[] = []
  for (const part of list) for (const tool of part.make?.tools ?? []) if (!tools.some(seen => seen.toLocaleLowerCase('tr') === tool.toLocaleLowerCase('tr'))) tools.push(tool)
  return '<p class="bom-sum">' + list.length + ' parça · ' + (['diy', 'mod', 'buy'] as const).map(mode => pathNames[mode].name + ' ' + count(mode)).join(' · ') + '</p>' +
    '<table class="bom"><thead><tr><th scope="col">Parça</th><th scope="col">Yol</th><th scope="col">Adet</th><th scope="col">Piyasadaki adı ya da ana malzeme</th></tr></thead><tbody>' +
    list.map(part => '<tr data-part="' + part.id + '"><td><button type="button" class="bom-open" data-part="' + part.id + '">' + swatch(part.color) + escapeHtml(part.name) +
      '</button></td><td>' + (part.make ? '<span class="path-tag" data-path="' + part.make.mode + '">' + pathNames[part.make.mode].name + '</span>' : '') + '</td><td>' +
      escapeHtml(part.make?.qty ?? '1') + '</td><td>' + escapeHtml(bomName(part)) + '</td></tr>').join('') + '</tbody></table>' +
    (tools.length ? '<p class="bom-tools"><strong>Bütün iş için araçlar</strong> ' + escapeHtml(tools.join(', ')) + '</p>' : '')
}

/** The assembly steps: each step's sentence, then the parts it places with how each one joins. */
export function stepsMarkup(guide: BuildGuide, list: LearnPart[]) {
  const named = new Map(list.map(part => [part.id, part]))
  return '<p class="build-needs"><strong>Gerekenler</strong> ' + escapeHtml(guide.needs.join(', ')) + '</p>' +
    '<div class="build-nav" role="group" aria-label="Montaj adımı">' +
    '<button type="button" class="build-prev" aria-label="Önceki adım">‹ Önceki</button>' +
    '<p class="build-progress"><span class="build-count" aria-live="polite"></span><span class="build-line"><span></span></span></p>' +
    '<button type="button" class="build-next" aria-label="Sonraki adım">Sonraki ›</button></div>' +
    '<ol class="build-steps">' + guide.steps.map((item, i) => '<li data-step="' + i + '"><button type="button" class="build-step">' +
      '<span class="build-text">' + escapeHtml(item.text) + '</span></button><ul class="build-parts">' + item.parts.map(id => named.get(id)).filter((part): part is LearnPart => !!part).map(part =>
        '<li class="build-part" data-part="' + part.id + '">' + swatch(part.color) + '<span><b>' + escapeHtml(part.name) + '</b>' +
        (part.make?.joins ? ' · ' + escapeHtml(part.make.joins) : '') + '</span></li>').join('') + '</ul></li>').join('') + '</ol>' +
    '<p class="build-absent" hidden>Soluk adlı parça şu anki görev durumunda sahnede görünmüyor. Görev görünümündeki kumandalar onu sahneye getirir.</p>' +
    '<p class="build-check"><strong>Kontrol</strong> ' + escapeHtml(guide.check) + '</p>' +
    '<p class="build-stop"><strong>Durma koşulu</strong> ' + escapeHtml(guide.stop) + '</p>'
}
