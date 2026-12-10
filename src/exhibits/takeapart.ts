/*
 * Taking a "Kendin dene" bench apart (README.md, "Kendin dene sahneleri"). Works on the meshes the
 * scene marked with `kit.part(id)`: moves them out along their part's direction, swaps in the colour
 * code or the faded and lit look of a selection for one frame, and finds the part under a pointer with
 * a ray test on the CPU, so it works the same with WebGL 2 and with the Canvas 2D painter.
 */
import { Box3, Color, Material, Matrix3, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Raycaster, Vector3,
  type Intersection } from 'three'
import type { Kit } from './kit'
import { drawn } from './stage'
import { stageProgress, stageOrder, type BenchPart } from './parts'

type Finish = Material & { color?: Color; emissive?: Color; emissiveIntensity?: number; map?: unknown; vertexColors?: boolean }
/**
 * How the parts look in one frame: `selected` is lit and the others fade, `hover` glows a little,
 * `colour` swaps in the flat colour code, `lit` parts glow without fading the rest (the current build
 * step) and `hidden` parts are not drawn (the build steps still to come).
 */
interface Look { selected: string; hover: string; colour: boolean; lit?: Set<string>; hidden?: Set<string> }
const faded = .28

export function takeApart(kit: Kit, parts: BenchPart[]) {
  const root = kit.root
  const byId = new Map(parts.map(part => [part.id, part]))
  const carrier = parts.find(part => part.carrier) ?? parts[0]
  // Whatever the scene built before its first `part` call, or outside any, belongs to the carrier.
  // A name the scene used that no part has is kept in `stray`, for the tests.
  const stray = new Set<string>()
  root.traverse(object => {
    if (object === root) return
    const id = object.userData.part
    if (typeof id === 'string' && id && !byId.has(id)) stray.add(id)
    if (typeof id !== 'string' || !byId.has(id)) object.userData.part = carrier?.id ?? ''
  })
  const meshes = new Map<string, Mesh[]>(parts.map(part => [part.id, []]))
  const sprites = new Map<string, Object3D[]>(parts.map(part => [part.id, []]))
  root.traverse(object => {
    if ((object as Mesh).isMesh) meshes.get(object.userData.part)?.push(object as Mesh)
    else if ((object as { isSprite?: boolean }).isSprite) sprites.get(object.userData.part)?.push(object)
  })
  // A mover is the highest object whose whole subtree belongs to one part: it moves as one piece.
  const uniform = new Map<Object3D, boolean>()
  const check = (object: Object3D): boolean => {
    let same = true
    for (const child of object.children) if (!check(child) || child.userData.part !== object.userData.part) same = false
    uniform.set(object, same)
    return same
  }
  root.children.forEach(check)
  const movers: { object: Object3D; part: BenchPart; rank: number; base: Vector3 }[] = []
  const ranks = stageOrder(parts)
  const collect = (object: Object3D) => {
    const part = byId.get(object.userData.part)
    if (uniform.get(object) && part) {
      if (part.explode.some(v => v !== 0)) movers.push({ object, part, rank: ranks.indexOf(part.stage), base: new Vector3() })
      return
    }
    object.children.forEach(collect)
  }
  root.children.forEach(collect)

  const inverse = new Matrix3(), offset = new Vector3()
  let moved = false
  const boxes = new Map(parts.map(part => [part.id, new Box3()]))
  const box = new Box3()

  // Looks for one frame. Twins of a scene material follow it every frame (colour, opacity, glow).
  const twins = new Map<Material, { fade: Finish; lit: Finish; soft: Finish }>()
  const flats = new Map<string, Finish>()
  const swapped: [Mesh, Material][] = []
  const hiddenNow: Object3D[] = []
  function flat(part: BenchPart, kind: 'base' | 'fade' | 'lit' | 'soft', glass: boolean) {
    const key = part.id + kind + glass
    let material = flats.get(key)
    if (!material) {
      const made = new MeshStandardMaterial({ color: part.color, roughness: .78, metalness: 0 })
      if (glass) Object.assign(made, { transparent: true, opacity: .45, depthWrite: false })
      if (kind === 'fade') Object.assign(made, { transparent: true, opacity: (glass ? .45 : 1) * faded, depthWrite: false })
      if (kind === 'lit' || kind === 'soft') made.emissive.set(part.color).multiplyScalar(kind === 'lit' ? .42 : .2)
      flats.set(key, material = made)
    }
    return material
  }
  function twin(original: Finish, kind: 'fade' | 'lit' | 'soft', part: BenchPart) {
    let set = twins.get(original)
    if (!set) {
      const make = () => original.clone() as Finish
      set = { fade: make(), lit: make(), soft: make() }
      Object.assign(set.fade, { transparent: true, depthWrite: false })
      twins.set(original, set)
    }
    const material = set[kind]
    material.visible = original.visible
    material.opacity = kind === 'fade' ? original.opacity * faded : original.opacity
    if (original.color && material.color) material.color.copy(original.color)
    if (original.map !== undefined) material.map = original.map
    if (material.emissive && original.emissive) {
      material.emissive.copy(original.emissive)
      material.emissiveIntensity = original.emissiveIntensity ?? 1
      if (kind !== 'fade') material.emissive.add(new Color(part.color).multiplyScalar((kind === 'lit' ? .36 : .18) / (material.emissiveIntensity || 1)))
    } else if (kind !== 'fade' && material.color) material.color.lerp(new Color('#ffffff'), kind === 'lit' ? .3 : .15)
    return material
  }

  const rig = {
    parts,
    /** Part names the scene used that the part list does not have; their objects went to the carrier. */
    stray: [...stray],
    /** Puts the moved parts back where the scene's pose left them. Call before the next pose. */
    restore() {
      if (!moved) return
      for (const mover of movers) mover.object.position.copy(mover.base)
      moved = false
    },
    /**
     * Moves every part out by its share of the separation clock `ms`, or, given `amount`, by the share
     * it returns for each part (0 in place, 1 fully out), as the build steps do.
     */
    separate(ms: number, amount?: (part: BenchPart) => number) {
      if (ms <= 0 && !amount) return
      root.updateMatrixWorld(true)
      for (const mover of movers) {
        mover.base.copy(mover.object.position)
        const share = amount ? amount(mover.part) : stageProgress(ms, mover.rank)
        const parent = mover.object.parent
        if (!share || !parent) continue
        inverse.setFromMatrix4(parent.matrixWorld)
        if (Math.abs(inverse.determinant()) < 1e-9) continue
        offset.set(...mover.part.explode).multiplyScalar(share).applyMatrix3(inverse.invert())
        mover.object.position.add(offset)
      }
      moved = true
      root.updateMatrixWorld(true)
    },
    /** World boxes of each part's drawn meshes, as posed and separated now. */
    measure() {
      root.updateMatrixWorld(true)
      for (const [id, list] of meshes) {
        const target = boxes.get(id)!.makeEmpty()
        for (const mesh of list) {
          if (!drawn(mesh, root)) continue
          if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
          target.union(box.copy(mesh.geometry.boundingBox!).applyMatrix4(mesh.matrixWorld))
        }
      }
      return boxes
    },
    /** World boxes of every drawn mesh, by part: finer than `measure` for parts spread over a scene. */
    pieces() {
      root.updateMatrixWorld(true)
      const found = new Map<string, Box3[]>()
      for (const [id, list] of meshes) found.set(id, list.filter(mesh => drawn(mesh, root)).map(mesh => {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
        return mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld)
      }))
      return found
    },
    /** Swaps in the colour code, the selection's faded and lit looks for one frame; `unpaint` takes them back. */
    paint(look: Look) {
      if (!look.colour && !look.selected && !look.hover && !look.lit?.size && !look.hidden?.size) return
      for (const part of parts) {
        if (look.hidden?.has(part.id)) {
          for (const object of [...meshes.get(part.id)!, ...sprites.get(part.id)!]) if (object.visible) {
            object.visible = false
            hiddenNow.push(object)
          }
          continue
        }
        const focus = part.id === look.selected || !!look.lit?.has(part.id)
        const kind = look.selected && !focus ? 'fade' : focus ? 'lit' : part.id === look.hover ? 'soft' : ''
        for (const mesh of meshes.get(part.id)!) {
          const original = mesh.material as Finish
          if (Array.isArray(original)) continue
          // Text and pictures keep their own look in the colour code, so they stay readable.
          const keep = !look.colour || (original.map && original instanceof MeshBasicMaterial)
          let next: Finish | undefined
          if (keep) next = kind ? twin(original, kind, part) : undefined
          else {
            const glass = original.transparent && original.opacity < .9
            next = flat(part, kind || 'base', glass)
            next.visible = original.visible
          }
          if (!next) continue
          swapped.push([mesh, original])
          mesh.material = next
        }
      }
    },
    unpaint() {
      for (const [mesh, original] of swapped) mesh.material = original
      swapped.length = 0
      for (const object of hiddenNow) object.visible = true
      hiddenNow.length = 0
    },
    /** The part nearest the ray, among drawn meshes; '' when the ray hits none. */
    pick(ray: Raycaster) {
      const targets: Mesh[] = []
      for (const list of meshes.values()) for (const mesh of list) {
        const material = mesh.material as Finish
        if (!Array.isArray(material) && material.visible && material.opacity > .05 && drawn(mesh, root)) targets.push(mesh)
      }
      const hits: Intersection[] = ray.intersectObjects(targets, false)
      return hits.length ? String(hits[0].object.userData.part) : ''
    },
    /** Parts that have at least one mesh. */
    built() { return parts.filter(part => meshes.get(part.id)!.length).map(part => part.id) },
    dispose() {
      twins.forEach(set => { set.fade.dispose(); set.lit.dispose(); set.soft.dispose() })
      flats.forEach(material => material.dispose())
    },
  }
  return { ...rig, /** The physics audit for the tests, with the separation clock's full length `apartMs`. */ audit: (apartMs: number) => audit(rig, apartMs) }
}



