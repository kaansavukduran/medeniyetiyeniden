import assert from 'node:assert/strict'
import { test } from 'node:test'
import { anatomyScenes, makeRig } from '../src/anatomy/view.ts'
import { campScene } from '../src/anatomy/field.ts'
import { Rig, frame } from '../src/anatomy/geometry.ts'
import { alignmentHeight, opticsScreen } from '../src/anatomy/pilots.ts'
import { benches, type LabName } from '../src/labs.ts'
import { siteKeys } from '../src/camp.ts'

const neutral = { angle: 0, branch: -1, memory: 0 }

function checkRig(rig: Rig) {
  assert.ok(rig.partCount >= 40, 'the instrument must include at least forty solid parts')
  const markup = rig.render()
  assert.doesNotMatch(markup, /NaN|Infinity|undefined/)
  assert.match(markup, /<polygon /)
  for (const [, points] of markup.matchAll(/points="([^"]+)"/g)) {
    for (const point of points.split(' ')) {
      const [x, y] = point.split(',').map(Number)
      assert.ok(Number.isFinite(x + y), point)
      assert.ok(x >= 0 && x <= frame.width && y >= frame.top && y <= frame.top + frame.height, point + ' must fit the instrument card')
    }
  }
  return markup
}

test('all bench levhas have solid geometry at representative control positions', () => {
  assert.deepEqual(Object.keys(anatomyScenes).sort(), Object.keys(benches).sort())
  const drawings = new Set<string>()
  for (const name of Object.keys(benches) as LabName[]) {
    const { controls } = benches[name]
    const values = controls.map(control => control.value)
    const drawing = checkRig(makeRig(name, values, neutral))
    assert.ok(!drawings.has(drawing), name + ' must have a lesson-specific instrument')
    drawings.add(drawing)
    for (const boundary of ['min', 'max'] as const) checkRig(makeRig(name, controls.map(control => control[boundary]), neutral))
    if (benches[name].quest.start) checkRig(makeRig(name, benches[name].quest.start!, neutral))
    checkRig(makeRig(name, benches[name].quest.solution.slice(0, controls.length), neutral))
  }
  assert.equal(drawings.size, 39)
})

test('both camp levhas illustrate flood and placement state', () => {
  for (const map of ['practice', 'transfer'] as const) {
    const drawings = new Set<string>()
    for (const site of siteKeys) for (const rain of [false, true]) {
      const rig = new Rig()
      campScene(rig, map, { rain, placements: { shelter: site, water: 'E' } }, site)
      const drawing = checkRig(rig)
      assert.ok(!drawings.has(drawing))
      drawings.add(drawing)
    }
  }
})

test('the mil and optics handles share their physical coordinates with the scene', () => {
  assert.equal(alignmentHeight(18), 47.7)
  assert.ok(Math.abs(alignmentHeight(20) - alignmentHeight(18) - 3.3) < .0001)
  assert.equal(opticsScreen(30), 41.5)
  assert.notEqual(makeRig('alignment', [18,18], neutral).render(), makeRig('alignment', [22,18], neutral).render())
  assert.notEqual(makeRig('focus', [30,30], neutral).render(), makeRig('focus', [30,60], neutral).render())
  assert.notEqual(makeRig('focus', [30,60], neutral).render(), makeRig('focus', [20,60], neutral).render())
  assert.notEqual(makeRig('wheel', [3,1,0,1], neutral).render(), makeRig('wheel', [3,0,0,1], neutral).render())
  assert.notEqual(makeRig('wheel', [3,1,0,1], neutral).render(), makeRig('wheel', [3,1,1,1], neutral).render())
})
