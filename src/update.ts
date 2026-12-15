/*
 * A newer release can take over an open page: its service worker (public/sw.js) activates at once.
 * The open page still runs the earlier code, whose hashed 3D scene and learning files are no longer
 * on the server. The page then moves to the new release at the next page turn (main.ts), or at once
 * when one of those files fails to load, instead of showing a scene that could not open. Progress
 * is saved on every change, so the reload loses nothing.
 */
let stale = false

/** Watches for a worker of another release taking control of this page. */
export function watchRelease(version: string) {
  const workers = navigator.serviceWorker
  workers.addEventListener('controllerchange', () => {
    const script = workers.controller?.scriptURL
    if (script && new URL(script).searchParams.get('v') !== version) stale = true
  })
}

export const isStale = () => stale

/** Reloads into the new release, keeping the address, when this page is stale. */
export function reloadIfStale() {
  if (!stale) return false
  location.reload()
  return true
}
