import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

export default defineConfig({
  base: './',
  plugins: [{
    name: 'offline-teaching-scenes',
    // The renderer is imported only on its lesson. The service worker reads these HTML
    // links to cache the same modules even if the reader goes offline from another page.
    transformIndexHtml: {
      order: 'post',
      handler(_, { bundle }) {
        return Object.keys(bundle ?? {}).filter(path => /^assets\/(?:studio|alignment-(?:view|geometry|renderer))-.+\.js$/.test(path))
          .map(path => ({ tag: 'link', attrs: { rel: 'prefetch', href: './' + path }, injectTo: 'head' }))
      },
    },
  }],
  // The Android 11 offline release test runs on WebView 83.
  build: {
    target: ['chrome83', 'edge107', 'firefox104', 'safari16'],
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return id.includes('/three.core.js') ? 'alignment-geometry' : 'alignment-renderer'
        },
      },
    },
  },
  define: {
    __BOOK_VERSION__: JSON.stringify(JSON.parse(readFileSync(new URL('./package.json', import.meta.url))).version),
  },
})
