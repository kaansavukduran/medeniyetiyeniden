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
    // The page's own scripts, styles and icons, Baykuş Ömer's versioned sheet, the eight
    // scene plates, the display font and the 3D figures, so every page opens offline.
    const urls = new Set(['art/atlas/omer.png?v=' + version, 'fonts/source-serif.woff',
      ...['river', 'field', 'workshop', 'mill', 'power', 'optics', 'digital', 'chip'].map(name => 'art/atlas/' + name + '.webp')])
    for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) urls.add(match[1])
    // The 3D figures (public/figures/*.json, content-hashed by scripts/figures.mjs); the turn runtime
    // chunk is cached on first use by the cache-first rule below.
    try {
      const list = await fetch(new URL('figures/manifest.json?v=' + version, scope).href, { cache: 'no-cache' })
      if (list.ok) for (const url of await list.json()) urls.add(url)
    } catch { /* figures are then cached on first use */ }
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
  // Everything else is cache first: hashed assets and ?v= sprites change their URL per release.
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const hit = await cache.match(request, { ignoreVary: true })
    if (hit) return hit
    const response = await fetch(request)
    if (response.ok && response.type === 'basic') await cache.put(request, response.clone())
    return response
  })())
})
