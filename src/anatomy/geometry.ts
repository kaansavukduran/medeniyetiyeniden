// Orthographic projection and opaque solids for the atlas teaching instruments.
export type Point = [number, number, number]
type Pixel = [number, number]
type Axis = 'x' | 'y' | 'z'
const inks = {
  iron: '#59685f', steel: '#8a9c92', brass: '#a27b40', wood: '#9b764e', paper: '#d9c8a0',
  green: '#637d5e', water: '#628f89', earth: '#897c59', accent: '#c39a4f', dark: '#34443d',
  glass: '#a8c0ae', copper: '#aa7555', ash: '#77766b',
}
export type Material = keyof typeof inks
export const frame = { width: 620, top: -48, height: 388 } as const
const axes: Record<Axis, Point> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }
// The ray is perpendicular to both screen vectors. A larger depth is nearer.
const camera: Point = [1, 1, 1.4 / 1.57]
const horizontal: Point = [1.47, -1.47, 0]
const vertical: Point = [.7, .7, -1.57]
const horizontalNorm = dot(horizontal, horizontal)
const verticalNorm = dot(vertical, vertical)
const shades = [.67, .79, .9, 1.04, 1.16].map(factor => Object.fromEntries(Object.entries(inks).map(([material, hex]) => {
  const channels = hex.slice(1).match(/../g)!.map(channel => Math.min(255, Math.round(Number.parseInt(channel, 16) * factor)))
  return [material, '#' + channels.map(n => n.toString(16).padStart(2, '0')).join('')]
})))
const round = (n: number) => Number(n.toFixed(2))
export const project = (p: Point): Pixel => [310 + dot(p, horizontal), 190 + dot(p, vertical)]
const vector = (a: Point, b: Point): Point => [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const scale = (p: Point, f: number): Point => [p[0] * f, p[1] * f, p[2] * f]
const length = (p: Point) => Math.hypot(...p)
const unit = (p: Point) => scale(p, 1 / length(p))
const cross = (a: Point, b: Point): Point => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
function dot(a: Point, b: Point) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
const average = (points: Point[]) => scale(points.reduce(add, [0, 0, 0]), 1 / points.length)
const escape = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const positions = (points: Pixel[]) => points.map(p => p.map(round).join(',')).join(' ')

interface DrawItem {
  depth: number
  layer: number
  markup: string
  surface?: { polygon: Pixel[]; bounds: [number, number, number, number]; near: number; far: number; relativeDepth: (x: number, y: number) => number }
}

function surface(points: Point[], normal: Point, material: Material, layer: number): DrawItem {
  const polygon = points.map(project)
  const xs = polygon.map(p => p[0]), ys = polygon.map(p => p[1])
  const light = dot(normal, [-.37, .47, .8])
  const shade = normal[2] > .92 ? 4 : light < -.2 ? 0 : light < .15 ? 1 : light < .5 ? 2 : 3
  const distance = dot(points[0], normal)
  const denominator = dot(normal, camera)
  const horizontalSlope = dot(horizontal, normal) / (horizontalNorm * denominator)
  const verticalSlope = dot(vertical, normal) / (verticalNorm * denominator)
  const plane = distance / denominator + 310 * horizontalSlope + 190 * verticalSlope
  const depths = points.map(point => dot(point, camera))
  return {
    depth: dot(average(points), camera), layer,
    markup: '<polygon class="iso-surface iso-tone-' + shade + '" fill="' + shades[shade][material] + '" points="' + positions(polygon) + '"/>',
    surface: {
      polygon,
      bounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      near: Math.max(...depths),
      far: Math.min(...depths),
      relativeDepth(x, y) {
        return plane - x * horizontalSlope - y * verticalSlope
      },
    },
  }
}

function inside(x: number, y: number, points: Pixel[]) {
  let result = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a,b] = points[i], [c,d] = points[j]
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) result = !result
  }
  return result
}

