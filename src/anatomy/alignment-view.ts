import { ACESFilmicToneMapping, OrthographicCamera, WebGLRenderer } from 'three'
import { trackDrag } from '../drag'
import { makeAlignmentModel } from './alignment-model'

/** As src/exhibits/stage.ts `contextWaitMs`; not imported, so this view does not load the bench modules. */
const contextWaitMs = 3000

const initialAzimuth = .58
const initialElevation = .47
const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))

export function connectAlignmentView(figure: HTMLElement, unavailable: () => void) {
  const canvas = figure.querySelector('canvas')!
  const apart = figure.querySelector<HTMLButtonElement>('.orbit-explode')!
  const reset = figure.querySelector<HTMLButtonElement>('.orbit-reset')!
  const directions = figure.querySelectorAll<HTMLButtonElement>('[data-orbit-turn]')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true })
  if (!context) return
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true, preserveDrawingBuffer: true })
  } catch {
    return
  }
  const model = makeAlignmentModel()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 800)
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.19

  let azimuth = initialAzimuth
  let elevation = initialElevation
  let targetAzimuth = azimuth
  let targetElevation = elevation
  let first = 18
  let second = 18
  let lift: number | undefined
  let spread = 0
  let exploded = false
  let frame = 0
  let last = 0
  let inView = true
  let disposed = false
  // A lost WebGL context: drawing waits for the browser to restore it (contextWaitMs), else the controls carry on alone.
  let contextLost = false
  let contextTimer = 0
  const still = matchMedia('(prefers-reduced-motion: reduce)')

  function render(time: number) {
    frame = 0
    if (disposed || contextLost || !inView || figure.hidden || !figure.isConnected) return
    const mix = still.matches ? 1 : 1 - Math.exp(-clamp(time - last, 14, 34) / 78)
    last = time
    const follow = (value: number, target: number) => Math.abs(value - target) < .002 ? target : value + (target - value) * mix
    spread = follow(spread, Number(exploded))
    lift = follow(lift ?? second, second)
    azimuth = follow(azimuth, targetAzimuth)
    elevation = follow(elevation, targetElevation)
    model.pose(first, lift, spread)
    const distance = 368
    const horizontal = Math.cos(elevation) * distance
    camera.position.set(Math.sin(azimuth) * horizontal, 33 + Math.sin(elevation) * distance, Math.cos(azimuth) * horizontal)
    camera.lookAt(0, 33, 0)
    renderer.render(model.scene, camera)
    if (azimuth !== targetAzimuth || elevation !== targetElevation || lift !== second || spread !== Number(exploded)) schedule()
  }
  function schedule() {
    if (frame || disposed || contextLost || !inView || figure.hidden) return
    frame = requestAnimationFrame(render)
  }
  const resize = new ResizeObserver(() => {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width, height, false)
    const halfWidth = Math.max(139, 90 * width / height)
    const halfHeight = halfWidth * height / width
    camera.left = -halfWidth
    camera.right = halfWidth
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    schedule()
  })
  resize.observe(canvas)
  const visibility = new IntersectionObserver(entries => {
    inView = entries[entries.length - 1].isIntersecting
    if (inView) schedule()
  })
  visibility.observe(canvas)
  function point(yaw: number, pitch: number) {
    targetAzimuth = yaw
    targetElevation = clamp(pitch, .13, 1.22)
    schedule()
  }
  function resetView() {
    point(initialAzimuth, initialElevation)
  }
  for (const button of directions) button.addEventListener('click', () => point(targetAzimuth + Number(button.dataset.orbitTurn) * Math.PI / 6, targetElevation))
  reset.addEventListener('click', resetView)
  apart.addEventListener('click', () => {
    exploded = !exploded
    apart.setAttribute('aria-pressed', String(exploded))
    apart.textContent = exploded ? 'Parçaları birleştir' : 'Parçaları ayır'
    schedule()
  })
  trackDrag(canvas, down => {
    const yaw = targetAzimuth, pitch = targetElevation
    return (event, _ended, cancelled) => {
      if (cancelled) point(yaw, pitch)
      else point(yaw - (event.clientX - down.clientX) * .012, pitch + (event.clientY - down.clientY) * .009)
    }
  })
  canvas.addEventListener('keydown', event => {
    if (event.key === 'Home') resetView()
    else if (event.key === 'ArrowLeft') point(targetAzimuth - .22, targetElevation)
    else if (event.key === 'ArrowRight') point(targetAzimuth + .22, targetElevation)
    else if (event.key === 'ArrowUp') point(targetAzimuth, targetElevation + .11)
    else if (event.key === 'ArrowDown') point(targetAzimuth, targetElevation - .11)
    else return
    event.preventDefault()
  })
  function dispose() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    window.clearTimeout(contextTimer)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', restored)
    resize.disconnect()
    visibility.disconnect()
    model.dispose()
    renderer.dispose()
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss()
  }
  function lost(event: Event) {
    event.preventDefault()
    contextLost = true
    canvas.dataset.context = 'lost'
    cancelAnimationFrame(frame)
    frame = 0
    window.clearTimeout(contextTimer)
    contextTimer = window.setTimeout(() => { dispose(); unavailable() }, contextWaitMs)
  }
  function restored() {
    window.clearTimeout(contextTimer)
    contextLost = false
    canvas.dataset.context = 'restored'
    schedule()
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)
  return {
    update([a, b]: number[]) {
      first = a
      second = b
      schedule()
    },
    dispose,
  }
}
