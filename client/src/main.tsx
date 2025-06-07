import './react-preamble-fix'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App-working.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)