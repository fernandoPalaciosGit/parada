import '@fontsource/nunito/300.css'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/200.css'
import '@fontsource/nunito/400.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