type Rig = Pick<ReturnType<typeof takeApart>, 'parts' | 'stray' | 'restore' | 'separate' | 'measure' | 'pieces'>

/** Convex hull of points on the floor (x, z), counter-clockwise. */
function convexHull(points: [number, number][]) {
  const sorted = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (sorted.length < 3) return sorted
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lower: [number, number][] = [], upper: [number, number][] = []
  for (const p of sorted) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p) }
  for (const p of sorted.reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p) }
  return lower.slice(0, -1).concat(upper.slice(0, -1))
}
/** How far (x, z) is inside a counter-clockwise convex polygon: negative outside. */
function inside(poly: [number, number][], x: number, z: number) {
  if (poly.length < 3) return -Infinity
  let best = Infinity
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length]
    const len = Math.hypot(bx - ax, bz - az) || 1
    best = Math.min(best, ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / len)
  }
  return best
}

/**
 * The physics audit of the parts, for the tests (the exploded-3d checks on mesh boxes): each part's
 * size (mean of its box sides) and how far it goes; the pairs whose boxes still overlap at full
 * separation; the pairs that run into each other on the way (24 steps; overlaps already there when
 * assembled, a part sitting in another's hollow, are excepted); parts that dip under the floor; and,
 * assembled, the parts that rest on nothing: not on the floor and not, through a chain of touching
 * parts, on the carrier; and the balance: the centre of mass (each part's mass at the centre of its
 * box) must stand inside the hull of what touches the floor and of the carriers.
 * Annotations (drawings) are exempt from support and balance, never from running into a part.
 */
