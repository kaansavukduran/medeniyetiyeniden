import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const artDir = fileURLToPath(new URL('../public/art/', import.meta.url))

function pngSize(file: string) {
  const data = readFileSync(join(artDir, file))
  assert.equal(data.toString('ascii', 12, 16), 'IHDR', file)
  return [data.readUInt32BE(16), data.readUInt32BE(20)]
}

test('book artwork and guide atlas cells meet the 128-pixel minimum', () => {
  for (const file of readdirSync(artDir, { recursive: true }).filter(name => name.endsWith('.png'))) {
    assert.ok(pngSize(file).every(size => size >= 128), file)
  }
  assert.deepEqual(pngSize('aion.png'), [9 * 128, 128])
  assert.deepEqual(pngSize('omer.png'), [3 * 128, 128])
  for (const guide of ['aion', 'omer']) {
    assert.deepEqual(pngSize('atlas/' + guide + '.png'), [(guide === 'aion' ? 14 : 10) * 192, 192])
    assert.deepEqual(pngSize('atlas/' + guide + '-portrait.png'), [256, 256])
  }
})
