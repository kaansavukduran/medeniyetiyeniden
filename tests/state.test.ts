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
