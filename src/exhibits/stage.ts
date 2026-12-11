import { ACESFilmicToneMapping, AmbientLight, Color, DirectionalLight, HemisphereLight, Material, Mesh, Object3D,
  PCFSoftShadowMap, Scene, Texture, Vector3, WebGLRenderer, type BufferGeometry, type OrthographicCamera } from 'three'
import { softwareRenderer } from './software'
import type { Kit } from './kit'

/** Pieces shared by the guided scene (studio.ts) and the "Kendin dene" bench scene (bench.ts). */
export function disposeTree(root: Object3D) {
  const geometries = new Set<BufferGeometry>(), materials = new Set<Material>(), textures = new Set<Texture>()
  root.traverse(obj => {
    const mesh = obj as Mesh
    if (mesh.geometry) geometries.add(mesh.geometry)
    if (mesh.material) for (const m of [mesh.material].flat()) materials.add(m)
  })
  materials.forEach(m => { for (const value of Object.values(m)) if (value instanceof Texture) textures.add(value); m.dispose() })
  textures.forEach(t => t.dispose())
  geometries.forEach(g => g.dispose())
}

export function lightScene(scene: Scene) {
  scene.add(new HemisphereLight('#fff4db', '#79968b', 1.7), new AmbientLight('#ffeada', .52))
  const sun = new DirectionalLight('#ffedce', 2.2)
  sun.position.set(-4, 9, 6); sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .3, far: 30 })
  sun.shadow.normalBias = .018
  sun.shadow.bias = -.0003
  scene.add(sun)
  const rim = new DirectionalLight('#b0ecff', 1.85)
  rim.position.set(3, 5, -5); scene.add(rim)
  return sun
}

/** A canvas with WebGL 2 or, failing that, the Canvas 2D painter. Throws when neither is available. */
export function makeCanvas(label: string) {
  function fresh() {
    const canvas = document.createElement('canvas')
    canvas.className = 'exhibit-canvas'
    canvas.tabIndex = 0
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', label)
    return canvas
  }
  let canvas = fresh()
  let gpu: WebGLRenderer | undefined
  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true })
    if (context) gpu = new WebGLRenderer({ canvas, context, alpha: true, antialias: true, preserveDrawingBuffer: true })
  } catch { gpu = undefined }
  if (gpu) {
    gpu.setClearColor(new Color('#162c29'), 0)
    gpu.shadowMap.enabled = true; gpu.shadowMap.type = PCFSoftShadowMap
    gpu.toneMapping = ACESFilmicToneMapping; gpu.toneMappingExposure = 1.06
  } else canvas = fresh()
  const cpu = gpu ? undefined : softwareRenderer(canvas)
  canvas.dataset.renderer = gpu ? 'webgl2' : 'canvas2d'
  return { canvas, gpu, cpu }
}

/** How long a stage waits for a lost WebGL context to come back before it draws with Canvas 2D. */
const contextWaitMs = 3000
/** The handlers a stage sets on its canvas; a replacement canvas takes the same ones. */
const canvasHandlers = ['onpointerdown', 'onpointermove', 'onpointerup', 'onpointercancel', 'onlostpointercapture', 'onpointerleave', 'onkeydown'] as const

export interface ContextHooks {
  /** The context is gone: stop drawing until `restored` or `software`. */
  lost(): void
  /** The browser gave the context back and three.js rebuilt its state: draw again. Throwing moves to `software`. */
  restored(): void
  /** No context came back: from now on draw with `cpu` on `canvas`, which has taken the old canvas's place. */
  software(canvas: HTMLCanvasElement, cpu: ReturnType<typeof softwareRenderer>): void
  /** Not even Canvas 2D: the stage shows its fallback text. */
  failed(): void
}

/**
 * Keeps a WebGL stage alive through a lost context (a GPU reset, a driver update, an Android WebView
 * that reclaimed memory). The loss is kept (preventDefault) so the browser may restore it; on
 * `webglcontextrestored` three.js rebuilds its programs, buffers and textures from the scene, which
 * the stage still holds, and the stage draws again. If nothing comes back within `contextWaitMs`, or
 * drawing after the restore fails, a fresh canvas with the same attributes and handlers takes the
 * old one's place and the stage goes on with the Canvas 2D painter. `canvas.dataset.context` says
 * which: `lost`, `restored` or `software` (the browser tests read it).
 */
export function keepContext(canvas: HTMLCanvasElement, hooks: ContextHooks, waitMs = contextWaitMs) {
  let timer = 0
  const lost = (event: Event) => {
    event.preventDefault()
    canvas.dataset.context = 'lost'
    hooks.lost()
    window.clearTimeout(timer)
    timer = window.setTimeout(software, waitMs)
  }
  const restored = () => {
    window.clearTimeout(timer)
    canvas.dataset.context = 'restored'
    try {
      hooks.restored()
    } catch {
      software()
    }
  }
  function stop() {
    window.clearTimeout(timer)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', restored)
  }
  function software() {
    stop()
    const next = canvas.cloneNode(false) as HTMLCanvasElement
    const handlers = next as unknown as Record<string, unknown>, old = canvas as unknown as Record<string, unknown>
    for (const name of canvasHandlers) handlers[name] = old[name]
    let cpu: ReturnType<typeof softwareRenderer>
    try {
      cpu = softwareRenderer(next)
    } catch {
      hooks.failed()
      return
    }
    next.dataset.renderer = 'canvas2d'
    next.dataset.context = 'software'
    const focused = document.activeElement === canvas
    canvas.replaceWith(next)
    if (focused) next.focus({ preventScroll: true })
    hooks.software(next, cpu)
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)
  return { stop }
}

