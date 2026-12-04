import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decodeProgress } from '../src/state.ts'

test('progress tolerates corrupt or older records', () => {
  assert.deepEqual(decodeProgress('{'), { lastPage: '', solved: [] })
  assert.deepEqual(decodeProgress('{"lastPage":"one/a","solved":[3,"one/b","one/b"]}'), {
    lastPage: 'one/a', solved: ['one/b'],
  })
})
