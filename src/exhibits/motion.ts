/*
 * Small pieces of steady motion for the "Kendin dene" bench scenes (README.md, "Kendin dene sahneleri").
 * No imports, so the unit tests can load this file on its own.
 */
const tau = Math.PI * 2

/**
 * A running angle or distance whose speed can change. Each call adds `rate` per second of scene time
 * since the previous call, so a new speed changes how fast a part moves and never where it jumps to.
 * Calls with the same `seconds` (a drag, a still frame) return the same value.
 */
export function phase() {
  let at: number | undefined
  let value = 0
  return (seconds: number, rate: number) => {
    if (at !== undefined && seconds > at) value += (seconds - at) * rate
    at = seconds
    return value
  }
}

/**
 * Angles, about their axles, of two meshed spur gears when the input has turned `inputTurns` times.
 * The driven wheel turns the other way and by inTeeth / outTeeth of the input; at zero a tooth of the
 * input sits in a gap of the output on the line between the axles.
 */
export function meshed(inputTurns: number, inTeeth: number, outTeeth: number) {
  return {
    input: inputTurns * tau,
    output: Math.PI - Math.PI / outTeeth - inputTurns * inTeeth / outTeeth * tau,
  }
}

/**
 * Shortest time between two frames of a live bench, in milliseconds: about 20 frames a second for
 * the Canvas 2D painter, 30 on a phone or a dense screen, every display frame otherwise.
 */
export function liveFrameMs(renderer: 'webgl2' | 'canvas2d', pixelRatio: number, coarsePointer: boolean) {
  if (renderer === 'canvas2d') return 50
  return pixelRatio >= 2 || coarsePointer ? 33 : 0
}

/** Longest average drawing time, in milliseconds, at which a bench keeps moving on its own. */
export function liveBudgetMs(renderer: 'webgl2' | 'canvas2d') {
  return renderer === 'canvas2d' ? 14 : 28
}