// Add ordering edges only when a screen ray actually crosses both visible faces.
function paintOrder(items: DrawItem[]) {
  const sorted = items.slice().sort((a,b) => a.layer - b.layer || a.depth - b.depth)
  const edges = sorted.map(() => [] as number[])
  const arriving = sorted.map(() => 0)
  for (const [i, a] of sorted.entries()) {
    if (!a.surface) continue
    for (let j = i + 1; j < sorted.length && sorted[j].layer === a.layer; j++) {
      const b = sorted[j].surface
      if (!b || a.surface.near < b.far) continue
      const pa = a.surface.polygon, pb = b.polygon
      const [ax, ay, ar, ab] = a.surface.bounds, [bx, by, br, bb] = b.bounds
      const left = Math.max(ax,bx), right = Math.min(ar,br), top = Math.max(ay,by), bottom = Math.min(ab,bb)
      if (left >= right || top >= bottom) continue
      let order = 0
      samples: for (const fx of [.5, .18, .82]) {
        for (const fy of [.5, .18, .82]) {
          const x = left + (right-left)*fx, y = top + (bottom-top)*fy
          if (!inside(x,y, pa) || !inside(x,y, pb)) continue
          const difference = a.surface.relativeDepth(x,y) - b.relativeDepth(x,y)
          if (Math.abs(difference) > 0.075) {
            const next = Math.sign(difference)
            if (order && next !== order) { order = 0; break samples }
            order = next
          }
        }
      }
      if (!order) continue
      const [from, to] = order < 0 ? [i,j] : [j,i]
      edges[from].push(to)
      arriving[to]++
    }
  }
  const result: DrawItem[] = []
  for (const [first, current] of sorted.entries()) {
    if (arriving[first] < 0) continue
    while (arriving[first] > 0) {
      const next = arriving.findIndex((count, index) => count === 0 && sorted[index].layer === current.layer)
      if (next < 0) break
      result.push(sorted[next])
      arriving[next] = -1
      for (const child of edges[next]) arriving[child]--
    }
    if (arriving[first] >= 0) {
      result.push(current)
      arriving[first] = -1
      for (const child of edges[first]) arriving[child]--
    }
  }
  return result
}

export class Rig {
  private readonly items: DrawItem[] = []
  private parts = 0

  get partCount() { return this.parts }

  render() { return paintOrder(this.items).map(item => item.markup).join('') }

  solid(outline: Point[], shift: Point, material: Material = 'iron', layer = 0) {
    if (outline.length < 3 || !outline.concat([shift]).flat().every(Number.isFinite) || length(shift) < .001) return
    const end = outline.map(p => add(p, shift))
    const middle = average(outline.concat(end))
    const faces = [outline, end]
    for (const [i,p] of outline.entries()) {
      const j = (i + 1) % outline.length
      faces.push([p, outline[j], end[j], end[i]])
    }
    this.parts++
    for (const points of faces) {
      const product = cross(vector(points[0], points[1]), vector(points[0], points[2]))
      if (length(product) < .0001) continue
      let normal = unit(product)
      if (dot(normal, vector(middle, average(points))) < 0) normal = scale(normal, -1)
      if (dot(normal, camera) > .001) this.items.push(surface(points, normal, material, layer))
    }
  }

  box(x: number, y: number, z: number, w: number, d: number, h: number, material: Material = 'iron', layer = 0) {
    if (w <= 0 || d <= 0 || h <= 0) return
    this.solid([[x,y,z], [x+w,y,z], [x+w,y+d,z], [x,y+d,z]], [0,0,h], material, layer)
  }

  disc(x: number, y: number, z: number, radius: number, height: number, material: Material = 'steel', axis: Axis = 'z', layer = 0) {
    if (radius <= 0 || height <= 0) return
    const center: Point = [x,y,z]
    this.rod(center, add(center, scale(axes[axis], height)), radius, material, layer)
  }

  rod(from: Point, to: Point, radius: number, material: Material = 'steel', layer = 0) {
    const shift = vector(from,to)
    if (length(shift) < .001 || radius <= 0) return
    const normal = unit(shift)
    const u = unit(cross(normal, Math.abs(normal[2]) > .9 ? axes.y : axes.z))
    const v = cross(normal, u)
    const sides = radius < 3 ? 10 : radius < 9 ? 16 : 24
    this.solid(Array.from({ length: sides }, (_, i) => {
      const theta = 2 * Math.PI * i / sides
      return add(from, add(scale(u,radius*Math.cos(theta)),scale(v,radius*Math.sin(theta))))
    }), shift, material, layer)
  }

