import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { SaveProvider } from './game/SaveContext'
import { markNetlifyHost } from './game/netlify'
import './styles/global.css'
import './styles/paper.css'
import './styles/title.css'
import './styles/game.css'
import './styles/firecontrol.css'
import './styles/firecontrol-extra.css'
import './styles/typography-extra.css'
import './styles/touch-guard.css'
import './styles/debug.css'
import './styles/chapter2.css'
import './styles/chapter3.css'
import './styles/chapter4.css'
import './styles/chapter6.css'

markNetlifyHost()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SaveProvider>
      <App />
    </SaveProvider>
  </StrictMode>,
)
