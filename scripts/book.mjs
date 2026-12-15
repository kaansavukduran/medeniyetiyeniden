import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { chronology } from './chronology.mjs'
import { curriculum, nextRoutes } from '../src/curriculum.ts'
import { bomName, pathNames } from '../src/exhibits/learn.ts'

const version = JSON.parse(readFileSync('package.json', 'utf8')).version
const files = (await readdir(new URL('../src/chapters/', import.meta.url))).filter(name => name.endsWith('.ts')).sort()
const chapters = await Promise.all(files.map(async name => (await import(new URL('../src/chapters/' + name, import.meta.url))).default))
const chapterTitles = new Map(chapters.map(({ id, title }) => [id, title]))
const routes = Object.fromEntries(Object.entries(curriculum).map(([id, route]) => {
  const titles = (keys) => keys.map(key => {
    if (!chapterTitles.has(key)) throw new Error('Unknown chapter route: ' + key)
    return chapterTitles.get(key)
  }).join(', ')
  return [id, { before: titles(route.prerequisites), result: route.result, upkeep: route.upkeep, after: titles(nextRoutes(id)) }]
}))
// The Kendin dene bench of each page: its parts with their making data, and the assembly guide.
const learning = async folder => Object.assign({}, ...await Promise.all((await readdir(new URL('../src/benches/' + folder + '/', import.meta.url)))
  .filter(name => /^\d\d-.*\.ts$/.test(name)).sort().map(async name => (await import(new URL('../src/benches/' + folder + '/' + name, import.meta.url))).default)))
