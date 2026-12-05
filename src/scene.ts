import type { Page, Theme } from './content'
import { atlas, type GuideName, type SpriteAnimation, type SpriteSheet } from './atlas'

export const sceneNames: Record<Theme, string> = {
  river: 'Dere kıyısı', shelter: 'İlk kamp', fire: 'Isınma alanı', supplies: 'Saha deposu',
  field: 'Deneme tarlası', workshop: 'Atölye', watermill: 'Su değirmeni', power: 'Enerji istasyonu',
  optics: 'Optik masası', digital: 'Devre atölyesi', chip: 'Üretim laboratuvarı',
}

export type Outcome = 'idle' | 'success' | 'retry'
type Point = [number, number]

/** Which atlas cell the guide shows, plus an optional lift in sheet pixels. */
interface Pose { frame: number; offset: [number, number] }

interface SceneState {
  pose: Pose
  /** 0..1 progress of the river walk towards the work spot. */
  stride: number
  /** Ambient animation tick at about 12 fps; undefined for a still image. */
  tick?: number
}

const density = 2
export const sceneWidth = 720
export const sceneHeight = 440
export const modelWidth = sceneWidth
export const modelHeight = 220
const tile = atlas.cell
const pixel = (value: number) => Math.round(value * density)
// Snap a canvas coordinate to the scene's logical pixel grid (density x density blocks).
const onGrid = (value: number) => Math.round(value / density) * density
const walkDuration = 380
const backgrounds = new Map<string, HTMLCanvasElement>()
const props = new Map<string, HTMLCanvasElement>()
const showGrid = import.meta.env.DEV && new URLSearchParams(location.search).has('izgara')

export function rectangle(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, width: number, height: number) {
  const left = pixel(x)
  const top = pixel(y)
  ctx.fillStyle = color
  ctx.fillRect(left, top, pixel(x + width) - left, pixel(y + height) - top)
}

export function polygon(ctx: CanvasRenderingContext2D, color: string, points: Point[]) {
  // Rasterize polygons into complete screen pixels, including diagonal edges.
  const minY = pixel(Math.min(...points.map(([, y]) => y)))
  const maxY = pixel(Math.max(...points.map(([, y]) => y)))
  ctx.fillStyle = color
  for (let y = minY; y < maxY; y++) {
    const scan = (y + 0.5) / density
    const edges: number[] = []
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i]
      const [x2, y2] = points[(i + 1) % points.length]
      if ((scan < y1) !== (scan < y2)) edges.push(pixel(x1 + (scan - y1) * (x2 - x1) / (y2 - y1)))
    }
    edges.sort((a, b) => a - b)
    for (let i = 0; i + 1 < edges.length; i += 2) ctx.fillRect(edges[i], y, edges[i + 1] - edges[i], 1)
  }
}

const sheetFor = (page: Page): SpriteSheet => atlas.sheets[page.guide ?? 'aion']

function animationPose(animation: SpriteAnimation, step: number): Pose {
  const index = animation.loop === false ? Math.min(step, animation.frames.length - 1) : step % animation.frames.length
  const offset = animation.offsets?.[index]
  return { frame: animation.frames[index], offset: offset ? [offset[0], offset[1]] : [0, 0] }
}

const successFrame = (sheet: SpriteSheet) => {
  const celebrate = sheet.animations.celebrate
  return celebrate ? celebrate.frames[celebrate.frames.length - 1] : sheet.animations.talk.frames[1] ?? 0
}

function stillState(page: Page, outcome: Outcome, elapsed: number): SceneState {
  const sheet = sheetFor(page)
  const { idle, talk, walk } = sheet.animations
  const walking = page.theme === 'river' && elapsed > 0 && elapsed < walkDuration
  const pose: Pose = walking ? animationPose(walk, Math.floor(elapsed * walk.frames.length / walkDuration))
    : outcome === 'success' ? { frame: elapsed > walkDuration || elapsed === 0 ? successFrame(sheet) : talk.frames[1] ?? 0, offset: [0, 0] }
    : outcome === 'retry' ? { frame: talk.frames[1] ?? 0, offset: [0, 0] }
    : { frame: idle.frames[0], offset: [0, 0] }
  const stride = page.theme === 'river' && outcome === 'success' ? Math.min(1, elapsed / walkDuration) : 0
  return { pose, stride }
}

export function drawScene(canvas: HTMLCanvasElement, page: Page, guide: HTMLImageElement, outcome: Outcome, elapsed = 0) {
  paintScene(canvas, page, guide, outcome, stillState(page, outcome, elapsed))
}

