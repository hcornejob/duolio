import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { applyTheme, DEFAULT_THEME_ID } from './utils/themes.js';

// Aplicar tema base inicial antes del primer render (cada perfil aplica el suyo al seleccionarse)
applyTheme(DEFAULT_THEME_ID);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Registrar Service Worker solo en producción para evitar caché en desarrollo
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
