import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import type { Chapter } from '../src/content.ts'
import { fieldGuides } from '../src/guides/field.ts'
import { mechanicalGuides, alignmentHeights } from '../src/guides/mechanical.ts'
import { infrastructureGuides } from '../src/guides/infrastructure.ts'
import { scienceGuides } from '../src/guides/science.ts'
import { digitalGuides } from '../src/guides/digital.ts'

const catalogs = [fieldGuides, mechanicalGuides, infrastructureGuides, scienceGuides, digitalGuides]

test('every book page has a sourced note and a unique reversible guided lesson', async () => {
  const chapterDir = new URL('../src/chapters/', import.meta.url)
  const routes: string[] = []
  for (const name of await readdir(chapterDir)) {
    if (!name.endsWith('.ts')) continue
    const chapter: Chapter = (await import(new URL(name, chapterDir).href)).default
    for (const page of chapter.pages) {
      const key = chapter.id + '/' + page.id
      assert.ok(page.history?.text && page.history.source.url.startsWith('https://'), key)
      routes.push(key)
    }
  }
  assert.deepEqual(catalogs.flatMap(catalog => Object.keys(catalog)).sort(), routes.sort())
  for (const catalog of catalogs) {
    for (const [key, lesson] of Object.entries(catalog)) {
      const last = lesson.steps.length - 1
      assert.ok(last >= 1, key)
      const start = lesson.reading(0)
      for (let position = 0; position <= last; position += .25) {
        const reading = lesson.reading(position)
        assert.ok(reading.trim(), key)
        assert.doesNotMatch(reading, /NaN|Infinity|undefined|</, key)
      }
      const stops = lesson.steps.map((_, step) => lesson.reading(step))
      assert.ok(new Set(stops).size > 1, key + ' · the reading changes between stages')
      assert.ok(lesson.steps.every(step => step.title.trim() && step.text.trim()), key)
      assert.equal(lesson.reading(0), start, key)
    }
  }
})

test('every guided page has a 3D exhibit and no page keeps a 2D drawing', async () => {
  const sources = await Promise.all(['field', 'mechanical', 'infrastructure', 'science', 'digital'].map(name =>
    readFile(new URL('../src/exhibits/' + name + '.ts', import.meta.url), 'utf8')))
  const exhibitKeys = sources.flatMap(source => [...source.matchAll(/^\s*'([a-z0-9-]+\/[a-z0-9-]+)':/gm)].map(match => match[1]))
  assert.deepEqual(exhibitKeys.sort(), catalogs.flatMap(catalog => Object.keys(catalog)).sort())
  const guideSources = await Promise.all(['field', 'mechanical', 'infrastructure', 'science', 'digital', 'player'].map(name =>
    readFile(new URL('../src/guides/' + name + '.ts', import.meta.url), 'utf8')))
  for (const source of guideSources) assert.doesNotMatch(source, /<svg|<path|<rect|data-guide-step|Teknik çizim/)
})

test('3D bearing heights follow the same signed adjustment as the guide at every stop', () => {
  const lesson = mechanicalGuides['cark-makine/mil-yatak']
  const differences = lesson.steps.map((_, position) => {
    const [left, right] = alignmentHeights(position)
    return right - left
  })
  assert.deepEqual(differences, [-7, -7, -6, 0, 1, 0])
})