function paintScene(canvas: HTMLCanvasElement, page: Page, guide: HTMLImageElement, outcome: Outcome, state: SceneState) {
  const screen = canvas.getContext('2d')
  if (!screen) return
  const { theme } = page
  const wet = page.id === 'ilk-gece'
  let ctx = screen
  const w = sceneWidth / density
  const h = sceneHeight / density
  ctx.imageSmoothingEnabled = false
  const rect = (color: string, x: number, y: number, width: number, height: number) => rectangle(ctx, color, x, y, width, height)
  const shape = (color: string, points: Point[]) => polygon(ctx, color, points)
  const disc = (color: string, x: number, y: number, rx: number, ry = rx) => {
    shape(color, Array.from({ length: 24 }, (_, index) => {
      const angle = index * Math.PI / 12
      return [x + Math.cos(angle) * rx, y + Math.sin(angle) * ry]
    }))
  }
  let seed = 279313
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
  const tree = (x: number, y: number, size: number, tint: string, light: string) => {
    rect('#493e2a', x - 2, y - size + 9, 4, size - 9)
    rect('#806d49', x - 1.5, y - size * .27, 1, size * .26)
    for (let i = 0; i < 3; i++) {
      const top = y - size + i * size * .18
      const half = size * (.15 + i * .055)
      const base = top + size * .47
      shape(tint, [[x, top], [x + half * .55, base - size * .13], [x + half * .49, base - size * .11],
        [x + half, base], [x + half * .27, base - size * .055], [x, base + size * .025],
        [x - half * .29, base - size * .04], [x - half, base], [x - half * .52, base - size * .105], [x - half * .61, base - size * .1]])
      shape(light, [[x, top + size * .035], [x - half * .13, base - size * .045], [x - half * .73, base - size * .035],
        [x - half * .36, base - size * .155], [x - half * .46, base - size * .13]])
      if (size >= 76) {
        for (let j = 0; j < 3; j++) {
          const y = base - 5.5 - j * 5
          rect(light, x + half * (.47 - j * .11), y, 3 + i, .5)
          rect(tint, x - half * (.42 - j * .065), y - 2.5, 2 + i, .5)
        }
      }
    }
  }
  const stack = (x: number, y: number, width: number, depth: number, height: number, side: string, face: string, top: string) => {
    for (let layer = 0; layer <= height; layer++) {
      const base = y - layer
      const color = layer === height ? top : layer % 4 === 0 ? face : side
      shape(color, [[x, base], [x + Math.floor(depth / 2), base - depth], [x + width + Math.floor(depth / 2), base - depth], [x + width, base]])
      if (layer < height) rect(face, x + 2, base, width - 4, 1)
    }
    rect(face, x + .5, y - height, width - 1, .5)
  }
  const indoors = ['workshop', 'power', 'optics', 'digital', 'chip'].includes(theme)
  const evening = theme === 'fire' || wet
  const cacheKey = theme + (wet ? '/wet' : '')
  let background = backgrounds.get(cacheKey)
  if (!background) {
    background = document.createElement('canvas')
    background.width = sceneWidth
    background.height = sceneHeight
    backgrounds.set(cacheKey, background)
    ctx = background.getContext('2d')!
    if (indoors) {
      rect('#24332c', 0, 0, w, h)
      for (let y = 6; y < 123; y += 12) {
        rect(y % 24 === 6 ? '#2d3d34' : '#293a31', 0, y, w, 11)
        for (let x = (y % 24) * 3; x < w; x += 76) rect('#1e2e29', x, y, 1, 11)
        for (let i = 0; i < 18; i++) {
          const x = random() * w
          const grain = y + 2 + random() * 7
          rect(i % 3 ? '#334438' : '#23342b', x, grain, 2 + random() * 12, .5)
        }
      }
      rect('#31483b', 30, 25, 129, 79)
      rect('#182923', 27, 23, 133, 81)
      rect('#596d54', 28, 24, 131, 1)
      rect('#91a987', 32, 28, 123, 71)
      shape('#566e5c', [[32, 99], [32, 74], [66, 61], [99, 78], [121, 54], [155, 65], [155, 99]])
      shape('#718d71', [[32, 95], [54, 83], [64, 84], [82, 77], [103, 92], [121, 79], [144, 86], [155, 80], [155, 99], [32, 99]])
      shape('#b2c6a0', [[49, 58], [65, 28], [71, 28], [55, 58]])
      shape('#b2c6a0', [[105, 58], [121, 28], [125, 28], [110, 58]])
      rect('#32483c', 91, 28, 4, 71)
      rect('#32483c', 32, 61, 123, 4)
      rect('#ab8960', 26, 100, 135, 5)
      rect('#ccaa72', 27, 100, 133, .5)
      rect('#504a36', 0, 125, w, 95)
      for (let y = 127, row = 0; y < h; y += 9, row++) {
        rect('#403d30', 0, y, w, .5)
        rect('#655a42', 0, y + .5, w, .5)
        for (let x = row * 37 % 89; x < w; x += 89) rect('#433f31', x, y + 1, .5, 8)
        for (let i = 0; i < 16; i++) {
          const x = random() * w
          rect(i % 2 ? '#5a513a' : '#494332', x, y + 2 + random() * 5, 2 + random() * 12, .5)
        }
      }
    } else {
      const sky = evening ? ['#293b49', '#334752', '#445853', '#676451'] : ['#9fbca7', '#adc4a9', '#c5cda7', '#d9d1a4']
      for (const [index, color] of sky.entries()) {
        rect(color, 0, index * 29, w, 29)
        if (index) {
          for (let x = (index % 2) * 2; x < w; x += 4) {
            rect(sky[index - 1], x, index * 29, 2, .5)
            rect(color, x + 2, index * 29 - .5, 2, .5)
          }
        }
      }
      if (!wet) {
        const sun = evening ? '#c8a67e' : '#f5e3b5'
        shape(sun, [[284, 25], [290, 21], [301, 21], [307, 25], [309, 31], [305, 36],
          [300, 38], [290, 38], [284, 35], [281, 30]])
        rect(evening ? '#b78e69' : '#e6c995', 285, 34.5, 22, .5)
      }
      for (let i = 0; i < 13; i++) {
        const x = random() * w - 12
        const y = 10 + random() * 51
        const width = 15 + random() * 34
        const shadow = evening ? '#526262' : '#c0c9aa'
        const light = evening ? '#65726b' : '#dbd9b3'
        rect(shadow, x, y + 2.5, width, 1.5)
        rect(light, x + 5, y + 1, width - 7, 1)
        rect(light, x + 10, y, width * .44, 1)
        rect(shadow, x + width + 2, y + 3, 5, .5)
      }
      const ridge = evening ? '#627369' : '#869b83'
      shape(ridge, [[0, 81], [16, 71], [24, 68], [38, 54], [68, 64], [79, 56], [88, 50], [94, 43], [105, 39], [118, 28],
        [131, 40], [134, 40], [142, 48], [166, 63], [195, 48], [206, 55], [241, 71], [265, 58], [280, 55], [297, 44], [360, 66], [360, 134], [0, 134]])
      shape(evening ? '#758075' : '#9faf92', [[68, 64], [88, 50], [94, 43], [105, 39], [118, 28], [109, 48], [101, 51], [98, 58], [80, 66], [84, 72], [65, 82]])
      shape(evening ? '#53695e' : '#758e79', [[118, 29], [131, 40], [134, 40], [143, 49], [166, 63], [140, 57], [145, 69], [128, 59], [124, 51]])
      shape(evening ? '#758075' : '#9faf92', [[241, 71], [265, 58], [280, 55], [297, 44], [284, 61], [273, 64], [267, 74], [252, 75], [256, 83]])
      shape(evening ? '#465b51' : '#637d69', [[0, 97], [43, 84], [76, 88], [101, 75], [110, 74], [133, 60], [141, 66], [152, 68],
        [175, 78], [217, 71], [275, 96], [299, 80], [313, 76], [321, 69], [360, 78], [360, 131], [0, 131]])
      for (let x = 0; x <= w + 9; x += 8) tree(x + random() * 6, 120 + random() * 13, 20 + random() * 32, '#3e6555', '#507462')
      rect(evening ? '#354e3f' : '#4d7354', 0, 116, w, 104)
      shape(evening ? '#4e5540' : '#738155', [[0, 163], [52, 149], [119, 155], [180, 135], [227, 152], [291, 140], [360, 161], [360, 220], [0, 220]])
      shape(evening ? '#665942' : '#a19968', [[0, 203], [74, 189], [149, 176], [207, 175], [269, 165], [291, 169], [218, 198], [186, 220], [0, 220]])
      if (['river', 'watermill'].includes(theme)) {
        const bank: Point[] = [[0, 121], [49, 120], [87, 128], [102, 138], [85, 147], [91, 153], [143, 161], [152, 173], [122, 182], [73, 189], [47, 208], [63, 220], [0, 220]]
        shape('#92875e', bank)
        shape('#3c696b', bank.map(([x, y]) => [Math.max(0, x - 5), y - 2]))
        shape('#55908b', [[0, 136], [58, 133], [76, 137], [60, 147], [78, 157], [121, 165], [131, 171], [95, 179], [41, 187], [19, 204], [27, 220], [0, 220]])
        for (let i = 0; i < 64; i++) {
          const y = 131 + random() * 88
          const maxX = y > 199 ? 27 : y < 149 ? 58 : (y < 176 ? 85 : 50)
          const x = random() * maxX
          const length = 3 + random() * 16
          rect(i % 4 === 0 ? '#a1b8a0' : '#70a29a', x, y, length, .5)
          if (i % 6 === 0) rect('#40807e', x + 1, y + 1, length * .65, .5)
        }
        if (theme === 'watermill') {
          shape('#7a7754', [[88, 151], [155, 155], [207, 150], [230, 156], [232, 171], [202, 175], [152, 176], [99, 165]])
          shape('#476f6a', [[95, 154], [155, 158], [205, 154], [227, 158], [230, 168], [201, 172], [153, 171], [103, 164]])
          shape('#6b9b8e', [[108, 158], [155, 163], [204, 158], [225, 161], [225, 167], [199, 169], [153, 168]])
          for (let i = 0; i < 8; i++) rect('#a1b8a0', 146 + i * 9, 165 + (i % 3) * .5, 4 + i % 4, .5)
        }
      }
      if (theme === 'field') {
        for (let row = 0; row < 5; row++) {
          shape('#61543b', [[159 + row * 8, 141 + row * 10], [288 + row * 4, 135 + row * 10], [301 + row * 4, 142 + row * 10], [169 + row * 8, 146 + row * 10]])
          for (let col = 0; col < 10; col++) {
            const x = 169 + row * 8 + col * 12
            const y = 142 + row * 10 - col * .3
            rect('#473e2e', x - 2, y, 5.5, 1)
            rect('#798c55', x + .5, y - 5, 1, 6)
            shape('#b9b879', [[x + 1, y - 2], [x - 3, y - 6], [x - .5, y - 5], [x + 1, y - 3.5]])
            shape('#96a461', [[x + 1, y - 3], [x + 4.5, y - 6], [x + 3, y - 3.5], [x + 1, y - 1.5]])
          }
        }
      }
      for (let i = 0; i < 205; i++) {
        const x = random() * w
        const y = 121 + random() * 98
        if ((['river','watermill'].includes(theme) && x < 153) || (theme === 'watermill' && x < 231 && y > 151 && y < 176)) continue
        const width = 1 + random() * (y > 154 ? 5 : 3)
        const path = y > 178 && x > 8 && x < 193
        const tone = path ? (i % 3 ? '#8b8259' : '#b0a477') : (i % 3 ? '#596f4a' : '#93a16b')
        rect(tone, x, y, width, .5)
        if (i % 7 === 0 && y > 155 && !path) {
          rect(tone, x + width / 2, y - 1.5, .5, 1.5)
          rect('#a5ad79', x + width / 2 + 1, y - 1, .5, 1)
        }
      }
      if (theme === 'river' || theme === 'watermill') tree(21, 118, 67, '#345a49', '#4b7158')
      else tree(21, 164, 82, '#254838', '#395b43')
      tree(323, 153, 86, '#284c3b', '#3e654b')
      tree(351, 185, 112, '#233f35', '#355440')
    }

    if (wet) {
      for (let i = 0; i < 52; i++) {
        const x = random() * w
        const y = 15 + random() * 197
        rect('#82938a', x, y, .5, 1.5)
        rect('#647e77', x + .5, y - 1, .5, 1)
      }
    }
  }
  ctx = screen
  ctx.drawImage(background, 0, 0)

  const actors: { y: number; paint: () => void }[] = []
  const atDepth = (y: number, paint: () => void) => actors.push({ y, paint })
  const prop = (y: number, x: number, top: number, width: number, height: number, paint: () => void) => {
    const key = `${cacheKey}/${x}/${y}`
    let image = props.get(key)
    if (!image) {
      image = document.createElement('canvas')
      image.width = Math.max(tile, pixel(width))
      image.height = Math.max(tile, pixel(height))
      ctx = image.getContext('2d')!
      ctx.translate(-pixel(x), -pixel(top))
      paint()
      ctx = screen
      props.set(key, image)
    }
    const layer = image
    atDepth(y, () => ctx.drawImage(layer, pixel(x), pixel(top)))
  }
  const actor = (x: number, ground: number) => atDepth(ground, () => {
    const { foot, pivotX, scale, shadowOffset, shadowWidth } = sheetFor(page)
    const { frame, offset } = state.pose
    // A guide in the air keeps a smaller shadow on the ground.
    const lift = Math.max(0, -offset[1] * scale / density)
    const spread = Math.max(.6, 1 - lift / 14)
    const shadow = x + shadowOffset
    disc('#23352e62', shadow, ground + .5, shadowWidth * spread, 3.5)
    disc('#28352b48', shadow, ground, shadowWidth * .62 * spread, 1.5)
    if (!guide.complete || !guide.naturalWidth) return
    // block x scale equals density (checked in tests/art.test.ts), so with the
    // anchor snapped to the grid every sprite pixel lands on a background pixel.
    const size = tile * scale
    const left = onGrid(pixel(x)) - pivotX * scale + offset[0] * scale
    const top = onGrid(pixel(ground)) - foot * scale + offset[1] * scale
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(guide, frame * tile, 0, tile, tile, left, top, size, size)
  })

  if (outcome !== 'idle') {
    const x = indoors ? 169 : theme === 'field' ? 132 : 207
    const y = indoors ? 134 : 143
    rect(outcome === 'success' ? '#d9c788' : '#ce9d7b', x, y, 4, 4)
    rect(outcome === 'success' ? '#ecdfb3' : '#e0b38b', x + 5, y - 6, 3, 3)
  }
  if (indoors) {
    actor(145, 186)
    prop(176, 172, 83, 179, 126, () => {
      shape('#302e236b', [[183, 194], [325, 190], [350, 197], [344, 207], [185, 206]])
      for (const x of [188, 316]) {
        rect('#4b3829', x, 167, 9, 38)
        rect('#9b754e', x + 1, 172, 1.5, 32)
        rect('#302a24', x + 8, 174, 1, 31)
        rect('#bd9162', x + 1.5, 184, .5, 9)
      }
      stack(179, 176, 151, 31, 26, '#664632', '#956747', '#ad8556')
      rect('#523d2f', 183, 168, 141, 1)
      rect('#c89c60', 182, 150, 145, 1.5)
      for (let i = 0; i < 33; i++) {
        const x = 184 + random() * 140
        const y = 152 + random() * 19
        rect(i % 3 ? '#a2724b' : '#6f503a', x, y, Math.min(1 + random() * 15, 328 - x), .5)
      }
      stack(205, 141, 97, 17, 4, '#3d593f', '#64815b', '#8ea477')
      for (let x = 211; x < 306; x += 4) rect('#adc28b', x, 136, 1, .5)
      if (theme === 'workshop') {
        stack(232, 139, 45, 12, 12, '#675c48', '#9d9067', '#d0b177')
        rect('#403827', 207, 124, 84, 5)
        rect('#c3a77e', 212, 125, 77, 1)
        rect('#483d2f', 250, 108, 13, 20)
        rect('#768575', 251.5, 109.5, 3, 15)
        rect('#ceac75', 207, 127, 12, 1)
        for (let x = 212; x < 288; x += 5) rect('#a49473', x, 125, .5, 2.5)
        stack(283, 140, 14, 8, 5, '#4b524b', '#83918a', '#b3b8a2')
      } else if (theme === 'optics') {
        stack(210, 136, 89, 12, 3, '#344842', '#6a8270', '#9ba890')
        rect('#504a3b', 220, 111, 1.5, 24)
        disc('#3f5b53', 220, 111, 7.5, 13)
        disc('#75a39b', 220, 111, 6, 11.5)
        disc('#aec9b4', 218.5, 109.5, 3.5, 8.5)
        rect('#e0ede0', 217.5, 104, 1.5, 5)
        shape('#746d53', [[288, 96], [297, 92], [297, 127], [288, 131]])
        shape('#e3d7a8', [[288.5, 96.5], [295.5, 94], [295.5, 126.5], [288.5, 129.5]])
        stack(285, 137, 13, 6, 2, '#5b5140', '#7c725a', '#a79972')
      } else if (theme === 'power') {
        stack(226, 139, 50, 19, 12, '#243f3d', '#4e7367', '#8dbba1')
        rect('#24342d', 232, 114, 29, 22)
        rect('#b2b793', 233.5, 115.5, 26, 19)
        shape('#785c41', [[239, 132], [245, 119], [248, 121], [245, 132]])
        rect('#536959', 236, 130.5, 19, 1.5)
        for (const x of [280, 294]) {
          rect('#293933', x, 119, 7, 15)
          rect('#b99b61', x + 1.5, 117, 4, 3)
          rect('#779683', x + 2, 121, 2, 9)
        }
        shape('#c38353', [[258, 136], [278, 136], [282, 132], [284, 133], [279, 137], [258, 137]])
      } else if (theme === 'digital') {
        stack(224, 139, 72, 20, 4, '#2c463c', '#547e56', '#719266')
        for (let i = 0; i < 7; i++) {
          const x = 230 + i * 9
          rect('#b7bc78', x, 128, 5, .5)
          rect('#b7bc78', x + 2.5, 128, .5, 7)
          rect('#cf9f62', x + 1, 134, 3, 1.5)
        }
        stack(246, 133, 21, 11, 5, '#202e2b', '#49524a', '#678778')
        rect('#abb38b', 253, 118.5, 5.5, 1)
        rect('#623f35', 277, 125, 7, 7.5)
        rect('#8a6551', 278, 124, 5, 4)
      } else {
        stack(231, 137, 53, 17, 5, '#3d4842', '#68776c', '#99a58c')
        disc('#3c514e', 261, 123.5, 23, 10)
        disc('#8f9fa5', 261, 122.5, 21.5, 9)
        disc('#bdc5ab', 257, 120, 13, 4.5)
        for (let x = 248; x < 279; x += 5) rect('#657f83', x, 120, 1, 5.5)
        rect('#4d645e', 245, 120, 30, .5)
        rect('#a7a8a2', 248, 123, 29, .5)
        rect('#546a72', 251, 126, 24, .5)
        stack(291, 138, 9, 8, 12, '#425750', '#839488', '#9fb59b')
      }
    })
    if (theme === 'optics') atDepth(176, () => {
      const length = outcome === 'success' ? 64 : 41
      shape('#efd38e', [[225, 109], [225 + length, 112], [225 + length, 112.5], [225, 109.5]])
      shape('#efd38e', [[225, 114], [225 + length, 112.5], [225 + length, 113], [225, 114.5]])
      if (outcome === 'success') rect('#fff3ca', 289.5, 111.5, 2, 2)
    })
    if (theme === 'digital' && outcome === 'success') atDepth(176, () => disc('#dcea99', 280.5, 124, 2.5))
  } else {
    const stride = state.stride
    const guideX = theme === 'field' ? 107 : theme === 'watermill' ? 148 : 185
    actor(guideX + 43 * stride, 186 + 22 * stride)
    if (theme === 'shelter' || theme === 'fire') prop(173, 225, 105, 110, 82, () => {
      const canvasFace = evening ? '#998154' : '#c7b87d'
      const canvasSide = evening ? '#766749' : '#a09c6e'
      shape('#26382e52', [[230, 162], [289, 159], [332, 175], [296, 183], [244, 176]])
      shape('#314735', [[232, 161], [267, 114], [301, 127], [323, 165], [285, 173]])
      shape(canvasFace, [[237, 159], [267, 116], [292, 163]])
      shape(canvasSide, [[267, 116], [298, 126], [320, 163], [292, 163]])
      shape(evening ? '#817451' : '#bbb17a', [[269, 119], [276, 125], [301, 135], [317, 160], [294, 159]])
      shape('#413d2d', [[252, 161], [267, 135], [280, 162]])
      shape('#66533b', [[253, 160], [266, 138], [263, 158], [277, 161]])
      shape(evening ? '#b6a374' : '#ded2a0', [[237, 158], [267, 116], [268, 118], [239, 159]])
      shape(evening ? '#5f5740' : '#777750', [[292, 163], [298, 126], [300, 129], [294, 163]])
      shape('#d0c58e', [[297, 135], [332, 173], [330.5, 173], [296.5, 136]])
      shape('#b5a46e', [[244, 151], [255, 134], [256.5, 132.5], [246.5, 151]])
      shape('#d9c68a', [[272, 126], [275, 130], [287, 152], [286, 152]])
      rect('#6a583d', 330, 170, 2, 5)
      rect('#59462c', 266, 115, 2, 45)
      rect('#a68b59', 266, 115.5, .5, 43)
      for (let i = 0; i < 30; i++) {
        const t = random()
        const y = 128 + t * 30
        const x = 268 + (t * 19 + 1) * (random() * 2 - 1)
        if (x > 265 && y > 136 && x < 270 + (y - 136) * .45) continue
        rect(i % 3 ? '#af9d68' : '#d2c089', x, y, 1 + random() * 2, .5)
      }
    })
    if (theme === 'fire') prop(194, 83, 160, 64, 38, () => {
      disc('#b5874f42', 110, 190, 24, 8)
      disc('#b5874f68', 110, 190, 19, 5.5)
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4 + .16
        const x = 110 + Math.cos(angle) * 13
        const y = 190 + Math.sin(angle) * 4
        disc(i < 4 ? '#7e795b' : '#8d855e', x, y, 3.5, 2.1)
        rect('#a99b6f', x - 2, y - 1, 3, .5)
      }
      stack(100, 191, 18, 8, 3, '#695c42', '#ad8760', '#413d34')
      shape('#b55137', [[101, 186], [103, 178], [106, 181], [110, 169], [114, 180], [119, 176], [121, 182], [118, 188], [108, 190]])
      shape('#e68746', [[104, 186], [107, 182], [110, 172], [112, 182], [117, 179], [116, 186], [109, 188]])
      shape('#f4c974', [[108, 186], [111, 179.5], [112, 183], [115, 182.5], [113, 187]])
      rect('#e9bd72', 117, 169, .5, 1)
      rect('#c49c68', 103, 166, .5, 1)
    })
    if (theme === 'watermill') prop(173, 202, 95, 123, 86, () => {
      stack(230, 155, 66, 24, 32, '#6a513e', '#98714b', '#ceac75')
      shape('#463928', [[223, 123], [256, 99], [288, 104], [313, 123]])
      shape('#816144', [[227, 121], [257, 101], [288, 106], [308, 121]])
      shape('#aa8258', [[229, 120], [257, 101], [263, 103], [237, 120]])
      rect('#614935', 272, 132, 13, 23)
      rect('#ba8b53', 273, 132, 1, 22)
      for (let y = 125; y < 153; y += 4) rect('#ae8155', 248, y, 15, .5)
      disc('#483a2c', 225, 149, 19, 19)
      disc('#9b754c', 225, 149, 17.5, 17.5)
      disc('#63503b', 225, 149, 14, 14)
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4
        const vx = Math.cos(angle)
        const vy = Math.sin(angle)
        shape('#b39761', [[224, 148], [225 + vx * 18, 149 + vy * 18], [227 + vx * 18, 151 + vy * 18], [226, 151]])
        rect('#cdb07b', 222.5 + vx * 18, 146.5 + vy * 18, 4.5, 4.5)
      }
      disc('#5f4937', 225, 149, 4.5)
      disc('#b18c59', 225, 149, 2.5)
    })
    if (theme === 'supplies') prop(173, 230, 110, 88, 78, () => {
      disc('#253b2c4d', 275, 173, 42, 7)
      stack(246, 165, 60, 16, 3, '#574a35', '#907451', '#ab8d5d')
      stack(242, 173, 66, 16, 4, '#574a35', '#866845', '#ab8d5d')
      for (const x of [246, 301]) {
        rect('#5a4835', x, 130, 3, 45)
        rect('#ba9863', x, 130, 1, 41)
      }
      shape('#a39261', [[251, 158], [253, 145], [257, 141], [267, 141], [272, 148], [273, 157], [267, 161], [255, 161]])
      shape('#c4ad75', [[253, 156], [255, 145], [261, 143], [264, 147], [263, 155], [258, 160]])
      rect('#714f3a', 256, 143, 11, .5)
      stack(277, 160, 17, 7, 14, '#75553b', '#ac8553', '#bb9d6b')
      rect('#ddd0a3', 283, 150, 6, 4)
      rect('#a88458', 284, 151, 4, .5)
    })
    prop(199, 219, 174, 63, 46, () => {
      disc('#2d3a2e4c', 239, 199.5, 19, 4)
      stack(224, 199, 24, 12, 13, '#634a35', '#9d754c', '#bb9560')
      rect('#745438', 225, 188, 22, 1)
      rect('#b88e5b', 225, 190, 22, .5)
      rect('#745438', 225, 195, 22, .5)
      rect('#d3ad75', 234.5, 189, 4, 3.5)
      rect('#725139', 236, 190.5, 1, 1)
      for (const x of [226, 245]) rect('#b88e5b', x, 188, .5, 10)
      rect('#d3ad75', 231, 182.5, 17, .5)
    })
    prop(200, 249, 180, 30, 35, () => {
      disc('#2d3a2e3e', 258, 200, 8, 2)
      shape('#4c7470', [[250, 188], [265, 188], [263, 199], [253, 200]])
      shape('#699590', [[251, 189], [261, 189], [261, 199], [254, 199]])
      disc('#acc5b2', 257.5, 188, 7.5, 2.5)
      disc('#416b68', 257.5, 188, 5.5, 1.5)
      rect('#bad0ba', 254, 187.5, 3, .5)
      shape('#b1ab81', [[250.5, 189], [251.5, 185], [254, 182.5], [259.5, 182.5], [263.5, 187.5], [262.5, 188], [259, 183.5], [254.5, 183.5], [252, 186], [251.5, 189]])
    })
    if (theme === 'river') prop(141, 106, 95, 46, 56, () => {
      stack(111, 141, 17, 7, 5, '#6a6650', '#9a9575', '#b1a78a')
      rect('#5b4933', 138, 101, 3, 31)
      rect('#998059', 138.5, 101, .5, 29)
      shape('#9f8961', [[131, 110], [145, 110], [150, 113], [145, 116], [131, 116]])
      rect('#c1ae73', 132, 110, 13, .5)
      rect('#d1be84', 135, 112.5, 6, .5)
    })
  }
  // Ambient details: one small, theme-specific loop drawn in whole logical
  // pixels (density x density blocks) so it shares the background's grid.
  const ambient = (tick: number) => {
    const cell = (color: string, x: number, y: number, width = 1, height = 1) => rect(color, Math.round(x), Math.round(y), width, height)
    let glintSeed = 9157
    const glintRandom = () => {
      glintSeed = (Math.imul(glintSeed, 1103515245) + 12345) | 0
      return (glintSeed >>> 0) / 4294967296
    }
    if (wet) {
      // Rain: short streaks falling 3 logical pixels per tick.
      for (let i = 0; i < 26; i++) {
        const x = glintRandom() * w
        const y = 12 + (glintRandom() * 200 + tick * 3) % 200
        cell('#9aaba1', x, y, 1, 2)
      }
    }
    if (theme === 'river' || theme === 'watermill') {
      // Water shimmer: glints that slide downstream and fade in and out.
      const spots: [number, number, number][] = []
      while (spots.length < 14) {
        const y = 138 + glintRandom() * 60
        const maxX = y > 199 ? 27 : y < 149 ? 58 : (y < 176 ? 85 : 50)
        const length = 2 + Math.floor(glintRandom() * 4)
        const x = glintRandom() * (maxX - length - 4)
        spots.push([x, y, length])
      }
      if (theme === 'watermill') for (let i = 0; i < 5; i++) spots.push([150 + i * 13, 162 + (i % 2) * 2, 3])
      spots.forEach(([x, y, length], i) => {
        const phase = (tick + i * 5) % 18
        if (phase < 7) cell(phase === 3 ? '#d6e3cc' : '#a9c2ab', x + Math.floor(phase / 3), y, length, 1)
      })
    } else if (theme === 'fire') {
      atDepth(194.5, () => {
        const sway = [0, 1, 0, -1, 0, 1, -1, 0][tick % 8]
        const height = [1, 2, 1, 3, 2, 1, 2, 1][tick % 8]
        cell('#e68746', 110 + sway, 170 - height, 1, height)
        cell('#f4c974', 110 + sway, 179 - (tick % 3), 1, 2)
        for (let i = 0; i < 2; i++) {
          const rise = (tick + i * 9) % 18
          if (rise < 14) cell(rise < 7 ? '#f0c070' : '#c49c68', 107 + i * 5 + (rise >> 2) % 2, 166 - rise, 1, 1)
        }
      })
    } else if (!indoors) {
      // A small cloud drifting one logical pixel every three ticks.
      const x = Math.floor(tick / 3) % (w + 40) - 30
      const light = evening ? '#65726b' : '#e7e4c0'
      const shade = evening ? '#526262' : '#c0c9aa'
      cell(shade, x - 1, 22, 20, 1)
      cell(light, x + 1, 21, 16, 1)
      cell(light, x + 5, 20, 8, 1)
    } else {
      atDepth(177, () => {
        if (theme === 'workshop') {
          const phase = tick % 30
          if (phase < 4) for (let i = 0; i <= phase; i++) cell(i === phase ? '#fff1c4' : '#e7b665', 257 + i, 121 - i * 2, 1, 1)
        } else if (theme === 'power') {
          const on = Math.floor(tick / 4) % 2
          cell(on ? '#f6df8e' : '#b99b61', 282, 117, 3, 2)
          cell(on ? '#b99b61' : '#f6df8e', 296, 117, 3, 2)
        } else if (theme === 'digital') {
          if (Math.floor(tick / 3) % 3 !== 2) cell('#e6f3a8', 254, 118, 4, 1)
          cell(tick % 12 < 6 ? '#dcea99' : '#7f8a63', 237 + (Math.floor(tick / 2) % 6) * 9, 127, 1, 1)
        } else if (theme === 'optics') {
          const length = outcome === 'success' ? 64 : 41
          cell('#fff3ca', 226 + (tick * 3) % (length - 2), 112, 2, 1)
        } else if (theme === 'chip') {
          cell(tick % 16 < 8 ? '#cfe8a8' : '#5d7066', 293, 130, 2, 2)
          if (tick % 24 < 3) cell('#eef2dc', 250 + (tick % 24) * 8, 119, 3, 1)
        }
      })
    }
  }
  if (state.tick !== undefined) ambient(state.tick)
  actors.sort((a, b) => a.y - b.y).forEach(item => item.paint())
  if (showGrid) {
    for (let x = 0; x < w; x += 4) rect('#ffffff26', x, 0, .5, h)
    for (let y = 0; y < h; y += 4) rect('#ffffff26', 0, y, w, .5)
  }
}

