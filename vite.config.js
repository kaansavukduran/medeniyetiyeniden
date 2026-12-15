import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

// The desktop and Android packages run under this Content-Security-Policy (src-tauri/tauri.conf.json).
// The web build carries the same policy in a meta tag, so the browser tests see what the packages see.
// A build for the packages (the Tauri CLI sets TAURI_ENV_PLATFORM) leaves it out: Tauri sends the policy
// itself and adds what its own scripts need.
const csp = JSON.parse(readFileSync(new URL('./src-tauri/tauri.conf.json', import.meta.url))).app.security.csp
const forPackage = !!process.env.TAURI_ENV_PLATFORM

export default defineConfig({
  base: './',
  plugins: [{
    name: 'content-security-policy',
    apply: (_, { command }) => command === 'build' && !forPackage,
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
  }, {
    name: 'offline-teaching-scenes',
    // The renderer is imported only on its lesson. The service worker reads these HTML
    // links to cache the same modules even if the reader goes offline from another page.
    transformIndexHtml: {
      order: 'post',
      handler(_, { bundle }) {
        const files = Object.keys(bundle ?? {})
        const scenes = files.filter(path => /^assets\/(?:studio|bench-core|alignment-(?:view|geometry|renderer))-.+\.js$/.test(path))
          .map(path => ({ tag: 'link', attrs: { rel: 'prefetch', href: './' + path }, injectTo: 'head' }))
        // The Kendin dene learning data (one chunk per chapter) is imported only when a learning view opens.
        // The page never fetches these links (the browser does not know the rel); the service worker reads
        // their href to keep the chunks for offline use.
        const learning = files.filter(path => /^assets\/learn-(?:\d\d|kit)-.+\.js$/.test(path))
          .map(path => ({ tag: 'link', attrs: { rel: 'offline-module', href: './' + path }, injectTo: 'head' }))
        return [...scenes, ...learning]
      },
    },
  }],
  // The Android 11 offline release test runs on WebView 83. The scripts are lowered to ES2019 (no `?.`,
  // `??`, class fields or logical assignment), which every target reads; dynamic import() and
  // import.meta stay (Chrome 63 and 64). scripts/compat-scan.mjs checks the output after each build.
  build: {
    target: ['es2019', 'chrome83'],
    cssTarget: ['chrome83'],
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return id.includes('/three.core.js') ? 'alignment-geometry' : 'alignment-renderer'
          // A chapter's part lists, build guides and making data travel together (src/exhibits/bench.ts).
          const learn = /\/src\/benches\/(?:parts|build|make)\/(\d\d)-/.exec(id)
          if (learn) return 'learn-' + learn[1]
          // Modules both the studio and the learning chunks use get their own chunk; Rollup would otherwise
          // put them into the first learning chunk and the studio would load that chunk up front.
          if (/\/src\/exhibits\/(?:parts|stage|software)\.ts$/.test(id)) return 'bench-core'
          // The rig that takes a model apart, the learning panels' markup and the shared making helpers load with the first chapter's data.
          if (/\/src\/(?:exhibits\/(?:takeapart|learn)|benches\/make\/common)\.ts$/.test(id)) return 'learn-kit'
        },
      },
    },
  },
  define: {
    __BOOK_VERSION__: JSON.stringify(JSON.parse(readFileSync(new URL('./package.json', import.meta.url))).version),
  },
})
