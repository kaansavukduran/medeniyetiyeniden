import { ACESFilmicToneMapping, AmbientLight, Color, DirectionalLight, HemisphereLight, Material, Mesh, Object3D,
  PCFSoftShadowMap, Scene, Texture, WebGLRenderer, type BufferGeometry } from 'three'
import { softwareRenderer } from './software'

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
