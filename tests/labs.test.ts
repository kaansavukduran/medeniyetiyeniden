import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { benches, questValues, type Bench } from '../src/labs.ts'

const all = Object.entries(benches) as [string, Bench][]
const chapterDir = fileURLToPath(new URL('../src/chapters/', import.meta.url))
const defaults = (bench: Bench) => bench.controls.map(control => control.value)
const start = (bench: Bench) => bench.quest.start ?? defaults(bench)
const inRange = (bench: Bench, values: number[]) => bench.controls.every((control, index) => {
  const value = values[index]
  const step = control.step ?? 1
  return value >= control.min && value <= control.max && Math.abs((value - control.min) / step - Math.round((value - control.min) / step)) < 1e-9
})

test('every bench referenced by a chapter exists and every bench is used', () => {
  const used = new Set<string>()
  for (const file of readdirSync(chapterDir)) {
    for (const match of readFileSync(chapterDir + file, 'utf8').matchAll(/lab: '([^']+)'/g)) used.add(match[1])
  }
  const camp = new Set(['camp', 'night'])
  for (const name of used) if (!camp.has(name)) assert.ok(name in benches, name + ' is referenced but missing')
  for (const [name] of all) assert.ok(used.has(name), name + ' is never referenced')
})

test('every bench has a quest that starts unsolved and has a valid solution', () => {
  for (const [name, bench] of all) {
    const { quest } = bench
    assert.ok(quest, name)
    assert.ok(quest.task.trim() && quest.praise.trim(), name + ' text')
    assert.equal(start(bench).length, bench.controls.length, name + ' start length')
    assert.ok(inRange(bench, start(bench)), name + ' start in range')
    assert.equal(quest.met(questValues(bench, start(bench))), false, name + ' start must not satisfy the quest')
    const solution = quest.solution
    assert.equal(solution.length, bench.controls.length + (bench.memory ? 1 : 0), name + ' solution length')
    assert.ok(inRange(bench, solution), name + ' solution in range')
    assert.equal(quest.met(solution), true, name + ' solution must satisfy the quest')
    for (const index of quest.lock ?? []) assert.equal(solution[index], start(bench)[index], name + ' locked control keeps its start value')
    for (const index of quest.hide ?? []) assert.ok(quest.lock?.includes(index), name + ' hidden controls are locked')
    if (quest.hint) {
      const hint = quest.hint(questValues(bench, start(bench)))
      assert.ok(hint && hint.trim(), name + ' hint for the start state')
    }
  }
})

test('the worked example is not a free answer while the quest is open', () => {
  for (const [name, bench] of all) {
    // Örneğe dön restores the worked example but keeps the givens of the task.
    const values = defaults(bench).map((value, index) => bench.quest.lock?.includes(index) ? start(bench)[index] : value)
    assert.equal(bench.quest.met(questValues(bench, values)), false, name)
  }
})

test('read-outs never throw across the control ranges', () => {
  for (const [name, bench] of all) {
    const samples = bench.controls.map(control => {
      const step = control.step ?? 1
      const middle = control.min + Math.round((control.max - control.min) / 2 / step) * step
      return [control.min, middle, control.max]
    })
    for (let pick = 0; pick < 3 ** samples.length; pick++) {
      const values = samples.map((options, index) => options[Math.floor(pick / 3 ** index) % 3])
      for (const stored of bench.memory ? [0, 1] : [0]) {
        const full = questValues(bench, values, stored)
        for (const read of [bench.reading, bench.quest.live].filter(Boolean)) {
          const text = read!(full)
          assert.equal(typeof text, 'string', name)
          assert.ok(text.trim() && !text.includes('undefined') && !text.includes('NaN'), name + ' · ' + text)
        }
        assert.equal(typeof bench.quest.met(full), 'boolean', name)
        const hint = bench.quest.hint?.(full)
        assert.ok(hint === undefined || (typeof hint === 'string' && !hint.includes('undefined')), name)
      }
    }
  }
})

test('the quest text follows the house style', () => {
  for (const [name, bench] of all) {
    for (const text of [bench.quest.task, bench.quest.praise]) {
      assert.ok(!text.includes('—'), name + ' has an em dash')
      assert.match(text, /[.?]$/, name + ' ends a sentence')
    }
  }
})

test('controls set from the model are on/off toggles the quest needs', () => {
  for (const [name, bench] of all) {
    for (const index of bench.inModel ?? []) {
      const control = bench.controls[index]
      assert.ok(control && control.min === 0 && control.max === 1 && !control.options, name + ' in-model control ' + index)
      assert.ok(!bench.quest.lock?.includes(index), name + ' in-model control is not a given')
    }
  }
  // Observation: inspecting the second branch is the second trace; the wheel's coupling joins the shaft.
  assert.deepEqual(benches.observation.inModel, [2])
  assert.equal(benches.observation.quest.solution[2], 1)
  assert.deepEqual(benches.wheel.inModel, [1])
  assert.equal(benches.wheel.quest.solution[1], 1)
})
