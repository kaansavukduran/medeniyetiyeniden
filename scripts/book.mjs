import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { chronology } from './chronology.mjs'
import { curriculum, nextRoutes } from '../src/curriculum.ts'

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
const ids = new Set()
for (const chapter of chapters) {
  if (!chapter.pages.length) throw new Error('Empty chapter: ' + chapter.id)
  for (const page of chapter.pages) {
    const key = chapter.id + '/' + page.id
    if (ids.has(key)) throw new Error('Duplicate page: ' + key)
    ids.add(key)
    const challenge = page.challenge
    if (challenge.kind === 'choice' && challenge.options.filter(option => option.correct).length !== 1) {
      throw new Error('Expected a unique solution: ' + key)
    }
    for (const source of [...(page.sources ?? []), ...(page.history ? [page.history.source] : [])]) {
      if (new URL(source.url).protocol !== 'https:') throw new Error('Insecure source: ' + key)
    }
  }
}
const title = 'Medeniyeti Yeniden İnşa Etme El Kitabı'
const intro = 'Aioniaverse interaktif kitabına eşlik eden teknik edisyon. Bir işe başlamadan önce önkoşulları ve durma koşulunu oku. Düşük riskli eğitim modelleriyle pratiği tekrarla ve başka birinin aynı sonucu elde etmesini sağla.'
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
      '**Başarı kontrolü** ' + card.measure, '**Sorun çıkarsa** ' + card.troubleshoot, '**Durma koşulu** ' + card.stop)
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
markdown.push('## Uyarlama kaynakları', origins)
const path = await mkdtemp(join(tmpdir(), 'medeniyet-book-'))
try {
  const input = join(path, 'book.json')
  await writeFile(input, JSON.stringify({ title, version, intro, chapters, routes, timeline, timelineIntro, origins }))
  const result = spawnSync('python3', ['scripts/book.py', input, 'public/el-kitabi.pdf'], { stdio: 'inherit' })
  if (result.error || result.status !== 0) throw result.error ?? new Error('Book generation failed')
  await writeFile('public/el-kitabi.md', markdown.join('\n\n') + '\n')
} finally {
  await rm(path, { recursive: true, force: true })
}
