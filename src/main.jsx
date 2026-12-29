import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import AvisoServidorLento from './components/ui/AvisoServidorLento';
import { useAuthStore } from './stores/authStore';
import './index.css';

// Si se publicó otra versión con la página abierta, sus archivos ya no existen: recargar una vez
window.addEventListener('vite:preloadError', (e) => {
  const CLAVE = 'recarga-por-version';
  if (Date.now() - Number(sessionStorage.getItem(CLAVE)) < 60000) return;
  sessionStorage.setItem(CLAVE, Date.now());
  e.preventDefault();
  window.location.reload();
});

// Valida la sesión guardada antes de mostrar rutas protegidas
useAuthStore.getState().verificarSesion();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster position="top-right" toastOptions={{ duration: 4000, style: { fontSize: '14px' } }} />
      <AvisoServidorLento />
    </BrowserRouter>
  </StrictMode>
);
