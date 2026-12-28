import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useEstudioStore } from '../../stores/estudioStore';
import Inicio from './Inicio';

const SLUGS = ['familia', 'laboral', 'civil', 'penal', 'comercial', 'inmobiliario', 'herencias', 'consumidor'];
const conAreas = (slugs) => useEstudioStore.setState({
  estudio: { nombre: 'DJN', horasRespuesta: 24, whatsapp: '56937492604' },
  areas: slugs.map((slug, id) => ({ id, slug, nombre: `Área ${slug}` })),
  cargado: true,
});
const abrir = () => render(<MemoryRouter><Inicio /></MemoryRouter>);

describe('Inicio', () => {
  beforeEach(() => { conAreas(SLUGS); });

  it('muestra 6 áreas y enlaza al resto', () => {
    abrir();
    expect(screen.getAllByRole('heading', { level: 3, name: /^Área/ })).toHaveLength(6);
    expect(screen.getByRole('link', { name: /Ver todas las áreas \(8\)/ })).toHaveAttribute('href', '/areas');
  });

  it('sin más áreas que las destacadas, no ofrece ver el resto', () => {
    conAreas(SLUGS.slice(0, 6));
    abrir();
    expect(screen.queryByRole('link', { name: /Ver todas las áreas/ })).not.toBeInTheDocument();
  });
});
