import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { liveBudgetMs, liveFrameMs, meshed, phase } from '../src/exhibits/motion.ts'

const tau = Math.PI * 2
const close = (a: number, b: number, message: string) => assert.ok(Math.abs(a - b) < 1e-9, message + ' · ' + a + ' ≠ ' + b)

test('a running phase changes speed without jumping', () => {
  const spin = phase()
  close(spin(0, 2), 0, 'starts at zero')
  close(spin(1, 2), 2, 'one second at 2 per second')
  close(spin(1, 9), 2, 'the same moment gives the same value, whatever the new speed')
  close(spin(1.5, 4), 4, 'half a second at the new speed adds 2')
  close(spin(1.2, 4), 4, 'time never runs backwards')
  close(spin(3, 0), 4, 'a stopped part stays where it stopped')
})

test('meshed gears turn the other way at the tooth ratio', () => {
  for (const [inTeeth, outTeeth] of [[8, 32], [12, 24], [24, 12], [16, 16]]) {
    const a = meshed(1, inTeeth, outTeeth), b = meshed(1.25, inTeeth, outTeeth)
    const input = b.input - a.input, output = b.output - a.output
    close(input, tau / 4, inTeeth + '/' + outTeeth + ' input quarter turn')
    assert.ok(Math.sign(output) === -Math.sign(input), inTeeth + '/' + outTeeth + ' output turns the other way')
    close(-output / input, inTeeth / outTeeth, inTeeth + '/' + outTeeth + ' speed ratio')
    // Teeth pass the contact point at the same rate on both wheels, so the pair stays in mesh.
    close(input / tau * inTeeth, -output / tau * outTeeth, inTeeth + '/' + outTeeth + ' teeth per turn')
  }
})

test('live benches draw fewer frames on phones and the software painter', () => {
  assert.equal(liveFrameMs('webgl2', 1, false), 0)
  assert.equal(liveFrameMs('webgl2', 3, false), 33)
  assert.equal(liveFrameMs('webgl2', 1, true), 33)
  assert.equal(liveFrameMs('canvas2d', 1, false), 50)
  assert.ok(liveBudgetMs('canvas2d') < liveBudgetMs('webgl2'))
})

test('the scenes that move on their own say so', async () => {
  // Scene files whose motion is the point; each sets view.live for the states that move.
  const live: Record<string, number> = {
    '01-ilk-72-saat.ts': 5, '04-makine.ts': 2, '05-su-gucu.ts': 4, '06-elektrik.ts': 2, '08-dijital.ts': 5,
  }
  for (const [name, count] of Object.entries(live)) {
    const source = await readFile(new URL('../src/benches/' + name, import.meta.url), 'utf8')
    assert.equal(source.match(/view\.live = /g)?.length ?? 0, count, name + ' · live scenes')
    // A speed that follows a value is integrated, so changing it never makes a part jump.
    assert.doesNotMatch(source, /view\.seconds \* (view\.shown|speed|turns|f\b|flow)/, name + ' · value-driven speed goes through phase()')
  }
})
