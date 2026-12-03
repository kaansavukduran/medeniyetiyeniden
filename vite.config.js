import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

export default defineConfig({
  base: './',
  // The Android 11 offline release test runs on WebView 83.
  build: { target: ['chrome83', 'edge107', 'firefox104', 'safari16'] },
  define: {
    __BOOK_VERSION__: JSON.stringify(JSON.parse(readFileSync(new URL('./package.json', import.meta.url))).version),
  },
})
