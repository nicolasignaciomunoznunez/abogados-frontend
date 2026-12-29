import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import Carrusel from './Carrusel';
import { fotoArea, fotoAreaSet } from '../../domain/imagenes';

const LAMINAS = ['uno', 'dos', 'tres'].map((id) => ({ id, foto: id, contenido: <p>{id}</p> }));
const visible = () => LAMINAS.map((l) => l.id).filter((id) => !screen.getByText(id).closest('[role="group"]').hasAttribute('inert'));
const pasar = (s) => act(() => { vi.advanceTimersByTime(s * 1000); });

describe('Carrusel', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('avanza solo y vuelve a la primera', () => {
    render(<Carrusel laminas={LAMINAS} etiqueta="Prueba" />);
    expect(visible()).toEqual(['uno']);
    pasar(6);
    expect(visible()).toEqual(['dos']);
    pasar(6);
    pasar(6);
    expect(visible()).toEqual(['uno']);
  });

  it('se detiene con el botón de pausa', () => {
    render(<Carrusel laminas={LAMINAS} etiqueta="Prueba" />);
    fireEvent.click(screen.getByRole('button', { name: 'Pausar carrusel' }));
    pasar(30);
    expect(visible()).toEqual(['uno']);
  });

  it('se mueve con los puntos y el dedo', () => {
    render(<Carrusel laminas={LAMINAS} etiqueta="Prueba" />);
    fireEvent.click(screen.getByRole('button', { name: 'Ver lámina 3' }));
    expect(visible()).toEqual(['tres']);
    fireEvent.click(screen.getByRole('button', { name: 'Ver lámina 1' }));
    expect(visible()).toEqual(['uno']);
    const carrusel = screen.getByRole('region', { name: 'Prueba' });
    fireEvent.touchStart(carrusel, { touches: [{ clientX: 300, clientY: 100 }] });
    fireEvent.touchEnd(carrusel, { changedTouches: [{ clientX: 100, clientY: 110 }] });
    expect(visible()).toEqual(['dos']);
  });

  it('baja solo la primera foto y, cuando ya se ve, la que sigue', () => {
    const { container } = render(<Carrusel laminas={LAMINAS} etiqueta="Prueba" />);
    const fotos = () => [...container.querySelectorAll('img')].map((i) => i.getAttribute('src'));
    expect(fotos()).toEqual(['/img/inicio/uno-800.webp']);
    fireEvent.load(container.querySelector('img'));
    expect(fotos()).toEqual(['/img/inicio/uno-800.webp', '/img/inicio/dos-800.webp']);
    pasar(6);
    pasar(6);
    expect(fotos()).toHaveLength(3);
  });
});

describe('fotoArea', () => {
  it('usa la foto general si el área no tiene una propia', () => {
    expect(fotoArea('familia')).toBe('/img/areas/familia.webp');
    expect(fotoArea('derecho-espacial')).toBe('/img/areas/general.webp');
  });

  it('cada foto ancha tiene sus cuatro versiones', () => {
    for (const nombre of ['estudio', 'familia', 'laboral', 'inmobiliario', 'cierre']) {
      for (const v of ['800.webp', '1600.webp', '1600.avif', 'movil.avif']) {
        expect(fs.existsSync(`public/img/inicio/${nombre}-${v}`), `${nombre}-${v}`).toBe(true);
      }
    }
  });

  it('cada foto existe', () => {
    for (const s of ['familia', 'laboral', 'civil', 'penal', 'comercial', 'inmobiliario', 'herencias', 'consumidor', 'tributario', 'migratorio', 'otra']) {
      for (const f of fotoAreaSet(s).split(', ')) expect(fs.existsSync(`public${f.split(' ')[0]}`), f).toBe(true);
    }
  });
});
