import './react-preamble-fix'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import TestApp from './TestApp.tsx'
import './index.css'
import './i18n'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TestApp />
  </StrictMode>,
)