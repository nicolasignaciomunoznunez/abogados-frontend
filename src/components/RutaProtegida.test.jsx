import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RutaProtegida from './RutaProtegida';
import { useAuthStore } from '../stores/authStore';

const montar = (ruta, roles) => render(
  <MemoryRouter initialEntries={[ruta]}>
    <Routes>
      <Route path="/panel/metricas" element={<RutaProtegida roles={roles}><p>Métricas</p></RutaProtegida>} />
      <Route path="/panel" element={<p>Bandeja</p>} />
      <Route path="/mi-cuenta" element={<p>Mi cuenta</p>} />
      <Route path="/ingresar" element={<p>Ingresar</p>} />
    </Routes>
  </MemoryRouter>
);

describe('RutaProtegida', () => {
  beforeEach(() => useAuthStore.setState({ usuario: null, token: null, verificada: true }));

  it('sin sesión lleva al ingreso', () => {
    montar('/panel/metricas', ['admin']);
    expect(screen.getByText('Ingresar')).toBeInTheDocument();
  });

  it('un abogado no entra a una ruta de admin', () => {
    useAuthStore.setState({ usuario: { id: 2, rol: 'abogado' } });
    montar('/panel/metricas', ['admin']);
    expect(screen.getByText('Bandeja')).toBeInTheDocument();
  });

  it('un cliente va a su cuenta', () => {
    useAuthStore.setState({ usuario: { id: 3, rol: 'cliente' } });
    montar('/panel/metricas', ['admin']);
    expect(screen.getByText('Mi cuenta')).toBeInTheDocument();
  });

  it('el superadmin entra a todo', () => {
    useAuthStore.setState({ usuario: { id: 1, rol: 'superadmin' } });
    montar('/panel/metricas', ['admin']);
    expect(screen.getByText('Métricas')).toBeInTheDocument();
  });
});