const [partLists, buildLists, makeLists] = await Promise.all(['parts', 'build', 'make'].map(learning))
function benchOf(key) {
  const guide = buildLists[key]
  const parts = (partLists[key] ?? []).map(part => ({ ...part, make: makeLists[key]?.[part.id] }))
  if (!guide || !parts.length) return undefined
  const named = new Map(parts.map(part => [part.id, part]))
  const tools = []
  for (const part of parts) for (const tool of part.make?.tools ?? []) if (!tools.some(seen => seen.toLocaleLowerCase('tr') === tool.toLocaleLowerCase('tr'))) tools.push(tool)
  const safety = [...new Set(parts.map(part => part.make?.safety).filter(Boolean))]
  return {
    parts: parts.map(part => ({ name: part.name, path: part.make ? pathNames[part.make.mode].name : '', qty: part.make?.qty ?? '1', short: bomName(part) })),
    tools,
    needs: guide.needs,
    steps: guide.steps.map(step => ({ text: step.text, parts: step.parts.map(id => named.get(id)?.name).filter(Boolean) })),
    check: guide.check,
    safety,
  }
}
const ids = new Set()
for (const chapter of chapters) {
  if (!chapter.pages.length) throw new Error('Empty chapter: ' + chapter.id)
  for (const page of chapter.pages) {
    const key = chapter.id + '/' + page.id
    if (ids.has(key)) throw new Error('Duplicate page: ' + key)
    ids.add(key)
    if (!page.example || !page.card.steps.length) throw new Error('Missing worked example or steps: ' + key)
    page.bench = benchOf(key)
    if (page.bench && buildLists[key].stop !== page.card.stop) throw new Error('Bench stop line differs from the page: ' + key)
    for (const source of [...(page.sources ?? []), ...(page.history ? [page.history.source] : [])]) {
      if (new URL(source.url).protocol !== 'https:') throw new Error('Insecure source: ' + key)
    }
  }
}
const title = 'Medeniyeti Yeniden İnşa Etme El Kitabı'
const intro = 'İnteraktif kitaba eşlik eden teknik edisyon. Bir işe başlamadan önce önkoşulları ve durma koşulunu oku. Düşük riskli eğitim modelleriyle pratiği tekrarla ve başka birinin aynı sonucu elde etmesini sağla.'
const markdown = ['# ' + title, 'Sürüm ' + version, intro]
for (const chapter of chapters) {
  markdown.push('## ' + chapter.title, chapter.description)
  const route = routes[chapter.id]
  if (route) {
    if (route.before) markdown.push('**Önce öğren** ' + route.before)
    markdown.push('**Kuracağın düzen** ' + route.result, '**Bakım** ' + route.upkeep)
    if (route.after) markdown.push('**Sonraki uygulamalar** ' + route.after)
  }
  for (const page of chapter.pages) {
    const card = page.card
    markdown.push('### ' + page.title, page.lesson,
      '**Gerekenler** ' + card.materials,
      card.steps.map((step, i) => (i + 1) + '. ' + step).join('\n'),
      '**Kurulmuş örnek** ' + page.example,
      '**Çalışan düzende gözleyeceğin şey** ' + card.measure, '**Sorun çıkarsa** ' + card.troubleshoot, '**Durma koşulu** ' + card.stop)
    const bench = page.bench
    if (bench) {
      const cell = text => String(text).replace(/\|/g, '\\|')
      markdown.push('#### Kendin dene düzeneği', '**Malzeme listesi**',
        '| Parça | Yol | Adet | Piyasadaki adı ya da ana malzeme |\n|---|---|---|---|\n' + bench.parts.map(part => '| ' + [part.name, part.path, part.qty, part.short].map(cell).join(' | ') + ' |').join('\n'))
      if (bench.tools.length) markdown.push('**Araçlar** ' + bench.tools.join(', '))
      markdown.push('**Montaj sırası** Gerekenler: ' + bench.needs.join(', ') + '.',
        bench.steps.map((step, i) => (i + 1) + '. ' + step.text + (step.parts.length ? ' (' + step.parts.join(', ') + ')' : '')).join('\n'),
        '**Kontrol** ' + bench.check)
      for (const line of bench.safety) markdown.push('**Güvenlik** ' + line)
    }
    for (const diagram of page.diagrams ?? []) markdown.push('![' + diagram.caption + '](art/diagrams/' + diagram.image + ')')
    if (page.history) markdown.push('**Tarihten bir not** ' + page.history.text, '[' + page.history.source.label + '](' + page.history.source.url + ')')
    for (const source of page.sources ?? []) markdown.push('[' + source.label + '](' + source.url + ')')
  }
}
const timeline = chronology.filter(([chapter]) => chapter <= chapters.length)
const timelineIntro = 'Tarihler buluntuyu, belgeyi veya yayımlanmayı gösterir. Uygulama bölümleri, kurulum önkoşullarına göre sıralanmıştır.'
markdown.push('## Seçili teknoloji kronolojisi', timelineIntro)
for (const [chapter, date, event, url] of timeline) {
  markdown.push('- **' + date + '** · ' + event + ' Bölüm ' + chapter + '. [Kaynak](' + url + ')')
}
const origins = 'Uyarlama kaynakları: Medeniyeti Yeniden İnşa Etme El Kitabı v0.46.0 ve Görsel İnsanlık Teknoloji Atlası: Ateşten Yapay Zekâya Kesintisiz Kronoloji. Bölüm kartlarında kullanılan kurum ve araştırma kaynakları ilgili uygulamaya bağlanır.'
const benchNote = 'Her sayfanın Kendin dene düzeneği için malzeme listesi ve montaj sırası verilmiştir. Yol, parçanın nasıl edinileceğini söyler: Kendin yap, Uyarla (hazır bir nesne değiştirilir) ya da Hazır al. Her parçanın yapım adımları, piyasa adları ve bağlantıları interaktif kitapta parça kartındadır. Fiyat ve mağaza adı verilmez.'
const fontsNote = 'Yazı tipleri: Source Serif 4 (Source Serif 4 Project Authors) ve IBM Plex Sans Condensed (IBM), SIL Open Font License 1.1.'
markdown.splice(3, 0, benchNote)
markdown.push('## Uyarlama kaynakları', origins, fontsNote)
const path = await mkdtemp(join(tmpdir(), 'medeniyet-book-'))
try {
  const input = join(path, 'book.json')
  await writeFile(input, JSON.stringify({ title, version, intro, benchNote, chapters, routes, timeline, timelineIntro, origins, fontsNote }))
  const result = spawnSync('python3', ['scripts/book.py', input, 'public/el-kitabi.pdf'], { stdio: 'inherit' })
  if (result.error || result.status !== 0) throw result.error ?? new Error('Book generation failed')
  await writeFile('public/el-kitabi.md', markdown.join('\n\n') + '\n')
} finally {
  await rm(path, { recursive: true, force: true })
}
