import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles.css'
import App from './App.tsx'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
// the built site arrives with its pages already written out; the dev server's is empty
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
