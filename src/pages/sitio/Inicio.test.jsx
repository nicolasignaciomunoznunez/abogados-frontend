import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LayoutSitio from '../../components/sitio/LayoutSitio';
import { useEstudioStore } from '../../stores/estudioStore';
import Inicio from './Inicio';

const SLUGS = ['familia', 'laboral', 'civil', 'penal', 'comercial', 'inmobiliario', 'herencias', 'consumidor'];
const conAreas = (slugs) => useEstudioStore.setState({
  estudio: { nombre: 'DJN', horasRespuesta: 24, whatsapp: '56937492604' },
  areas: slugs.map((slug, id) => ({ id, slug, nombre: `Área ${slug}` })),
  cargado: true,
});
const abrir = (ruta = '/') => render(
  <MemoryRouter initialEntries={[ruta]}>
    <Routes><Route element={<LayoutSitio />}><Route index element={<Inicio />} /><Route path="cotizar" element={<p>formulario</p>} /></Route></Routes>
  </MemoryRouter>,
);

describe('Inicio', () => {
  beforeEach(() => { window.scrollTo = () => {}; conAreas(SLUGS); });

  it('cada problema abre el formulario con su área', () => {
    abrir();
    expect(screen.getByRole('link', { name: /Me despidieron/ })).toHaveAttribute('href', '/cotizar?area=laboral');
    expect(screen.getByRole('link', { name: /Quiero divorciarme/ })).toHaveAttribute('href', '/cotizar?area=familia');
  });

  it('quita los problemas de un área desactivada', () => {
    conAreas(SLUGS.filter((s) => s !== 'laboral'));
    abrir();
    expect(screen.queryByRole('link', { name: /Me despidieron/ })).not.toBeInTheDocument();
  });

  it('muestra 6 áreas y enlaza al resto', () => {
    abrir();
    expect(screen.getAllByRole('heading', { level: 3, name: /^Área/ })).toHaveLength(6);
    expect(screen.getByRole('link', { name: /Ver todas las áreas \(8\)/ })).toHaveAttribute('href', '/areas');
  });

  it('la barra de contacto no aparece en el formulario', () => {
    const { unmount } = abrir();
    expect(screen.getByRole('navigation', { name: 'Contacto rápido' })).toBeInTheDocument();
    unmount();
    abrir('/cotizar');
    expect(screen.queryByRole('navigation', { name: 'Contacto rápido' })).not.toBeInTheDocument();
  });
});
