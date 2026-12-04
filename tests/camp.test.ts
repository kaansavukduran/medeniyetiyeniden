import assert from 'node:assert/strict'
import { test } from 'node:test'
import { campPhase, checkCamp, type CampDraft } from '../src/camp.ts'
import { decodeProgress } from '../src/state.ts'

const firstCamp = { rain: true, placements: { shelter: 'B', water: 'C', waste: 'D', exit: 'F' } } satisfies CampDraft
const secondCamp = { rain: true, placements: { shelter: 'D', water: 'B', waste: 'F', exit: 'A' } } satisfies CampDraft

test('the camp check exposes flooding, drainage, duplicate placements and the exit route', () => {
  assert.equal(checkCamp('practice', firstCamp), null)
  assert.equal(checkCamp('practice', { ...firstCamp, placements: { ...firstCamp.placements, shelter: 'A' } })?.role, 'shelter')
  assert.equal(checkCamp('practice', { ...firstCamp, placements: { shelter: 'D', water: 'B', waste: 'C', exit: 'F' } })?.role, 'waste')
  assert.equal(checkCamp('practice', { ...firstCamp, placements: { ...firstCamp.placements, water: 'B' } })?.role, 'water')
  assert.equal(checkCamp('practice', { ...firstCamp, placements: { shelter: 'C', water: 'B', waste: 'D', exit: 'E' } })?.role, 'exit')
})

test('rain review restores old drafts and requires a new test after editing', () => {
  assert.equal(campPhase('transfer', secondCamp), 'review')
  assert.equal(campPhase('transfer', { ...secondCamp, reviewed: false }), 'planning')
  assert.equal(campPhase('transfer', { ...firstCamp, reviewed: true, handedOff: true }), 'planning')
  const progress = decodeProgress(JSON.stringify({
    lastPage: 'ilk-72-saat/ilk-gece', solved: [],
    camp: { stock: 13, transfer: { ...secondCamp, reviewed: true, handedOff: true, handoffStock: null } },
  }))
  assert.equal(campPhase('transfer', progress.camp!.transfer!), 'handed-off')
  assert.equal(progress.camp!.transfer!.handoffStock, null)
})

test('the handoff terrain requires a new plan and survives saving with the verified stock', () => {
  assert.ok(checkCamp('transfer', firstCamp))
  assert.equal(checkCamp('transfer', secondCamp), null)
  const progress = {
    lastPage: 'ilk-72-saat/ilk-gece', solved: ['ilk-72-saat/stok'],
    camp: { stock: 13, practice: firstCamp, transfer: { ...secondCamp, handedOff: true } },
  }
  assert.deepEqual(decodeProgress(JSON.stringify(progress)), progress)
  assert.deepEqual(decodeProgress('{"lastPage":"","solved":[],"camp":{"practice":{"placements":{"shelter":"Z","water":"B","unknown":"F"}}}}').camp,
    { practice: { placements: { water: 'B' }, rain: false } })
})
