import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import chapter from '../src/chapters/01-ilk-72-saat.ts'
import { campMaps, siteKeys } from '../src/camp.ts'
import { benches, type Bench } from '../src/labs.ts'
import { figures } from '../src/figures-index.ts'
import { LEVELS } from '../figures/lib/camp-drive.ts'
// @ts-expect-error: the generator is plain JavaScript
import { discover, fileOf } from '../scripts/figures.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
type Found = { chapter: string; page: string; path: string }
type Value = number | { t: number[] } | null
interface Module {
  id: string; chapter: string; page: string; bench: string; title: string; label: string; hint: string; drive: string
  build: (options?: object) => { stage: string; data: unknown; report: { parts: number; weight: number } }
}
interface Drive {
  follow: (bench: number[]) => Record<string, Value>
  readout?: (bench: number[]) => string
  motion?: (from: Record<string, Value>, to: Record<string, Value>, t: number) => Record<string, Value>
  attributes?: (bench: number[]) => Record<string, string>
  states: number[][]
  targets?: Record<string, number[]>
}

const found = discover() as Found[]
const load = async (entry: Found) => {
  const mod = (await import(pathToFileURL(entry.path).href)).default as Module
  const drive = await import(pathToFileURL(join(dirname(entry.path), mod.drive)).href) as Drive
  return { mod, drive }
}

/** The values a bench's controls can take: min, mid and max of each (camp benches: every site, -1 and rain). */
function samples(name: string): number[][] {
  if (name === 'camp' || name === 'night') {
    const sites = [-1, 0, 2, 5]
    return sites.flatMap((a) => sites.flatMap((b) => [[a, b, 5 - Math.max(a, 0), 3, 0], [a, b, 1, 4, 1]]))
  }
  const bench = (benches as Record<string, Bench>)[name]
  const lists = bench.controls.map((control) => [...new Set([control.min, Math.round((control.min + control.max) / 2), control.max])])
  return lists.reduce<number[][]>((all, list) => all.flatMap((prefix) => list.map((value) => [...prefix, value])), [[]])
}

const finite = (value: Value) => value === null || (typeof value === 'number' ? Number.isFinite(value) : value.t.length === 3 && value.t.every(Number.isFinite))

test('every figure module exports the figure interface', async () => {
  assert.ok(found.length >= 7)
  for (const entry of found) {
    const { mod, drive } = await load(entry)
    assert.equal(mod.id, entry.chapter + '/' + entry.page, entry.path)
    for (const key of ['title', 'label', 'hint', 'bench', 'drive'] as const) assert.equal(typeof mod[key], 'string', mod.id + ' ' + key)
    assert.equal(typeof mod.build, 'function', mod.id)
    assert.equal(typeof drive.follow, 'function', mod.id + ' follow')
    assert.ok(Array.isArray(drive.states) && drive.states.length >= 2, mod.id + ' states')
    assert.ok(!/[—]/.test(mod.title + mod.label + mod.hint), mod.id + ' has no em dash')
  }
})

test('every chapter 1 page resolves to a figure of its own bench', async () => {
  for (const page of chapter.pages) {
    const key = chapter.id + '/' + page.id
    assert.ok(figures[key], key + ' is in src/figures-index.ts')
    const entry = found.find((item) => item.chapter + '/' + item.page === key)
    assert.ok(entry, key + ' has a module')
    const { mod } = await load(entry)
    assert.equal(mod.bench, page.lab, key)
    assert.ok(figures[key].file.startsWith(fileOf(key) + '?v='), key)
    assert.ok(existsSync(join(root, 'public/figures', fileOf(key))), key + ' is built')
  }
  assert.equal(Object.keys(figures).length, found.length, 'the index lists exactly the discovered figures')
})

test('follow() never throws and gives finite values across every control range', async () => {
  for (const entry of found) {
    const { mod, drive } = await load(entry)
    const keys = Object.keys(drive.follow(drive.states[0])).sort()
    for (const values of [...samples(mod.bench), ...drive.states]) {
      const out = drive.follow(values)
      assert.deepEqual(Object.keys(out).sort(), keys, mod.id + ' ' + values)
      for (const [key, value] of Object.entries(out)) assert.ok(finite(value), `${mod.id} ${key} at ${values}`)
      if (drive.readout) assert.equal(typeof drive.readout(values), 'string')
      if (drive.attributes) assert.equal(typeof drive.attributes(values), 'object')
    }
    if (drive.motion) {
      for (const a of drive.states) for (const b of drive.states) for (const t of [0, 0.2, 0.5, 0.8, 1]) {
        const out = drive.motion(drive.follow(a), drive.follow(b), t)
        for (const [key, value] of Object.entries(out)) assert.ok(finite(value), `${mod.id} motion ${key}`)
      }
    }
    for (const point of Object.values(drive.targets ?? {})) assert.ok(point.length === 3 && point.every(Number.isFinite))
  }
})

test('the camp dioramas use the site levels of src/camp.ts', () => {
  for (const map of ['practice', 'transfer'] as const) {
    assert.deepEqual([...LEVELS[map]], siteKeys.map((site) => campMaps[map].sites[site].level), map)
  }
})

test('built figure files fit the payload budget and the generator is deterministic', async () => {
  for (const entry of found) {
    const id = entry.chapter + '/' + entry.page
    const text = readFileSync(join(root, 'public/figures', fileOf(id)), 'utf8')
    assert.ok(text.length <= 200 * 1024, id + ' is ' + Math.round(text.length / 1024) + ' KB')
    const json = JSON.parse(text)
    assert.equal(json.id, id)
    assert.ok(json.stage.includes('data-live'), id + ' stage has the live layer')
  }
  const { mod } = await load(found[0])
  assert.equal(JSON.stringify(mod.build().data), JSON.stringify(mod.build().data))
})
