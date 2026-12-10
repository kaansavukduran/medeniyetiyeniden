import { test } from 'node:test'
import assert from 'node:assert/strict'
import { directionOf, edgeWidth, facePlan, folios, neighbour, stackRatio } from '../src/spread.ts'

test('turning faces come from the right leaves of the right entries', () => {
  assert.deepEqual(facePlan(4, 5, true), {
    front: { entry: 4, leaf: 'play', live: true },
    back: { entry: 5, leaf: 'notes', live: false },
    under: { entry: 5, leaf: 'play', live: false },
  })
  assert.deepEqual(facePlan(4, 3, true), {
    front: { entry: 4, leaf: 'notes', live: true },
    back: { entry: 3, leaf: 'play', live: false },
    under: { entry: 3, leaf: 'notes', live: false },
  })
  assert.deepEqual(facePlan(4, 5, false), {
    front: { entry: 4, leaf: 'single', live: true },
    back: { paper: true },
    under: { entry: 5, leaf: 'single', live: false },
  })
  // A jump curls once in its direction and shows the page it lands on.
  assert.deepEqual(facePlan(2, 30, true).under, { entry: 30, leaf: 'play', live: false })
  assert.deepEqual(facePlan(30, 2, false).under, { entry: 2, leaf: 'single', live: false })
  assert.throws(() => facePlan(3, 3, true))
})

test('the book ends where it ends', () => {
  assert.equal(neighbour(0, -1, 41), -1)
  assert.equal(neighbour(0, 1, 41), 1)
  assert.equal(neighbour(40, 1, 41), -1)
  assert.equal(directionOf(3, 9), 1)
  assert.equal(directionOf(9, 3), -1)
  assert.equal(directionOf(3, 3), 0)
  assert.deepEqual(folios(0), { left: 1, right: 2 })
  assert.deepEqual(folios(40), { left: 81, right: 82 })
  assert.equal(stackRatio(0, 41), 0)
  assert.equal(stackRatio(40, 41), 1)
  assert.equal(stackRatio(0, 1), 0)
  assert.equal(edgeWidth(200), 44)
  assert.equal(edgeWidth(700), 84)
})
