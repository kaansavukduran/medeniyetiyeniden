import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decodeProgress, readAnswer } from '../src/state.ts'

test('progress tolerates corrupt or older records', () => {
  assert.deepEqual(decodeProgress('{'), { lastPage: '', solved: [] })
  assert.deepEqual(decodeProgress('{"lastPage":"one/a","solved":[3,"one/b","one/b"]}'), {
    lastPage: 'one/a', solved: ['one/b'],
  })
})

test('numbers accept the Turkish decimal separator without accepting empty input', () => {
  assert.equal(readAnswer('1,25'), 1.25)
  assert.equal(readAnswer(''), null)
  assert.equal(readAnswer('0x12'), null)
  assert.equal(readAnswer('2,5 L'), null)
})
