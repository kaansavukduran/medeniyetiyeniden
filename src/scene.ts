type Point = [number, number]

const density = 2
export const sceneWidth = 720
export const sceneHeight = 440
export const modelWidth = sceneWidth
export const modelHeight = 220
const pixel = (value: number) => Math.round(value * density)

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

export function drawAlignment(canvas: HTMLCanvasElement, height: number) {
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
  const y = 83 - (height - 6) * 3
  line('#a59b80', [[17, 47], [340, 47]], 1)
  box('#887959', 76, 47, 14, 39)
  box('#887959', 262, y, 14, 86 - y)
  box('#525843', 47, 86, 261, 8)
  line(height === 18 ? '#4c7852' : '#9e6145', [[74, 47], [276, y]], 5)
  box('#42583f', 112, 26, 7, 42)
}
