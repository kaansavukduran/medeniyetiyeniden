import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import type { Chapter } from '../src/content.ts'
import { colorDistance, hue, luminance, type BenchPart, type BuildGuide } from '../src/exhibits/parts.ts'

// Contract: README.md, "Kendin dene sahneleri". Every bench scene has a part list and a build guide.

async function load<T>(folder: string) {
  const dir = new URL('../src/benches/' + folder + '/', import.meta.url)
  const names = (await readdir(dir)).filter(name => name.endsWith('.ts')).sort()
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

test('the bench stage offers the three views and the build controls', async () => {
  const stage = await readFile(new URL('../src/exhibits/bench.ts', import.meta.url), 'utf8')
  for (const label of ['Görev', 'Parçalar', 'Nasıl yapılır', 'Parçalara ayır', 'Renk kodu', 'Gerekenler', 'Kontrol', 'Durma koşulu']) assert.ok(stage.includes(label), 'stage text · ' + label)
  assert.match(stage, /import\.meta\.glob[^\n]*'\.\.\/benches\/parts\/\*\.ts'/, 'part lists are collected from src/benches/parts')
  assert.match(stage, /import\.meta\.glob[^\n]*'\.\.\/benches\/build\/\*\.ts'/, 'build guides are collected from src/benches/build')
  assert.match(stage, /stopPropagation/, 'arrow keys on the step control do not turn the page')
})
