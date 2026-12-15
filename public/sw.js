/* Offline copy of the web book. Registered by src/main.ts as sw.js?v=<book version>, only on
   http(s) origins outside Tauri and only in production builds. Paths are relative to this file,
   so the book also works from a GitHub Pages subpath. */
const version = new URL(self.location.href).searchParams.get('v') || 'dev'
const prefix = 'medeniyet-'
const cacheName = prefix + version
const scope = new URL('./', self.location.href).href
/** A navigation to the book itself (any hash or query), as opposed to the PDF or a licence text in the same scope. */
const isBook = url => url.origin === self.location.origin && (url.pathname === new URL(scope).pathname || url.pathname === new URL('index.html', scope).pathname)

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    // Every file below must arrive. A failed install keeps the previous worker and its complete cache,
    // and the browser tries this version again on a later visit; an incomplete cache would replace it.
    const shell = await fetch(scope, { cache: 'no-cache' })
    if (!shell.ok) throw new Error('Book page ' + shell.status)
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
      const response = await fetch(target.href, { cache: 'no-cache' })
      if (!response.ok) throw new Error(target.pathname + ' ' + response.status)
      await cache.put(target.href, response)
    }))
  })())
  self.skipWaiting()
})

/**
 * Caches of earlier versions are deleted as soon as no other book page is open. A page that was
 * already open when this version took over still runs the earlier version's code and may ask for its
 * hashed files (a 3D scene, a chapter's learning data), which are gone from the server; until it
 * closes or reloads, those files still come from the earlier cache. `others` is how many open pages
 * may remain: none on activation, one (the page being reloaded or replaced) on a navigation.
 */
async function dropEarlierCaches(others) {
  const earlier = (await caches.keys()).filter(name => name.startsWith(prefix) && name !== cacheName)
  if (!earlier.length) return
  const open = await self.clients.matchAll({ type: 'window' })
  if (open.length > others) return
  await Promise.all(earlier.map(name => caches.delete(name)))
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim()
    await dropEarlierCaches(0)
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  // Pages go to the network first so a new release is picked up; the copy serves offline. Only the
  // book's own page refreshes the stored book page: the PDF or a licence text opened in a new tab is
  // stored under its own address, never in the book's place.
  if (request.mode === 'navigate') {
    const book = isBook(url)
    if (book) event.waitUntil(dropEarlierCaches(1))
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      try {
        const response = await fetch(request)
        if (response.ok && response.type === 'basic') await cache.put(book ? scope : request, response.clone())
        return response
      } catch {
        return (await cache.match(book ? scope : request, { ignoreVary: true, ignoreSearch: book })) || Response.error()
      }
    })())
    return
  }
  // Everything else is cache first: hashed assets change their URL per release.
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const hit = (await cache.match(request, { ignoreVary: true })) || (await caches.match(request, { ignoreVary: true }))
    if (hit) return hit
    const response = await fetch(request)
    if (response.ok && response.type === 'basic') await cache.put(request, response.clone())
    return response
  })())
})
