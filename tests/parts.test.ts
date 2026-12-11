import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import type { Chapter } from '../src/content.ts'
import { colorDistance, hue, luminance, type BenchPart, type BuildGuide, type Make } from '../src/exhibits/parts.ts'

// Contract: README.md, "Kendin dene sahneleri". Every bench scene has a part list and a build guide.

async function load<T>(folder: string) {
  const dir = new URL('../src/benches/' + folder + '/', import.meta.url)
  // Shared helpers (make/common.ts) are not a chapter's list.
  const names = (await readdir(dir)).filter(name => /^\d\d-.+\.ts$/.test(name)).sort()
  return Promise.all(names.map(async name => ({ name, source: await readFile(new URL(name, dir), 'utf8'), lists: (await import(new URL(name, dir).href)).default as Record<string, T> })))
}

async function sceneKeys() {
  const dir = new URL('../src/benches/', import.meta.url)
  const names = (await readdir(dir)).filter(name => name.endsWith('.ts'))
  const keys: string[] = []
  for (const name of names) {
    const source = await readFile(new URL(name, dir), 'utf8')
    keys.push(...[...source.matchAll(/^\s*'([a-z0-9-]+\/[a-z0-9-]+)':/gm)].map(match => match[1]))
  }
  return keys.sort()
}

async function pages() {
  const dir = new URL('../src/chapters/', import.meta.url)
  const names = (await readdir(dir)).filter(name => name.endsWith('.ts'))
  const chapters = await Promise.all(names.map(async name => (await import(new URL(name, dir).href)).default as Chapter))
  return new Map(chapters.flatMap(chapter => chapter.pages.map(page => [chapter.id + '/' + page.id, page] as const)))
}

const palette = new Set<string>(Object.values(hue).flat())
const filled = (text: string) => typeof text === 'string' && text.trim().length >= 2 && text === text.trim()
const sentence = (text: string) => filled(text) && text.length > 12

