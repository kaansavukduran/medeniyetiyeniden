import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { test } from 'node:test'
import type { Chapter } from '../src/content.ts'
import { fieldGuides } from '../src/guides/field.ts'
import { mechanicalGuides, alignmentHeights } from '../src/guides/mechanical.ts'
import { infrastructureGuides } from '../src/guides/infrastructure.ts'
import { scienceGuides } from '../src/guides/science.ts'
import { digitalGuides } from '../src/guides/digital.ts'

const catalogs = [fieldGuides, mechanicalGuides, infrastructureGuides, scienceGuides, digitalGuides]

test('every book page has a sourced note and a unique reversible illustrated lesson', async () => {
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
      const start = lesson.frame(0)
      for (let position = 0; position <= last; position += .25) {
        const frame = lesson.frame(position)
        assert.ok(frame.reading.trim() && frame.svg.length > 100, key)
        assert.doesNotMatch(frame.svg + frame.reading, /NaN|Infinity|undefined/, key)
        for (const match of frame.svg.matchAll(/data-guide-step="(.*?)"/g)) {
          const destination = Number(match[1])
          assert.ok(Number.isInteger(destination) && destination >= 0 && destination <= last, key)
        }
      }
      for (let step = 1; step <= last; step++) {
        assert.ok(lesson.frame(step).svg !== lesson.frame(step - 1).svg, key + ' · ' + lesson.steps[step].title)
      }
      assert.deepEqual(lesson.frame(0), start, key)
    }
  }
})

test('3D bearing heights follow the same signed adjustment as the guide at every stop', () => {
  const lesson = mechanicalGuides['cark-makine/mil-yatak']
  const differences = lesson.steps.map((_, position) => {
    const [left, right] = alignmentHeights(position)
    return right - left
  })
  assert.deepEqual(differences, [-7, -7, -6, 0, 1, 0])
})
