import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import NotFound from './components/NotFound'
import './index.css'

const base = import.meta.env.BASE_URL
const path = window.location.pathname
const isHome = path === base || path === base.slice(0, -1) || path === `${base}index.html`

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isHome ? <App /> : <NotFound />}
  </React.StrictMode>,
)
