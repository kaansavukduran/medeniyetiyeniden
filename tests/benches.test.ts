import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import type { Chapter } from '../src/content.ts'

// Chapters whose every "Kendin dene" page has a 3D bench scene. Add a chapter's number when it is done.
const converted = ['01', '02', '03', '04', '05', '06', '07', '08', '09']
// Pages that keep their own driven model instead of a bench scene.
const ownModel = new Set(['alignment'])

async function chapterFiles() {
  const dir = new URL('../src/chapters/', import.meta.url)
  const names = (await readdir(dir)).filter(name => name.endsWith('.ts')).sort()
  return Promise.all(names.map(async name => ({ number: name.slice(0, 2), chapter: (await import(new URL(name, dir).href)).default as Chapter })))
}

async function benchFiles() {
  const dir = new URL('../src/benches/', import.meta.url)
  const names = (await readdir(dir)).filter(name => name.endsWith('.ts')).sort()
  return Promise.all(names.map(async name => ({ name, source: await readFile(new URL(name, dir), 'utf8') })))
}

test('bench scenes follow the one-file-per-chapter contract and name real pages', async () => {
  const chapters = await chapterFiles()
  const pages = new Map(chapters.flatMap(({ number, chapter }) => chapter.pages.map(page => [chapter.id + '/' + page.id, { number, page }] as const)))
  const seen = new Set<string>()
  for (const { name, source } of await benchFiles()) {
    assert.match(name, /^\d\d-[a-z0-9-]+\.ts$/, name + ' · file name is NN-chapter.ts')
    assert.match(source, /export default \{[\s\S]*\} satisfies Record<string, BenchExhibit>/, name + ' · default export of scenes')
    const keys = [...source.matchAll(/^\s*'([a-z0-9-]+\/[a-z0-9-]+)':/gm)].map(match => match[1])
    assert.ok(keys.length, name + ' · declares scenes')
    for (const key of keys) {
      const entry = pages.get(key)
      assert.ok(entry, name + ' · ' + key + ' is not a page')
      assert.equal(entry.number, name.slice(0, 2), name + ' · ' + key + ' belongs to chapter ' + entry.number)
      assert.ok(!seen.has(key), key + ' has two scenes')
      seen.add(key)
    }
    // Scenes are built from the guided exhibits' parts, not from a second engine.
    assert.match(source, /from '\.\.\/exhibits\/(field|mechanical|infrastructure|science|digital)'/, name + ' · reuses exhibit parts')
    assert.doesNotMatch(source, /WebGLRenderer|getContext\(|requestAnimationFrame/, name + ' · the stage owns rendering')
  }
  for (const { number, chapter } of chapters) {
    if (!converted.includes(number)) continue
    for (const page of chapter.pages) {
      const key = chapter.id + '/' + page.id
      if (ownModel.has(page.lab)) assert.ok(!seen.has(key), key + ' keeps its own model')
      else assert.ok(seen.has(key), key + ' · converted chapter page without a bench scene')
    }
  }
})

test('the bench stage keeps one context, stays still when idle and offers the fallbacks', async () => {
  const stage = await readFile(new URL('../src/exhibits/bench.ts', import.meta.url), 'utf8')
  assert.match(stage, /import\.meta\.glob[^\n]*'\.\.\/benches\/\*\.ts'/, 'scenes are collected from src/benches')
  assert.match(stage, /IntersectionObserver/, 'offscreen stages do not render')
  assert.match(stage, /prefers-reduced-motion/, 'reduced motion is respected')
  assert.match(stage, /forceContextLoss/, 'a closed stage releases its WebGL context')
  assert.match(stage, /makeCanvas/, 'WebGL 2 with the Canvas 2D painter as fallback')
  const player = await readFile(new URL('../src/guides/player.ts', import.meta.url), 'utf8')
  assert.match(player, /closeScene\(\)\s*\n\s*activateFree/, 'the guided scene closes before the practice opens its own')
  const bench = await readFile(new URL('../src/workbench.ts', import.meta.url), 'utf8')
  assert.match(bench, /3B düzenek açılamadı/, 'text fallback without any renderer')
})
