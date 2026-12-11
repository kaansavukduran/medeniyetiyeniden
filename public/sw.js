/* Offline copy of the web book. Registered by src/main.ts as sw.js?v=<book version>, only on
   http(s) origins outside Tauri and only in production builds. Paths are relative to this file,
   so the book also works from a GitHub Pages subpath. */
const version = new URL(self.location.href).searchParams.get('v') || 'dev'
const prefix = 'medeniyet-'
const cacheName = prefix + version
const scope = new URL('./', self.location.href).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    const shell = await fetch(scope, { cache: 'no-cache' })
    if (!shell.ok) return
    const html = await shell.clone().text()
    await cache.put(scope, shell)
    // The page's own scripts, styles and icons, the prefetched 3D scene modules (the guide scenes
    // and, since 1.9.5, the Kendin dene models live in the same studio chunk), the Kendin dene
    // learning data (since 1.9.10 one chunk per chapter, listed as rel="offline-module" links that
    // only this worker fetches) and the typefaces (since 1.10.0 every self-hosted woff2 file, listed here because the
    // stylesheet asks for them only when a page uses that weight), so every page opens offline. The book shows no painted art.
    const fonts = ['source-serif-4-latin-400-normal', 'source-serif-4-latin-ext-400-normal', 'source-serif-4-latin-400-italic',
      'source-serif-4-latin-ext-400-italic', 'source-serif-4-latin-600-normal', 'source-serif-4-latin-ext-600-normal',
      'source-serif-4-latin-700-normal', 'source-serif-4-latin-ext-700-normal', 'ibm-plex-sans-condensed-latin-400-normal',
      'ibm-plex-sans-condensed-latin-ext-400-normal', 'ibm-plex-sans-condensed-latin-600-normal', 'ibm-plex-sans-condensed-latin-ext-600-normal']
    const urls = new Set(fonts.map(name => 'fonts/' + name + '.woff2'))
    for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) urls.add(match[1])
    await Promise.all([...urls].map(async url => {
      const target = new URL(url, scope)
      if (target.origin !== self.location.origin) return
      try {
        const response = await fetch(target.href)
        if (response.ok) await cache.put(target.href, response)
      } catch { /* the rest still works offline; this file is fetched on first use */ }
    }))
  })())
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  // Pages go to the network first so a new release is picked up; the copy serves offline.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      try {
        const response = await fetch(request)
        if (response.ok) await cache.put(scope, response.clone())
        return response
      } catch {
        return (await cache.match(scope, { ignoreVary: true })) || (await cache.match(request, { ignoreVary: true })) || Response.error()
      }
    })())
    return
  }
  // Everything else is cache first: hashed assets change their URL per release.
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const hit = await cache.match(request, { ignoreVary: true })
    if (hit) return hit
    const response = await fetch(request)
    if (response.ok && response.type === 'basic') await cache.put(request, response.clone())
    return response
  })())
})