function audit(rig: Rig, apartMs: number) {
  const size = new Vector3(), shared = new Box3(), inner = new Vector3(), other = new Vector3(), grown = new Box3()
  const volume = (v: Vector3) => Math.max(v.x, .03) * Math.max(v.y, .03) * Math.max(v.z, .03)
  // Two parts clash when a mesh of one takes up more than 15 % of a mesh of the other.
  const seen = new Map<string, string>()
  const clashes = () => {
    const found: string[] = []
    const pieces = rig.pieces()
    const near = (box: Box3) => [box.min, box.max].map(v => [v.x, v.y, v.z].map(n => n.toFixed(2)).join(' ')).join(' … ')
    rig.parts.forEach((a, i) => rig.parts.slice(i + 1).forEach(b => {
      const hit = pieces.get(a.id)!.some(one => pieces.get(b.id)!.some(two => {
        // Faces that only touch are fine: the boxes must overlap by more than 2 hundredths of a unit.
        shared.copy(one).expandByScalar(-.02)
        if (shared.isEmpty() || !shared.intersectsBox(two)) return false
        shared.intersect(two).getSize(inner)
        const clash = volume(inner) > .15 * Math.min(volume(one.getSize(size)), volume(two.getSize(other)))
        if (clash && !seen.has(a.id + '|' + b.id)) seen.set(a.id + '|' + b.id, near(one) + ' × ' + near(two))
        return clash
      }))
      if (hit) found.push(a.id + '|' + b.id)
    }))
    return found
  }
  const at = (ms: number) => { rig.restore(); rig.separate(ms); return rig.measure() }
  const carriers = new Set(rig.parts.filter(part => part.carrier || part.explode.every(v => v === 0)).map(part => part.id))
  const restBoxes = new Map([...at(0)].map(([id, box]) => [id, box.clone()]))
  const rest = new Set(clashes())
  seen.clear()
  // Support: touching means mesh boxes within a tenth of a unit; the floor is y = 0.
  const pieces = rig.pieces()
  const held = new Set<string>()
  for (const part of rig.parts) {
    const own = pieces.get(part.id)!
    if (carriers.has(part.id) || own.some(piece => piece.min.y <= .06)) held.add(part.id)
  }
  for (let grew = true; grew;) {
    grew = false
    for (const part of rig.parts) {
      if (held.has(part.id) || !pieces.get(part.id)!.length) continue
      const touches = pieces.get(part.id)!.some(one => { grown.copy(one).expandByScalar(.1); return [...held].some(id => pieces.get(id)!.some(two => grown.intersectsBox(two))) })
      if (touches) { held.add(part.id); grew = true }
    }
  }
  const floating = rig.parts.filter(part => !part.annotation && pieces.get(part.id)!.length && !held.has(part.id)).map(part => part.id)
  // How far each part that rests on nothing is from the nearest part that is held.
  const gapOf = (a: Box3, b: Box3) => Math.hypot(...(['x', 'y', 'z'] as const).map(axis => Math.max(0, a.min[axis] - b.max[axis], b.min[axis] - a.max[axis])))
  const gaps = Object.fromEntries(floating.map(id => [id, +Math.min(...pieces.get(id)!.flatMap(one => [...held].flatMap(other => pieces.get(other)!.map(two => gapOf(one, two))))).toFixed(3)]))
  // A part's size is that of its largest piece (mean of the box sides): a part spread over the scene is not one big block.
  const sizes = new Map(rig.parts.map(part => [part.id, Math.max(0, ...pieces.get(part.id)!.map(piece => (piece.getSize(size).x + size.y + size.z) / 3))]))
  // Balance at rest: mass-weighted centre of the part boxes against the convex hull of the footprints that bear it.
  const weight = new Vector3()
  let mass = 0
  for (const part of rig.parts) {
    const own = pieces.get(part.id)!
    if (part.annotation || !own.length) continue
    const whole = own.reduce((sum, piece) => sum.union(piece), new Box3())
    weight.addScaledVector(whole.getCenter(size), part.mass)
    mass += part.mass
  }
  weight.multiplyScalar(mass ? 1 / mass : 0)
  const feet: [number, number][] = []
  for (const part of rig.parts) for (const piece of pieces.get(part.id)!) {
    // What stands on the floor bears the weight, and so does a carrier: a table or a base set on the scene's furniture.
    if (part.annotation || (piece.min.y > .06 && !part.carrier)) continue
    feet.push([piece.min.x, piece.min.z], [piece.max.x, piece.min.z], [piece.min.x, piece.max.z], [piece.max.x, piece.max.z])
  }
  const hull = convexHull(feet)
  const balance = { mass: +mass.toFixed(3), centre: [+weight.x.toFixed(2), +weight.y.toFixed(2), +weight.z.toFixed(2)], contacts: hull.length, margin: +inside(hull, weight.x, weight.z).toFixed(2) }
  const round = (v: Vector3) => [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]
  const path = new Set<string>(), floor = new Set<string>()
  let final: string[] = []
  const spans = new Map<string, number[][]>()
  for (let i = 1; i <= 24; i++) {
    const boxes = at(apartMs * i / 24)
    for (const pair of clashes()) if (!rest.has(pair)) path.add(pair)
    // Nothing that leaves goes under the floor, or under where it stood if it already sat below it.
    boxes.forEach((box, id) => { if (!carriers.has(id) && !box.isEmpty() && box.min.y < Math.min(0, restBoxes.get(id)!.min.y) - .01) floor.add(id) })
    if (i === 24) boxes.forEach((box, id) => { if (!box.isEmpty()) spans.set(id, [round(box.min), round(box.max)]) })
    // A carrier (table, ground) holds the others; a box around a whole terrain says nothing about touching it.
    if (i === 24) final = clashes().filter(pair => pair.split('|').every(id => !carriers.has(id)))
  }
  rig.restore()
  return {
    parts: rig.parts.map(part => ({ id: part.id, size: +sizes.get(part.id)!.toFixed(2), shift: +Math.hypot(...part.explode).toFixed(2), box: spans.get(part.id), mass: part.mass })),
    final, path: [...path], floor: [...floor], floating, gaps, stray: rig.stray, balance,
    annotations: rig.parts.filter(part => part.annotation).map(part => part.id),
    // Where each clash was first seen: the two mesh boxes.
    where: Object.fromEntries([...path, ...final].map(pair => [pair, seen.get(pair) ?? ''])),
  }
}

export type PartRig = ReturnType<typeof takeApart>
