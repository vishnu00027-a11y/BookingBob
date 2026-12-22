import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { seo } from './seo.ts'
import { speed } from './speed.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), speed(), seo()],
})
