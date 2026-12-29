import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Ingresar from './Ingresar';
import { api } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

const abrir = () => {
  render(
    <MemoryRouter initialEntries={['/ingresar']}>
      <Routes>
        <Route path="/ingresar" element={<Ingresar />} />
        <Route path="/panel" element={<p>Panel del estudio</p>} />
        <Route path="/mi-cuenta" element={<p>Cuenta del cliente</p>} />
      </Routes>
    </MemoryRouter>
  );
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'socia@pruebas.test' } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'una-de-prueba' } });
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
};

describe('Ingresar', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({ usuario: null, token: null });
  });

  it('al equipo del estudio le pide el código del correo antes de abrir la sesión', async () => {
    const post = vi.spyOn(api, 'post')
      .mockResolvedValueOnce({ data: { success: true, requiereCodigo: true, message: 'Te enviamos un código' } })
      .mockResolvedValueOnce({ data: { success: true, usuario: { rol: 'abogado' }, token: 't' } });
    abrir();
    const campo = await screen.findByLabelText('Código');
    expect(useAuthStore.getState().token).toBeNull();

    fireEvent.change(campo, { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Panel del estudio')).toBeInTheDocument();
    expect(post.mock.calls[1][1].codigo).toBe('123456');
  });

  it('el cliente entra solo con su contraseña', async () => {
    vi.spyOn(api, 'post').mockResolvedValueOnce({ data: { success: true, usuario: { rol: 'cliente' }, token: 't' } });
    abrir();
    expect(await screen.findByText('Cuenta del cliente')).toBeInTheDocument();
  });
});