test('every bench scene has 5 to 15 learnable parts with names, texts, colours and a way out', async () => {
  const scenes = await sceneKeys()
  const files = await load<BenchPart[]>('parts')
  const lists = new Map<string, BenchPart[]>()
  for (const { name, source, lists: entries } of files) {
    assert.match(name, /^\d\d-[a-z0-9-]+\.ts$/, name + ' · file name is NN-chapter.ts')
    assert.match(source, /satisfies Record<string, BenchPart\[\]>/, name + ' · typed default export')
    for (const [key, parts] of Object.entries(entries)) {
      assert.ok(!lists.has(key), key + ' has two part lists')
      lists.set(key, parts)
    }
  }
  assert.deepEqual([...lists.keys()].sort(), scenes, 'one part list per bench scene')
  for (const [key, parts] of lists) {
    assert.ok(parts.length >= 5 && parts.length <= 15, key + ' · ' + parts.length + ' parts, 5 to 15 expected')
    const ids = new Set<string>()
    for (const part of parts) {
      const where = key + ' · ' + part.id
      assert.match(part.id, /^[a-z0-9-]+$/, where + ' · id')
      assert.ok(!ids.has(part.id), where + ' · duplicate id')
      ids.add(part.id)
      for (const field of ['name', 'group'] as const) assert.ok(filled(part[field]), where + ' · ' + field)
      for (const field of ['plain', 'like', 'without', 'detail'] as const) assert.ok(sentence(part[field]), where + ' · ' + field)
      assert.doesNotMatch(part.plain + part.like + part.without + part.detail, /—/, where + ' · no em dash')
      assert.ok(Number.isFinite(part.mass) && part.mass > 0, where + ' · mass in kg, above zero')
      assert.ok(!('floating' in part), where + ' · no floating parts: a drawing is an annotation')
      assert.match(part.color, /^#[0-9a-f]{6}$/, where + ' · colour')
      assert.ok(palette.has(part.color), where + ' · colour comes from the hue families')
      assert.ok(luminance(part.color) > .25, where + ' · colour is light enough for the dark stage')
      assert.equal(part.explode.length, 3, where + ' · explode is a 3D offset')
      assert.ok(part.explode.every(Number.isFinite), where + ' · explode numbers')
      assert.ok(Number.isInteger(part.stage) && part.stage >= 0 && part.stage <= 6, where + ' · stage')
      const moves = part.explode.some(v => v !== 0)
      if (part.carrier) assert.ok(!moves, where + ' · a carrier stays put')
      else assert.ok(moves, where + ' · a part that is not the carrier comes off')
      assert.ok(part.explode[1] >= 0 || part.carrier, where + ' · nothing is taken apart into the floor')
    }
    assert.ok(parts.some(part => part.carrier), key + ' · has a carrier that holds the rest')
    assert.ok(parts.filter(part => !part.carrier).length >= 3, key + ' · at least three parts come off')
    // Colours tell parts apart: no two parts of one scene share a colour, and different groups use different families.
    for (const [i, a] of parts.entries()) for (const b of parts.slice(i + 1)) {
      assert.ok(colorDistance(a.color, b.color) >= 20, key + ' · ' + a.id + ' and ' + b.id + ' look alike')
    }
  }
})

test('every bench scene has a 3 to 8 step build guide that puts each part in place once, in reverse separation order', async () => {
  const scenes = await sceneKeys()
  const parts = new Map((await load<BenchPart[]>('parts')).flatMap(file => Object.entries(file.lists)))
  const book = await pages()
  const files = await load<BuildGuide>('build')
  const guides = new Map<string, BuildGuide>()
  for (const { name, source, lists } of files) {
    assert.match(name, /^\d\d-[a-z0-9-]+\.ts$/, name + ' · file name is NN-chapter.ts')
    assert.match(source, /satisfies Record<string, BuildGuide>/, name + ' · typed default export')
    for (const [key, guide] of Object.entries(lists)) {
      assert.ok(!guides.has(key), key + ' has two build guides')
      guides.set(key, guide)
    }
  }
  assert.deepEqual([...guides.keys()].sort(), scenes, 'one build guide per bench scene')
  for (const [key, guide] of guides) {
    const list = parts.get(key)!
    const byId = new Map(list.map(part => [part.id, part]))
    assert.ok(guide.steps.length >= 3 && guide.steps.length <= 8, key + ' · ' + guide.steps.length + ' steps, 3 to 8 expected')
    assert.ok(guide.needs.length >= 1 && guide.needs.every(filled), key + ' · Gerekenler')
    assert.ok(sentence(guide.check), key + ' · Kontrol')
    // The stop line is the page's own, so the bench never says less than the page.
    assert.equal(guide.stop, book.get(key)!.card.stop, key + ' · Durma koşulu matches the page')
    const placed: string[] = []
    for (const [n, step] of guide.steps.entries()) {
      const where = key + ' · step ' + (n + 1)
      assert.ok(sentence(step.text) && /[.:!?]$/.test(step.text), where + ' · one plain sentence')
      assert.doesNotMatch(step.text, /—/, where + ' · no em dash')
      assert.ok(step.text.length <= 220, where + ' · short enough to read at a glance')
      assert.ok(step.parts.length >= 1, where + ' · puts at least one part in place')
      for (const id of step.parts) assert.ok(byId.has(id), where + ' · ' + id + ' is not a part')
      placed.push(...step.parts)
    }
    assert.equal(new Set(placed).size, placed.length, key + ' · a part is placed twice')
    assert.deepEqual([...placed].sort(), list.map(part => part.id).sort(), key + ' · the steps place every part')
    // Building is taking apart backwards: the carrier first, then the parts that leave last.
    const order = placed.map(id => byId.get(id)!).filter(part => !part.carrier).map(part => part.stage)
    for (let i = 1; i < order.length; i++) assert.ok(order[i] <= order[i - 1], key + ' · build order is the reverse of the separation stages')
    assert.ok(list.filter(part => part.carrier).every(part => guide.steps[0].parts.includes(part.id)), key + ' · the carrier is set down in the first step')
  }
})

test('the bench stage offers the four views, the card sections and the build controls', async () => {
  const stage = await readFile(new URL('../src/exhibits/bench.ts', import.meta.url), 'utf8')
  const panels = await readFile(new URL('../src/exhibits/learn.ts', import.meta.url), 'utf8')
  for (const label of ['Görev', 'Parçalar', 'Malzeme listesi', 'Malzeme', 'Montaj sırası', 'Montaj', 'Parçalara ayır', 'Renk kodu']) assert.ok(stage.includes(label), 'stage text · ' + label)
  for (const label of ['Ne işe yarar', 'Yapılabilir mi', 'Kendin yap', 'Uyarla', 'Hazır al', 'Nereden temin edilir', 'Nasıl bağlanır', 'Güvenlik',
    'Gerekenler', 'Kontrol', 'Durma koşulu']) assert.ok(panels.includes(label), 'panel text · ' + label)
  assert.match(stage, /import\.meta\.glob[^\n]*'\.\.\/benches\/make\/\[0-9\]\*\.ts'/, 'making data is collected from src/benches/make')
  assert.doesNotMatch(stage, /glob[^\n]*benches\/(?:parts|build|make)[^\n]*eager/, 'learning data loads only when a learning view opens')
  assert.match(stage, /import\.meta\.glob[^\n]*'\.\.\/benches\/parts\/\*\.ts'/, 'part lists are collected from src/benches/parts')
  assert.match(stage, /import\.meta\.glob[^\n]*'\.\.\/benches\/build\/\*\.ts'/, 'build guides are collected from src/benches/build')
  assert.match(stage, /stopPropagation/, 'arrow keys on the step control do not turn the page')
})

// The exploded-3d-q content rules (scripts/check.mjs of the skill), per part.
const storeLike = /\b(?:A101|BİM|Bim|ŞOK|Migros|CarrefourSA|Bauhaus|Koçtaş|Tekzen|IKEA|Teknosa|MediaMarkt|Vatan|Hepsiburada|Trendyol|Amazon|n11|Çiçeksepeti|AliExpress|Temu|Decathlon|Praktiker)\b/
const flagged: [RegExp, string][] = [
  [/\b(?:ateş|alev|kibrit|çakmak|yak(?:ar|ma)|sıcak silikon|lehim)/i, 'fire or heat'],
  [/\b(?:bıçak|testere|maket bıçağı|keski|matkap)/i, 'blades, cutting or drilling'],
  [/\b(?:elektrik|gerilim|multimetre|jeneratör|dinamo|priz)\b/i, 'electricity'],
  [/\b(?:lityum|akü)\b/i, 'lithium or batteries'],
  [/\b(?:yağ|kimyasal|çamaşır suyu|sirke|cıva)\b/i, 'chemicals'],
  [/\b(?:mercek|büyüteç|lazer)\b/i, 'lenses, sun or lasers'],
]
test('every part says how to make, adapt or get it, how it joins, and how to stay safe', async () => {
  const parts = new Map((await load<BenchPart[]>('parts')).flatMap(file => Object.entries(file.lists)))
  const files = await load<Record<string, Make>>('make')
  const seen = new Set<string>()
  const modes = { diy: 0, mod: 0, buy: 0 }
  for (const { name, source, lists } of files) {
    assert.match(name, /^\d\d-[a-z0-9-]+\.ts$/, name + ' · file name is NN-chapter.ts')
    assert.match(source, /satisfies Record<string, Record<string, Make>>/, name + ' · typed default export')
    assert.doesNotMatch(source, /—/, name + ' · no em dash')
    assert.doesNotMatch(source, /https?:\/\/(?!www\.btk\.gov\.tr)/, name + ' · no unverified links')
    for (const [key, makes] of Object.entries(lists)) {
      assert.ok(parts.has(key), key + ' · making data for a bench without parts')
      assert.ok(!seen.has(key), key + ' · two making lists')
      seen.add(key)
      const ids = new Set(parts.get(key)!.map(part => part.id))
      assert.deepEqual(Object.keys(makes).sort(), [...ids].sort(), key + ' · one making entry per part')
      for (const [id, make] of Object.entries(makes)) {
        const where = key + ' · ' + id
        const text = JSON.stringify(make)
        assert.ok(['diy', 'mod', 'buy'].includes(make.mode), where + ' · mode is diy, mod or buy')
        modes[make.mode]++
        assert.ok([1, 2, 3, 4, 5].includes(make.difficulty), where + ' · difficulty 1 to 5')
        assert.ok(filled(make.time), where + ' · time')
        assert.ok(sentence(make.joins), where + ' · joins (how it is assembled)')
        assert.ok(make.connects.length >= 1, where + ' · connects to at least one part')
        for (const other of make.connects) {
          assert.ok(ids.has(other), where + ' · connects to an unknown part: ' + other)
          assert.notEqual(other, id, where + ' · connects to itself')
        }
        if (make.mode !== 'buy') {
          assert.ok(make.materials?.length && make.materials.every(filled), where + ' · materials')
          assert.ok(make.tools?.length && make.tools.every(filled), where + ' · tools')
          assert.ok((make.steps?.length ?? 0) >= 3, where + ' · at least three steps')
          for (const step of make.steps!) assert.ok(sentence(step) && /[.:!?][”")]?$/.test(step), where + ' · step is one sentence: ' + step)
          assert.ok(make.check && sentence(make.check), where + ' · check (how to tell it came out right)')
        }
        if (make.mode !== 'diy') {
          assert.ok(make.source?.names.length && make.source.names.every(filled), where + ' · source.names (the market name)')
          assert.ok(make.source.where.length && make.source.where.every(filled), where + ' · source.where (kinds of seller)')
          for (const shop of make.source.where) assert.doesNotMatch(shop, storeLike, where + ' · where names a kind of seller, not a store: ' + shop)
          for (const name of make.source.names) assert.ok(!/^[A-Z0-9-]{4,}$/.test(name) || name.startsWith('Örnek:'), where + ' · a model code only as Örnek: ' + name)
          for (const link of make.source.links ?? []) assert.match(link.url, /^https:\/\//, where + ' · links are https')
        }
        if (make.mode === 'buy') assert.ok(make.why && sentence(make.why), where + ' · why it is bought')
        assert.ok(!/₺|\$\s?\d|\d\s?(?:TL|USD|EUR)\b/.test(text) || make.source?.priceDate, where + ' · a price needs source.priceDate')
        // Topics that can hurt get a safety line: fire and heat, blades, electricity, batteries, chemicals, lenses.
        const said = [make.why, ...(make.materials ?? []), ...(make.tools ?? []), ...(make.steps ?? []), make.joins].join(' ')
        for (const [pattern, topic] of flagged) if (pattern.test(said)) assert.ok(make.safety && sentence(make.safety), where + ' · ' + topic + ' needs a safety line')
      }
    }
  }
  assert.deepEqual([...seen].sort(), [...parts.keys()].sort(), 'making data for every bench')
  assert.ok(modes.mod > 0 && modes.buy > 0 && modes.diy > 0, 'all three paths are used · ' + JSON.stringify(modes))
})

test('the bill of materials names every part with a short noun, not the full material line', async () => {
  const { bomName } = await import('../src/exhibits/learn.ts')
  const parts = await load<BenchPart[]>('parts')
  const makes = await load<Record<string, Make>>('make')
  const made = new Map(makes.flatMap(file => Object.entries(file.lists)))
  let counted = 0
  for (const file of parts) for (const [key, list] of Object.entries(file.lists)) for (const part of list) {
    const make = made.get(key)?.[part.id]
    if (!make) continue
    const name = bomName({ ...part, make })
    counted++
    assert(name.length >= 2 && name.length <= 30, key + ' · ' + part.id + ' · ' + JSON.stringify(name))
    assert(!/\d\s*(?:mm|cm)\b|\(|,\s*\d/.test(name), key + ' · ' + part.id + ' · ölçü ya da ayraç kaldı: ' + name)
  }
  assert(counted > 200, 'Malzeme listesi satırları: ' + counted)
  const sample = (text: string, bom?: string) => bomName({ ...parts[0].lists[Object.keys(parts[0].lists)[0]][0], make: { mode: 'diy', difficulty: 1, time: '5 dk', joins: '-', connects: [], materials: [text], bomName: bom } })
  assert.equal(sample('18 mm kontrplak, 60 × 30 cm'), 'Kontrplak')
  assert.equal(sample('2 adet 12 cm çaplı karton ya da plastik disk'), 'Karton ya da plastik disk')
  assert.equal(sample('6 × 1,5 cm sert karton şerit'), 'Sert karton şerit')
  assert.equal(sample('kırmızı, ince uçlu kalem'), 'Kırmızı, ince uçlu kalem')
  assert.equal(sample('yumruk büyüklüğünde taş', 'Kuru taş'), 'Kuru taş')
})