export function drawModel(canvas: HTMLCanvasElement, model: 'alignment' | 'focus', values: number[]) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height
  ctx.fillStyle = '#f0eddf'
  ctx.fillRect(0, 0, w, h)
  const line = (color: string, points: Point[], width = 2) => {
    ctx.fillStyle = color
    const size = pixel(width)
    const half = Math.floor(size / 2)
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1].map(pixel)
      const [endX, endY] = points[i].map(pixel)
      const dx = endX - x
      const dy = endY - y
      const steps = Math.max(Math.abs(dx), Math.abs(dy), 1)
      for (let step = 0; step <= steps; step++) {
        ctx.fillRect(x + Math.round(dx * step / steps) - half, y + Math.round(dy * step / steps) - half, size, size)
      }
    }
  }
  const box = (color: string, x: number, y: number, width: number, height: number) => rectangle(ctx, color, x, y, width, height)
  const value = values[0]
  if (model === 'alignment') {
    const y = 83 - (value - 6) * 3
    line('#a59b80', [[17, 47], [340, 47]], 1)
    box('#887959', 76, 47, 14, 39)
    box('#887959', 262, y, 14, 86 - y)
    box('#525843', 47, 86, 261, 8)
    line(value === 18 ? '#4c7852' : '#9e6145', [[74, 47], [276, y]], 5)
    box('#42583f', 112, 26, 7, 42)
  } else {
    const screen = 156 + value * 3.1
    line('#a59b80', [[21, 55], [340, 55]], 1)
    line('#525843', [[63, 55], [63, 30], [58, 37], [63, 30], [68, 37]], 2)
    line('#3f7768', [[156, 13], [156, 97]], 4)
    line('#966a35', [[63, 30], [156, 30], [249, 80], [283, 98]], 1)
    line('#966a35', [[63, 30], [156, 55], [249, 80], [283, 89]], 1)
    line(value === 30 ? '#4c7852' : '#6b4b62', [[screen, 14], [screen, 96]], 4)
    if (value === 30) line('#525843', [[screen - 7, 55], [screen - 7, 80], [screen - 12, 73], [screen - 7, 80], [screen - 2, 73]], 2)
  }
}