  line(points: Point[], material: Material = 'dark', layer = 0, weight = 1) {
    if (points.length < 2 || !points.flat().every(Number.isFinite)) return
    this.items.push({ depth: dot(average(points), camera), layer,
      markup: '<polyline class="iso-mark" fill="none" stroke="' + inks[material] + '" stroke-width="' + weight + '" points="' + positions(points.map(project)) + '"/>' })
  }

  label(text: string, point: Point, material: Material = 'dark', layer = 0) {
    const [x,y] = project(point)
    this.items.push({ depth: dot(point,camera), layer,
      markup: '<text class="iso-label" fill="' + inks[material] + '" x="' + round(x) + '" y="' + round(y) + '">' + escape(text) + '</text>' })
  }

  // Sheet-local moving parts use the screen basis of the actual world plane.
  rotor(name: 'wheel' | 'shaft', center: Point, radius: number, spokes: number, angle: number, layer = 0) {
    const [x,y] = project(center)
    const matrix = [-1.47,.7,0,-1.57,x,y]
    const marks = Array.from({length:spokes}, (_, i) => '<g transform="rotate(' + round(i * 360 / spokes) + ')"><path fill="' + inks.brass +
      '" d="M-1.8 -4 H1.8 L3 ' + round(-radius + 2) + ' H-3 Z"/><path class="iso-mark" stroke="#74603c" d="M0 -5 V' + round(-radius + 3) + '"/>' +
      (name === 'wheel' ? '<rect x="-5" y="' + (-radius+1) + '" width="10" height="3.3" fill="#b59057" stroke="#684d32" stroke-width=".7"/>' : '') + '</g>').join('')
    this.items.push({ layer, depth: dot(center, camera), markup: '<g transform="matrix(' + matrix.map(round).join(' ') + ')"><g data-iso-rotor="' + name + '" transform="rotate(' + round(angle * 180 / Math.PI) + ')">' + marks + '</g></g>' })
    this.parts += spokes
  }

  screw(x: number, y: number, z: number, layer = 0) {
    this.disc(x,y,z,1.9,.65,'dark','z',layer)
    this.disc(x,y,z+.65,1.25,.35,'steel','z',layer)
    this.line([[x-.8,y,z+1.03],[x+.8,y,z+1.03]],'dark',layer,.7)
  }

  ruler(x: number, y: number, z: number, span: number, axis: 'x' | 'y' = 'x', layer = 0) {
    if (axis === 'x') this.box(x,y,z,span,7,1.3,'brass',layer)
    else this.box(x,y,z,7,span,1.3,'brass',layer)
    for (let d = 4; d < span - 2; d += 4) {
      const tick = d % 20 === 0 ? 5 : 2.8
      const h = z + 1.5
      if (axis === 'x') this.line([[x+d,y+7,h],[x+d,y+7-tick,h]],'dark',layer,.7)
      else this.line([[x+7,y+d,h],[x+7-tick,y+d,h]],'dark',layer,.7)
    }
  }

  base(material: Material = 'wood') {
    const halo = project([0,0,-14])
    this.items.push({ depth: -1000, layer: -5, markup: `<ellipse cx="${halo[0]}" cy="${round(halo[1]+49)}" rx="227" ry="49" class="iso-shadow"/>` })
    for (const x of [-107,107]) for (const y of [-43,43]) {
      this.disc(x,y,-18,8,3,'dark','z',-4)
      this.disc(x,y,-15,6,7,'steel','z',-4)
    }
    this.box(-122,-56,-8,244,112,8,material,-3)
    this.box(-119,-53,-1,238,106,1,'paper',-2)
    this.box(-48,56,-6,96,.8,4,'brass',-1)
    for (const x of [-111,111]) for (const y of [-46,46]) this.screw(x,y,0,-1)
  }
}
