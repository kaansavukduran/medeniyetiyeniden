import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'
import { atlas } from '../src/atlas.ts'

const artDir = fileURLToPath(new URL('../public/art/', import.meta.url))
const sceneDensity = 2
const paletteLimit = { aion: 48, omer: 32 } as const

function pngSize(file: string) {
  const data = readFileSync(join(artDir, file))
  assert.equal(data.toString('ascii', 12, 16), 'IHDR', file)
  return [data.readUInt32BE(16), data.readUInt32BE(20)]
}

interface Bitmap { width: number; height: number; rgba: Uint8Array }

// Minimal PNG decoder: 8-bit greyscale, RGB, palette, grey+alpha or RGBA, not interlaced.
function decodePng(file: string): Bitmap {
  const data = readFileSync(join(artDir, file))
  let offset = 8
  let width = 0
  let height = 0
  let colorType = 0
  let palette: Buffer | undefined
  let transparency: Buffer | undefined
  const chunks: Buffer[] = []
  while (offset < data.length) {
    const length = data.readUInt32BE(offset)
    const type = data.toString('ascii', offset + 4, offset + 8)
    const body = data.subarray(offset + 8, offset + 8 + length)
    if (type === 'IHDR') {
      width = body.readUInt32BE(0)
      height = body.readUInt32BE(4)
      assert.equal(body[8], 8, `${file}: bit depth`)
      colorType = body[9]
      assert.equal(body[12], 0, `${file}: interlaced PNG`)
    } else if (type === 'PLTE') palette = body
    else if (type === 'tRNS') transparency = body
    else if (type === 'IDAT') chunks.push(body)
    else if (type === 'IEND') break
    offset += 12 + length
  }
  const channels = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[colorType]
  assert.ok(channels, `${file}: colour type ${colorType}`)
  const raw = inflateSync(Buffer.concat(chunks))
  const stride = width * channels
  const pixels = new Uint8Array(stride * height)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? pixels[y * stride + x - channels] : 0
      const up = y ? pixels[(y - 1) * stride + x] : 0
      const upLeft = y && x >= channels ? pixels[(y - 1) * stride + x - channels] : 0
      let predictor = 0
      if (filter === 1) predictor = left
      else if (filter === 2) predictor = up
      else if (filter === 3) predictor = (left + up) >> 1
      else if (filter === 4) {
        const p = left + up - upLeft
        const pa = Math.abs(p - left)
        const pb = Math.abs(p - up)
        const pc = Math.abs(p - upLeft)
        predictor = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft
      }
      pixels[y * stride + x] = (line[x] + predictor) & 255
    }
  }
  const rgba = new Uint8Array(width * height * 4)
  for (let i = 0; i < width * height; i++) {
    const p = pixels.subarray(i * channels, (i + 1) * channels)
    if (colorType === 6) rgba.set(p, i * 4)
    else if (colorType === 2) rgba.set([p[0], p[1], p[2], 255], i * 4)
    else if (colorType === 0) rgba.set([p[0], p[0], p[0], 255], i * 4)
    else if (colorType === 4) rgba.set([p[0], p[0], p[0], p[1]], i * 4)
    else rgba.set([palette![p[0] * 3], palette![p[0] * 3 + 1], palette![p[0] * 3 + 2], transparency?.[p[0]] ?? 255], i * 4)
  }
  return { width, height, rgba }
}

function cellStats(image: Bitmap, frame: number) {
  const { cell } = atlas
  let top = cell
  let bottom = -1
  let left = cell
  let right = -1
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      if (image.rgba[(y * image.width + frame * cell + x) * 4 + 3]) {
        top = Math.min(top, y)
        bottom = Math.max(bottom, y)
        left = Math.min(left, x)
        right = Math.max(right, x)
      }
    }
  }
  return { top, foot: bottom + 1, centre: (left + right + 1) / 2 }
}

test('book artwork and guide atlas cells meet the 128-pixel minimum', () => {
  for (const file of readdirSync(artDir, { recursive: true }).map(String).filter(name => name.endsWith('.png'))) {
    assert.ok(pngSize(file).every(size => size >= 128), file)
  }
  assert.equal(atlas.cell, 128)
})

