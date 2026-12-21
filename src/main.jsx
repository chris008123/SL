import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
// Fonts are served from this site, not Google Fonts: no extra connections and no stylesheet blocking the first paint.
// Each is one variable file per alphabet; browsers only download the alphabets a page uses.
import '@fontsource-variable/inter'
import '@fontsource-variable/lexend'
import '@fontsource-variable/jetbrains-mono'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
