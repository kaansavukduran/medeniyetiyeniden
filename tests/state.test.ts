import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decodeProgress } from '../src/state.ts'

test('progress tolerates corrupt or older records', () => {
  assert.deepEqual(decodeProgress('{'), { lastPage: '', solved: [] })
  assert.deepEqual(decodeProgress('{"lastPage":"one/a","solved":[3,"one/b","one/b"]}'), {
    lastPage: 'one/a', solved: ['one/b'],
  })
})

test('solved page keys keep the old format and are recorded once', async () => {
  const { markSolved, solvedKey } = await import('../src/state.ts')
  const progress = decodeProgress('{"lastPage":"cark-makine/disli-orani","solved":["ilk-72-saat/barinak","cark-makine/kaldirac"]}')
  assert.deepEqual(progress.solved, ['ilk-72-saat/barinak', 'cark-makine/kaldirac'])
  assert.equal(solvedKey('cark-makine', 'disli-orani'), 'cark-makine/disli-orani')
  assert.equal(markSolved(progress, 'cark-makine/disli-orani'), true)
  assert.equal(markSolved(progress, 'cark-makine/disli-orani'), false)
  assert.deepEqual(decodeProgress(JSON.stringify(progress)).solved, ['ilk-72-saat/barinak', 'cark-makine/kaldirac', 'cark-makine/disli-orani'])
})

test('a v1.x save (v1.7.0 to v1.10.0 shape) still loads under the same key in v2', async () => {
  const { storageKey } = await import('../src/state.ts')
  const { readdirSync } = await import('node:fs')
  assert.equal(storageKey, 'medeniyet-progress-v1')
  // As v1.10.0 wrote it: last page, solved pages, both camp maps with handoff and the water book stock.
  const saved = JSON.stringify({
    lastPage: 'cark-makine/disli-orani',
    solved: ['ilk-72-saat/gozlem', 'ilk-72-saat/barinak', 'ilk-72-saat/ilk-gece', 'atolye-su-gucu/devir', 'bilim-optik/odak'],
    camp: {
      practice: { placements: { shelter: 'C', water: 'B', waste: 'D', exit: 'F' }, rain: true },
      transfer: { placements: { shelter: 'D', water: 'B', waste: 'F', exit: 'A' }, rain: true, reviewed: true, handedOff: true, handoffStock: 18 },
      stock: 18,
    },
  })
  const progress = decodeProgress(saved)
  assert.equal(progress.lastPage, 'cark-makine/disli-orani')
  assert.equal(progress.solved.length, 5)
  assert.deepEqual(progress.camp?.practice, { placements: { shelter: 'C', water: 'B', waste: 'D', exit: 'F' }, rain: true })
  assert.deepEqual(progress.camp?.transfer, { placements: { shelter: 'D', water: 'B', waste: 'F', exit: 'A' }, rain: true, reviewed: true, handedOff: true, handoffStock: 18 })
  assert.equal(progress.camp?.stock, 18)
  assert.equal(decodeProgress(JSON.stringify(progress)).camp?.stock, 18)
  // Every page key a v1.x save can hold still names a page of the book.
  const dir = new URL('../src/chapters/', import.meta.url)
  const keys = new Set<string>()
  for (const name of readdirSync(dir).filter(file => file.endsWith('.ts'))) {
    const chapter = (await import(new URL(name, dir).href)).default as { id: string; pages: { id: string }[] }
    for (const page of chapter.pages) keys.add(chapter.id + '/' + page.id)
  }
  for (const key of [progress.lastPage, ...progress.solved]) assert.ok(keys.has(key), key)
  // Garbage inside a v1 record is dropped field by field; the rest survives.
  const mixed = decodeProgress('{"lastPage":7,"solved":["bilim-optik/odak",null],"camp":{"practice":{"placements":{"shelter":"Z","exit":"F"},"rain":"yes"},"stock":-3}}')
  assert.deepEqual(mixed, { lastPage: '', solved: ['bilim-optik/odak'], camp: { practice: { placements: { exit: 'F' }, rain: false } } })
})
