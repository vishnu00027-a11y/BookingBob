import type { Plugin } from 'vite'

/**
 * Saves the browser two round trips before anything shows: the styles go inside
 * the page, and Bob's code is announced up front instead of being discovered
 * after the page's own code has run.
 */
export function speed(): Plugin {
  return {
    name: 'speed',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const files = Object.values(bundle ?? {})
        const css = files.find((f) => f.type === 'asset' && f.fileName.endsWith('.css'))
        const bob = files.find((f) => f.type === 'chunk' && f.name === 'BobStage')
        const tag = /<link rel="stylesheet"[^>]*href="\/assets\/[^>]*>/
        if (css?.type !== 'asset' || !bob || !tag.test(html)) throw new Error('speed.ts: the styles or Bob are missing from the build')
        return html
          .replace(tag, () => `<style>${css.source}</style>`)
          .replace('</head>', () => `  <link rel="modulepreload" crossorigin href="/${bob.fileName}" fetchpriority="low" />\n  </head>`)
      },
    },
  }
}
