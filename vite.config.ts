import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { PAGES } from './src/pages/meta.ts'

/**
 * Gives every page its own index.html with its own title and description, so
 * direct links, search engines and link previews work on any static host.
 */
function pages(): Plugin {
  let out = 'dist'
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  return {
    name: 'pages',
    apply: 'build',
    configResolved(c) {
      out = join(c.root, c.build.outDir)
    },
    closeBundle() {
      const html = readFileSync(join(out, 'index.html'), 'utf8')
      for (const [path, { title, description }] of Object.entries(PAGES)) {
        if (path === '/') continue
        const page = html
          .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
          .replace(/((?:property="og:title"|name="twitter:title")\s+content=")[^"]*/g, (_, a) => a + esc(title))
          .replace(
            /((?:name="description"|property="og:description"|name="twitter:description")\s+content=")[^"]*/g,
            (_, a) => a + esc(description),
          )
        mkdirSync(join(out, path), { recursive: true })
        writeFileSync(join(out, path, 'index.html'), page)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pages()],
})