/** Smallest letter size, in CSS pixels, a label or sign is drawn with. */
const legibleFontPx = 11.5
const maxGrowth = 3
const gap = 2

interface Placed { x: number; y: number; w: number; h: number }
const overlaps = (a: Placed, b: Placed) => Math.abs(a.x - b.x) * 2 < a.w + b.w + gap * 2 && Math.abs(a.y - b.y) * 2 < a.h + b.h + gap * 2

function shown(object: Object3D, root: Object3D) {
  for (let node: Object3D | null = object; node; node = node.parent) {
    if (!node.visible) return false
    if (node === root) return true
  }
  return false
}

/**
 * Keeps the labels and signs of a scene readable on a small stage. After each pose, `fit` grows every
 * text sprite whose letters would be drawn smaller than `legibleFontPx` and then moves the ones that
 * would cover each other apart on screen (up or down, whichever is the shorter move) and back inside
 * the frame. `restore` puts the pose's own sizes and places back before the next pose. `fit` returns
 * the smallest letter size and the overlaps left, which the stage writes on its canvas for the tests.
 */
export function legibleText(kit: Kit) {
  const saved = new Map<Object3D, { position: Vector3; scale: Vector3 }>()
  const world = new Vector3(), size = new Vector3(), right = new Vector3(), up = new Vector3()
  return {
    restore() {
      saved.forEach((base, sprite) => { sprite.position.copy(base.position); sprite.scale.copy(base.scale) })
      saved.clear()
    },
    fit(camera: OrthographicCamera, width: number, height: number) {
      const perUnit = height / (camera.top - camera.bottom) * camera.zoom
      if (!(perUnit > 0)) return { font: 0, overlaps: 0 }
      kit.root.updateMatrixWorld(true)
      right.setFromMatrixColumn(camera.matrixWorld, 0)
      up.setFromMatrixColumn(camera.matrixWorld, 1)
      const items: (Placed & { sprite: Object3D; center: Vector3 })[] = []
      let font = Infinity
      for (const { sprite, ink, fixed } of kit.texts) {
        if (fixed || !shown(sprite, kit.root)) continue
        sprite.getWorldScale(size)
        const letters = size.y * perUnit * ink
        if (!(letters > 0)) continue
        const grow = Math.min(maxGrowth, Math.max(1, legibleFontPx / letters))
        saved.set(sprite, { position: sprite.position.clone(), scale: sprite.scale.clone() })
        sprite.scale.x *= grow
        sprite.scale.y *= grow
        font = Math.min(font, letters * grow)
        const center = sprite.getWorldPosition(new Vector3())
        world.copy(center).project(camera)
        items.push({ sprite, center, x: (world.x + 1) / 2 * width, y: (1 - world.y) / 2 * height, w: size.x * grow * perUnit, h: size.y * grow * perUnit })
      }
      // Top to bottom: each sign keeps its place unless one already placed covers it.
      items.sort((a, b) => a.y - b.y || a.x - b.x)
      const placed: Placed[] = []
      let left = 0
      for (const item of items) {
        const x = Math.min(Math.max(item.x, item.w / 2 + gap), width - item.w / 2 - gap)
        const free = (y: number) => y >= item.h / 2 + gap && y <= height - item.h / 2 - gap && !placed.some(other => overlaps({ ...item, x, y }, other))
        const inside = Math.min(Math.max(item.y, item.h / 2 + gap), height - item.h / 2 - gap)
        let y = inside
        if (!free(y)) {
          const options = placed.flatMap(other => [other.y + (other.h + item.h) / 2 + gap * 2 + .5, other.y - (other.h + item.h) / 2 - gap * 2 - .5])
            .filter(free).sort((a, b) => Math.abs(a - item.y) - Math.abs(b - item.y))
          if (options.length) y = options[0]
          else left++
        }
        placed.push({ x, y, w: item.w, h: item.h })
        if (x !== item.x || y !== item.y) {
          item.center.addScaledVector(right, (x - item.x) / perUnit).addScaledVector(up, (item.y - y) / perUnit)
          item.sprite.position.copy(item.sprite.parent ? item.sprite.parent.worldToLocal(item.center) : item.center)
        }
      }
      return { font: font === Infinity ? 0 : font, overlaps: left }
    },
  }
}

/** Is the object drawn: it and every parent up to the root visible. */
export function drawn(object: Object3D, root: Object3D) {
  for (let node: Object3D | null = object; node; node = node.parent) {
    if (!node.visible) return false
    if (node === root) return true
  }
  return false
}
