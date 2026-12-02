import type { Page, Theme } from './content'

export const sceneNames: Record<Theme, string> = {
  river: 'Dere kıyısı', shelter: 'İlk kamp', fire: 'Isınma alanı', supplies: 'Saha deposu',
  field: 'Deneme tarlası', workshop: 'Atölye', watermill: 'Su değirmeni', power: 'Enerji istasyonu',
  optics: 'Optik masası', digital: 'Devre atölyesi', chip: 'Üretim laboratuvarı',
}

type Outcome = 'idle' | 'success' | 'retry'
type Point = [number, number]

export const sceneWidth = 360
export const sceneHeight = 220
const guideSprites = {
  aion: { tile: 128, foot: 112, walk: [3, 4, 5, 6, 7, 8], shadowOffset: 11, shadowWidth: 24 },
  omer: { tile: 64, foot: 62, walk: [3, 0], shadowOffset: 0, shadowWidth: 19 },
}
const walkDuration = 380
const backgrounds = new Map<string, HTMLCanvasElement>()
const showGrid = import.meta.env.DEV && new URLSearchParams(location.search).has('izgara')

export function drawScene(canvas: HTMLCanvasElement, page: Page, guide: HTMLImageElement, outcome: Outcome, elapsed = 0) {
  const screen = canvas.getContext('2d')
  if (!screen) return
  const { theme } = page
  const wet = page.id === 'ilk-gece'
  let ctx = screen
  const w = canvas.width
  const h = canvas.height
  ctx.imageSmoothingEnabled = false
  const rect = (color: string, x: number, y: number, width: number, height: number) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
  }
  // Rasterize polygons into complete screen pixels, including diagonal edges.
  const shape = (color: string, points: Point[]) => {
    ctx.fillStyle = color
    const minY = Math.max(0, Math.floor(Math.min(...points.map(point => point[1]))))
    const maxY = Math.min(h, Math.ceil(Math.max(...points.map(point => point[1]))))
    for (let y = minY; y < maxY; y++) {
      const scan = y + 0.5
      const edges: number[] = []
      for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i]
        const [x2, y2] = points[(i + 1) % points.length]
        if ((scan < y1) !== (scan < y2)) edges.push(x1 + (scan - y1) * (x2 - x1) / (y2 - y1))
      }
      edges.sort((a, b) => a - b)
      for (let i = 0; i + 1 < edges.length; i += 2) {
        const left = Math.ceil(edges[i] - 0.5)
        ctx.fillRect(left, y, Math.ceil(edges[i + 1] - 0.5) - left, 1)
      }
    }
  }
  let seed = 279313
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
  const tree = (x: number, y: number, size: number, tint: string, light: string) => {
    rect('#493e2a', x - 2, y - size + 9, 4, size - 8)
    for (let i = 0; i < 3; i++) {
      const top = y - size + i * size * .18
      const half = size * (.15 + i * .055)
      shape(tint, [[x, top], [x + half, top + size * .47], [x - half, top + size * .47]])
      shape(light, [[x, top + 2], [x, top + size * .42], [x - half * .76, top + size * .42]])
    }
  }
  const stack = (x: number, y: number, width: number, depth: number, height: number, side: string, face: string, top: string) => {
    for (let layer = 0; layer <= height; layer++) {
      const base = y - layer
      const color = layer === height ? top : layer % 4 === 0 ? face : side
      shape(color, [[x, base], [x + Math.floor(depth / 2), base - depth], [x + width + Math.floor(depth / 2), base - depth], [x + width, base]])
      if (layer < height) rect(face, x + 2, base, width - 4, 1)
    }
  }
  const indoors = ['workshop', 'power', 'optics', 'digital', 'chip'].includes(theme)
  const evening = theme === 'fire' || wet
  const cacheKey = theme + (wet ? '/wet' : '')
  let background = backgrounds.get(cacheKey)
  if (!background) {
    background = document.createElement('canvas')
    background.width = w
    background.height = h
    backgrounds.set(cacheKey, background)
    ctx = background.getContext('2d')!
    if (indoors) {
      rect('#24332c', 0, 0, w, h)
      for (let y = 6; y < 123; y += 12) {
        rect(y % 24 === 6 ? '#2d3d34' : '#293a31', 0, y, w, 11)
        for (let x = (y % 24) * 3; x < w; x += 76) rect('#1e2e29', x, y, 1, 11)
      }
      rect('#182923', 27, 23, 133, 81)
      rect('#91a987', 32, 28, 123, 71)
      shape('#566e5c', [[32, 99], [32, 74], [66, 61], [99, 78], [121, 54], [155, 65], [155, 99]])
      rect('#32483c', 91, 28, 4, 71)
      rect('#32483c', 32, 61, 123, 4)
      rect('#ab8960', 26, 100, 135, 5)
      rect('#504a36', 0, 125, w, 95)
      for (let y = 127; y < h; y += 9) rect('#655a42', 0, y, w, 1)
      for (let x = 0; x < w; x += 51) rect('#433f31', x, 136 + Math.floor(random() * 43), 1, 33)
    } else {
      for (let y = 0; y < 112; y++) {
        const colors = evening ? ['#283b47', '#425755', '#76674e'] : ['#a7c1a7', '#cbd1a6', '#e3ce9d']
        rect(colors[y < 44 ? 0 : y < 80 ? 1 : 2], 0, y, w, 1)
      }
      rect(evening ? '#cba572' : '#f2ddae', 286, 22, 20, 16)
      rect(evening ? '#cba572' : '#f2ddae', 282, 26, 28, 8)
      for (let i = 0; i < 16; i++) {
        const x = random() * w
        const y = 12 + random() * 46
        rect(evening ? '#53605b' : '#d7d6b0', x, y, 9 + random() * 37, 1)
      }
      shape('#839782', [[0, 81], [38, 54], [68, 64], [118, 28], [166, 63], [195, 48], [241, 71], [297, 44], [360, 66], [360, 134], [0, 134]])
      shape('#637d69', [[0, 97], [43, 84], [76, 88], [133, 60], [175, 78], [217, 71], [275, 96], [321, 69], [360, 78], [360, 131], [0, 131]])
      for (let x = 0; x <= w + 9; x += 8) tree(x + random() * 6, 120 + random() * 13, 20 + random() * 32, '#3e6555', '#507462')
      rect(evening ? '#354e3f' : '#4d7354', 0, 116, w, 104)
      shape(evening ? '#4e5540' : '#738155', [[0, 163], [52, 149], [119, 155], [180, 135], [227, 152], [291, 140], [360, 161], [360, 220], [0, 220]])
      shape(evening ? '#665942' : '#a19968', [[0, 203], [74, 189], [149, 176], [207, 175], [269, 165], [291, 169], [218, 198], [186, 220], [0, 220]])
      if (['river', 'watermill'].includes(theme)) {
        const bank: Point[] = [[0, 121], [49, 120], [87, 128], [102, 138], [85, 147], [91, 153], [143, 161], [152, 173], [122, 182], [73, 189], [47, 208], [63, 220], [0, 220]]
        shape('#92875e', bank)
        shape('#3c696b', bank.map(([x, y]) => [Math.max(0, x - 5), y - 2]))
        shape('#55908b', [[0, 136], [58, 133], [76, 137], [60, 147], [78, 157], [121, 165], [131, 171], [95, 179], [41, 187], [19, 204], [27, 220], [0, 220]])
        for (let i = 0; i < 44; i++) {
          const y = 131 + random() * 88
          const maxX = y > 199 ? 27 : y < 149 ? 58 : (y < 176 ? 85 : 50)
          rect(i % 4 === 0 ? '#9cb5a0' : '#70a29a', random() * maxX, y, 3 + random() * 20, 1)
        }
      }
      if (theme === 'field') {
        for (let row = 0; row < 5; row++) {
          shape('#61543b', [[159 + row * 8, 141 + row * 10], [288 + row * 4, 135 + row * 10], [301 + row * 4, 142 + row * 10], [169 + row * 8, 146 + row * 10]])
          for (let col = 0; col < 10; col++) {
            const x = 169 + row * 8 + col * 12
            const y = 142 + row * 10 - col * .3
            rect('#a6a969', x, y - 5, 2, 6)
            rect('#b9b879', x - 2, y - 4, 5, 2)
          }
        }
      }
      for (let i = 0; i < 147; i++) {
        const x = random() * w
        const y = 121 + random() * 98
        if (['river','watermill'].includes(theme) && x < 153) continue
        rect(i % 3 === 0 ? '#93a16b' : '#596f4a', x, y, 1 + random() * 5, 1)
      }
      tree(21, 164, 82, '#254838', '#395b43')
      tree(323, 153, 86, '#284c3b', '#3e654b')
      tree(351, 185, 112, '#233f35', '#355440')
    }

    if (wet) {
      for (let i = 0; i < 32; i++) rect('#82938a', random() * w, 15 + random() * 197, 1, 3)
    }
  }
  ctx = screen
  ctx.drawImage(background, 0, 0)

  const actors: { y: number; paint: () => void }[] = []
  const atDepth = (y: number, paint: () => void) => actors.push({ y, paint })
  const actor = (x: number, ground: number) => atDepth(ground, () => {
    const { tile, foot, walk, shadowOffset, shadowWidth } = guideSprites[page.guide ?? 'aion']
    const shadow = x + shadowOffset
    shape('#283b325c', [[shadow - shadowWidth, ground - 1], [shadow + shadowWidth, ground - 1], [shadow + shadowWidth - 5, ground + 4], [shadow - shadowWidth + 4, ground + 4]])
    const walking = theme === 'river' && elapsed > 0 && elapsed < walkDuration
    const frame = walking ? walk[Math.floor(elapsed * walk.length / walkDuration)]
      : outcome === 'success' ? (elapsed > walkDuration || elapsed === 0 ? 2 : 1)
      : outcome === 'retry' ? 1 : 0
    ctx.drawImage(guide, frame * tile, 0, tile, tile, x - tile / 2, ground - foot, tile, tile)
  })

  if (outcome !== 'idle') {
    const x = indoors ? 169 : theme === 'field' ? 132 : 207
    const y = indoors ? 134 : 143
    rect(outcome === 'success' ? '#d9c788' : '#ce9d7b', x, y, 4, 4)
    rect(outcome === 'success' ? '#ecdfb3' : '#e0b38b', x + 5, y - 6, 3, 3)
  }
  if (indoors) {
    actor(145, 186)
    atDepth(176, () => {
      rect('#4b3829', 188, 167, 8, 38)
      rect('#4b3829', 316, 167, 8, 38)
      stack(179, 176, 151, 31, 26, '#664632', '#956747', '#ad8556')
      rect('#c89c60', 190, 149, 137, 2)
      stack(207, 140, 93, 17, 5, '#3d593f', '#64815b', '#8ea477')
      if (theme === 'workshop') {
        stack(232, 139, 45, 12, 12, '#675c48', '#9d9067', '#d0b177')
        rect('#403827', 207, 124, 84, 5)
        rect('#c3a77e', 212, 125, 77, 1)
        rect('#483d2f', 250, 108, 13, 20)
      } else {
        stack(234, 138, 27, 17, 14, '#243f3d', '#4e7367', '#8dbba1')
        rect(outcome === 'success' ? '#d4e39a' : '#83ad8d', 239, 126, 18, 7)
        rect('#304c45', 272, 126, 27, 4)
        rect('#c1a16a', 276, 128, 4, 4)
        rect('#e0b169', 286, 128, 4, 4)
        if (theme === 'optics') {
          rect('#e3d7a8', 290, 96, 3, 33)
          shape('#adc7bd', [[211, 102], [220, 98], [226, 103], [226, 119], [218, 125], [211, 119]])
          rect('#e2c07c', 226, 112, outcome === 'success' ? 64 : 46, 1)
        }
      }
    })
  } else {
    const stride = theme === 'river' && outcome === 'success' ? Math.min(1, elapsed / walkDuration) : 0
    actor((theme === 'field' ? 107 : 185) + Math.round(43 * stride), 186 + Math.round(22 * stride))
    atDepth(173, () => {
      if (theme === 'shelter' || theme === 'fire' || theme === 'supplies') {
        if (theme !== 'supplies') {
          shape('#26382e52', [[230, 162], [289, 159], [332, 175], [296, 183], [244, 176]])
          shape('#314735', [[232, 161], [267, 114], [301, 127], [323, 165], [285, 173]])
          shape(evening ? '#998154' : '#c7b87d', [[237, 159], [267, 116], [292, 163]])
          shape('#413d2d', [[252, 161], [267, 135], [280, 162]])
          shape(evening ? '#766749' : '#a09c6e', [[267, 116], [298, 126], [320, 163], [292, 163]])
          shape(evening ? '#b6a374' : '#ded2a0', [[237, 158], [267, 116], [268, 118], [239, 159]])
          shape(evening ? '#5f5740' : '#777750', [[292, 163], [298, 126], [300, 129], [294, 163]])
          shape('#d0c58e', [[297, 135], [332, 173], [330, 173], [296, 137]])
          rect('#6a583d', 330, 170, 2, 5)
          rect('#59462c', 266, 115, 2, 45)
        }
        if (theme === 'fire') {
          stack(226, 190, 20, 9, 3, '#695c42', '#ad8760', '#413d34')
          shape('#e08041', [[231, 185], [231, 178], [236, 181], [239, 170], [242, 182], [249, 178], [248, 186]])
          rect('#edbc6a', 238, 181, 4, 5)
        }
      }
      if (theme === 'watermill') {
        stack(230, 155, 66, 24, 32, '#6a513e', '#98714b', '#ceac75')
        shape('#463928', [[225, 122], [259, 101], [313, 122]])
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI / 4
          rect('#b39761', 223 + Math.cos(angle) * 17, 148 + Math.sin(angle) * 17, 6, 6)
        }
        rect('#8f6d4c', 223, 148, 26, 4)
      }
    })
    atDepth(199, () => {
      stack(224, 199, 24, 12, 13, '#634a35', '#9d754c', '#bb9560')
      rect('#d3ad75', 235, 189, 3, 3)
    })
    atDepth(200, () => stack(251, 200, 12, 7, 10, '#4c7470', '#699590', '#a6bab1'))
    if (theme === 'river') atDepth(141, () => {
      stack(111, 141, 17, 7, 5, '#6a6650', '#9a9575', '#b1a78a')
      rect('#5b4933', 138, 101, 3, 31)
      rect('#bcaa6e', 134, 113, 12, 2)
    })
  }
  actors.sort((a, b) => a.y - b.y).forEach(item => item.paint())
  if (showGrid) {
    for (let x = 0; x < w; x += 8) rect('#ffffff26', x, 0, 1, h)
    for (let y = 0; y < h; y += 8) rect('#ffffff26', 0, y, w, 1)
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
    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.lineWidth = width
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
    ctx.stroke()
  }
  const box = (color: string, x: number, y: number, width: number, height: number) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, width, height)
  }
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
