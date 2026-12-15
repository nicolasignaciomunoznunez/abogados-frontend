import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import AvisoServidorLento from './components/ui/AvisoServidorLento';
import { useAuthStore } from './stores/authStore';
import './index.css';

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
