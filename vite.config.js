import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import paginasSeo from './plugins/paginasSeo.js';
import cabecerasSeguridad from './plugins/cabeceras.js';
import conexionApi from './plugins/conexionApi.js';

export default defineConfig({
  plugins: [react(), paginasSeo(), cabecerasSeguridad(), conexionApi()],
  server: {
    // En desarrollo /api va al backend local (npm run dev en abogados-backend)
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: false },
    },
  },
  esbuild: {
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: { vendor: ['react', 'react-dom', 'react-router-dom'] },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    globals: false,
  },
});