export interface SceneAnimation {
  /** Stop the loop and release observers and listeners. */
  stop(): void
  /** Play the guide's reaction: success = (walk then) celebrate, retry = talk. */
  react(kind: 'success' | 'retry'): void
}

export interface AnimateSceneOptions {
  /** Outcome shown when the loop starts (default 'idle'). */
  outcome?: Outcome
  /** Called after every frame is drawn into `canvas`, e.g. to copy an offscreen world canvas to the visible one. */
  onFrame?: (canvas: HTMLCanvasElement) => void
  /** Element whose on-screen state gates the loop. Defaults to `canvas` when it is in the document. */
  visibilityTarget?: Element
  /** Ambient frame rate, default 12. */
  fps?: number
}

/**
 * Ambient scene loop: guide breathing/blinking plus one theme detail, at about
 * 12 fps on a single requestAnimationFrame. Paused while the target is off-screen
 * or the tab is hidden. Under prefers-reduced-motion it draws one still image and
 * react() only redraws the final pose.
 */
export function animateScene(canvas: HTMLCanvasElement, page: Page, sprites: Record<GuideName, HTMLImageElement>,
  options: AnimateSceneOptions = {}): SceneAnimation {
  const guide = sprites[page.guide ?? 'aion']
  const sheet = sheetFor(page)
  const frameMs = 1000 / (options.fps ?? 12)
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let outcome: Outcome = options.outcome ?? 'idle'
  let reaction: { kind: 'success' | 'retry'; start: number; walk: boolean } | undefined
  let walked = outcome === 'success' && page.theme === 'river' ? 1 : 0
  const start = performance.now()
  let raf = 0
  let lastTick = -1
  let onScreen = true
  let stopped = false

  const still = () => {
    paintScene(canvas, page, guide, outcome, { ...stillState(page, outcome, 0), stride: walked })
    options.onFrame?.(canvas)
  }
  const render = (now: number, tick: number) => {
    const { idle, talk, walk, celebrate } = sheet.animations
    const step = (animation: SpriteAnimation, elapsed: number) => Math.floor(elapsed * animation.fps / 1000)
    let pose = animationPose(idle, step(idle, now - start))
    if (reaction) {
      const elapsed = now - reaction.start
      if (reaction.kind === 'retry') {
        const length = talk.frames.length * 3
        if (step(talk, elapsed) < length) pose = animationPose(talk, step(talk, elapsed))
        else reaction = undefined
      } else {
        const walkTime = reaction.walk ? walkDuration : 0
        if (elapsed < walkTime) {
          pose = animationPose(walk, Math.floor(elapsed * walk.frames.length / walkDuration))
          paintScene(canvas, page, guide, outcome, { pose, stride: Math.min(1, elapsed / walkDuration), tick })
          options.onFrame?.(canvas)
          return
        }
        if (reaction.walk) walked = 1
        const dance = celebrate ?? { frames: [successFrame(sheet)], fps: 4, loop: false }
        const danceStep = step(dance, elapsed - walkTime)
        if (danceStep < dance.frames.length + 2) pose = animationPose({ ...dance, loop: false }, danceStep)
        else reaction = undefined
      }
    }
    paintScene(canvas, page, guide, outcome, { pose, stride: walked, tick })
    options.onFrame?.(canvas)
  }
  const loop = (now: number) => {
    raf = 0
    if (stopped) return
    const tick = Math.floor((now - start) / frameMs)
    if (tick !== lastTick) {
      lastTick = tick
      render(now, tick)
    }
    schedule()
  }
  const schedule = () => {
    if (!raf && !stopped && !reduced && onScreen && !document.hidden) raf = requestAnimationFrame(loop)
  }
  const visibility = () => schedule()
  const target = options.visibilityTarget ?? (canvas.isConnected ? canvas : undefined)
  const observer = target && typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entries => {
      onScreen = entries.some(entry => entry.isIntersecting)
      schedule()
    })
    : undefined
  if (reduced) still()
  else {
    render(start, 0)
    observer?.observe(target!)
    document.addEventListener('visibilitychange', visibility)
    schedule()
  }
  return {
    stop() {
      stopped = true
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      observer?.disconnect()
      document.removeEventListener('visibilitychange', visibility)
    },
    react(kind) {
      if (stopped) return
      outcome = kind
      if (reduced) {
        if (kind === 'success' && page.theme === 'river') walked = 1
        still()
        return
      }
      reaction = { kind, start: performance.now(), walk: kind === 'success' && page.theme === 'river' && walked < 1 }
      lastTick = -1
      schedule()
    },
  }
}
