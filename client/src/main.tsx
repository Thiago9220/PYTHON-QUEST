import './lib/desktopBoot'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { applyCodeFontSize, getCodeFontSize } from './lib/codeFontSize'
import './index.css'

applyCodeFontSize(getCodeFontSize())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
