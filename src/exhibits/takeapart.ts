/*
 * Taking a "Kendin dene" bench apart (README.md, "Kendin dene sahneleri"). Works on the meshes the
 * scene marked with `kit.part(id)`: moves them out along their part's direction, swaps in the colour
 * code or the faded and lit look of a selection for one frame, and finds the part under a pointer with
 * a ray test on the CPU, so it works the same with WebGL 2 and with the Canvas 2D painter.
 */
import { Box3, Color, Material, Matrix3, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Raycaster, Vector3,
  type Intersection } from 'three'
import type { Kit } from './kit'
import { stageOrder, stageProgress, type BenchPart } from './parts'

type Finish = Material & { color?: Color; emissive?: Color; emissiveIntensity?: number; map?: unknown; vertexColors?: boolean }
/**
 * How the parts look in one frame: `selected` is lit and the others fade, `hover` glows a little,
 * `colour` swaps in the flat colour code, `lit` parts glow without fading the rest (the current build
 * step) and `hidden` parts are not drawn (the build steps still to come).
 */
interface Look { selected: string; hover: string; colour: boolean; lit?: Set<string>; hidden?: Set<string> }
const faded = .28

/** Is the object drawn: it and every parent up to the root visible. */
export function drawn(object: Object3D, root: Object3D) {
  for (let node: Object3D | null = object; node; node = node.parent) {
    if (!node.visible) return false
    if (node === root) return true
  }
  return false
}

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

  return {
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
}

export type PartRig = ReturnType<typeof takeApart>
