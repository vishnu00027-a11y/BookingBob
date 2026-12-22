import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { setBuildPath } from './lib/route'
import type { Path } from './pages/meta'

/**
 * Used by the build (seo.ts): a page as plain HTML, so it shows and can be read
 * without running any script. main.tsx then takes over this same HTML.
 */
export function render(path: Path) {
  setBuildPath(path)
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