for (const name of ['aion', 'omer'] as const) {
  const sheet = atlas.sheets[name]
  const image = decodePng(`${name}.png`)

  test(`${name}: sheet is frames x 128 wide and 128 tall`, () => {
    assert.equal(image.width, sheet.frames * atlas.cell)
    assert.equal(image.height, atlas.cell)
    assert.equal(sheet.frameNames.length, sheet.frames)
  })

  test(`${name}: logical pixels sit on the scene's density-${sceneDensity} grid`, () => {
    assert.equal(sheet.block * sheet.scale, sceneDensity)
    assert.equal(atlas.cell % sheet.block, 0)
    assert.equal(sheet.foot % sheet.block, 0)
    assert.equal(sheet.pivotX % sheet.block, 0)
    // Every block x block square is a single colour.
    const { width, rgba } = image
    for (let y = 0; y < image.height; y += sheet.block) {
      for (let x = 0; x < width; x += sheet.block) {
        const first = (y * width + x) * 4
        for (let dy = 0; dy < sheet.block; dy++) {
          for (let dx = 0; dx < sheet.block; dx++) {
            const at = ((y + dy) * width + x + dx) * 4
            for (let c = 0; c < 4; c++) assert.equal(rgba[at + c], rgba[first + c], `${name} block at ${x},${y}`)
          }
        }
      }
    }
  })

  test(`${name}: alpha is only 0 or 255 and the palette is within ${paletteLimit[name]} colours`, () => {
    const colours = new Set<number>()
    for (let i = 0; i < image.rgba.length; i += 4) {
      const alpha = image.rgba[i + 3]
      assert.ok(alpha === 0 || alpha === 255, `${name}: soft alpha ${alpha} at pixel ${i / 4}`)
      if (alpha) colours.add((image.rgba[i] << 16) | (image.rgba[i + 1] << 8) | image.rgba[i + 2])
    }
    assert.ok(colours.size <= paletteLimit[name], `${name}: ${colours.size} colours`)
    assert.ok(colours.size <= sheet.colors, `${name}: atlas says ${sheet.colors} colours, sheet has ${colours.size}`)
  })

  test(`${name}: foot baseline is identical in every frame and standing frames sit on the pivot`, () => {
    for (let frame = 0; frame < sheet.frames; frame++) {
      assert.equal(cellStats(image, frame).foot, sheet.foot, `${name} frame ${frame} foot drift`)
    }
    const { idle, talk, work } = sheet.animations
    const standing = new Set([...idle.frames, ...talk.frames, ...(work?.frames ?? [])])
    for (const frame of standing) {
      const { centre } = cellStats(image, frame)
      assert.ok(Math.abs(centre - sheet.pivotX) <= sheet.block, `${name} frame ${frame} centre ${centre}`)
    }
  })

  test(`${name}: every animation frame exists and offsets stay on the grid`, () => {
    assert.ok(sheet.animations.idle && sheet.animations.walk && sheet.animations.talk)
    for (const [label, animation] of Object.entries(sheet.animations)) {
      if (!animation) continue
      assert.ok(animation.frames.length > 0 && animation.fps > 0 && animation.fps <= 24, `${name}.${label}`)
      for (const frame of animation.frames) assert.ok(Number.isInteger(frame) && frame >= 0 && frame < sheet.frames, `${name}.${label} frame ${frame}`)
      if (animation.offsets) {
        assert.equal(animation.offsets.length, animation.frames.length, `${name}.${label} offsets`)
        for (const [x, y] of animation.offsets) assert.ok(Number.isInteger(x / sheet.block) && Number.isInteger(y / sheet.block), `${name}.${label} offset ${x},${y}`)
      }
    }
  })
}

test('omer has a real loop of at least 6 frames', () => {
  const { walk, idle } = atlas.sheets.omer.animations
  assert.ok(new Set(walk.frames).size >= 4 && walk.frames.length >= 6)
  assert.ok(idle.frames.length >= 6 && new Set(idle.frames).size >= 3)
})
