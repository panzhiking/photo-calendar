import React from 'react'
import { hydrateRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import './index.css'

hydrateRoot(
  document.getElementById('root')!,
  <React.StrictMode>
    <MemoryRouter initialEntries={[window.location.pathname]}>
      <App />
    </MemoryRouter>
  </React.StrictMode>
)
