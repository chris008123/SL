import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Home is lazy-loaded, so on a cold visit its code could only start downloading once the main
 * bundle had arrived and run. For visitors who land on "/", this adds a tiny script to index.html
 * that asks for Home's chunk (and the shared chunks it imports) straight away, alongside the main
 * bundle. Other pages load nothing extra. The 3D scene stays lazy: it is a separate import.
 */
function preloadHomeChunk() {
  let base = '/'
  return {
    name: 'sl-preload-home-chunk',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const chunks = Object.values(ctx.bundle ?? {}).filter((c) => c.type === 'chunk')
        const home = chunks.find((c) => c.facadeModuleId?.replace(/\\/g, '/').endsWith('/src/pages/Home.jsx'))
        if (!home) {
          this.warn?.('preload-home-chunk: Home chunk not found, no preload added')
          return html
        }
        const byName = new Map(chunks.map((c) => [c.fileName, c]))
        const files = new Set()
        const visit = (chunk) => {
          if (!chunk || chunk.isEntry || files.has(chunk.fileName)) return
          files.add(chunk.fileName)
          chunk.imports.forEach((name) => visit(byName.get(name)))
        }
        visit(home)
        const urls = JSON.stringify([...files].map((f) => base + f))
        const script =
          `<script>if(location.pathname==='/'){${urls}.forEach(function(u){` +
          `var l=document.createElement('link');l.rel='modulepreload';l.crossOrigin='';l.href=u;document.head.appendChild(l)})}</script>`
        // Right after the charset tag, so it runs before the stylesheet link: an inline script placed after a
        // stylesheet waits for the CSS to download.
        const charset = /<meta charset="[^"]*"\s*\/?>/i
        if (!charset.test(html)) {
          this.warn?.('preload-home-chunk: no <meta charset> found, no preload added')
          return html
        }
        return html.replace(charset, (tag) => `${tag}\n    ${script}`)
      },
    },
  }
}

// The SL website (React + Vite). The newsletter and contact API lives in backend/ and builds separately.
export default defineConfig({
  plugins: [react(), preloadHomeChunk()],
  server: {
    port: 3100,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
