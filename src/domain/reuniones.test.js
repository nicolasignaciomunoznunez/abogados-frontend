import { describe, expect, it } from 'vitest';
import { errorDelDia, fechaReunion, horariosParaApi, horariosPorDia, partesDia, urlGoogleCalendar } from './reuniones';

describe('reuniones', () => {
  it('muestra la hora de Chile en verano e invierno', () => {
    expect(fechaReunion('2027-01-04T12:30:00.000Z')).toBe('Lunes 4 de enero, 09:30');
    expect(fechaReunion('2027-07-05T13:30:00.000Z')).toBe('Lunes 5 de julio, 09:30');
  });

  it('un día del calendario no se corre por la zona horaria', () => {
    expect(partesDia('2027-01-04')).toMatchObject({ numero: '4', completo: 'Lunes 4 de enero' });
  });

  it('agrupa los horarios por día y los devuelve igual', () => {
    const horarios = [
      { diaSemana: 1, horaInicio: '09:00', horaFin: '13:00' },
      { diaSemana: 1, horaInicio: '15:00', horaFin: '18:00' },
      { diaSemana: 5, horaInicio: '09:00', horaFin: '12:00' },
    ];
    const porDia = horariosPorDia(horarios);
    expect(porDia.map((d) => d.length)).toEqual([2, 0, 0, 0, 1, 0, 0]);
    expect(horariosParaApi(porDia)).toEqual(horarios);
  });

  it('detecta horarios incompletos, al revés y cruzados', () => {
    const t = (horaInicio, horaFin) => ({ horaInicio, horaFin });
    expect(errorDelDia([])).toBeNull();
    expect(errorDelDia([t('09:00', '13:00'), t('13:00', '15:00')])).toBeNull();
    expect(errorDelDia([t('09:00', '')])).toMatch(/Completa/);
    expect(errorDelDia([t('13:00', '09:00')])).toMatch(/posterior/);
    expect(errorDelDia([t('12:00', '15:00'), t('09:00', '13:00')])).toMatch(/cruzan/);
  });

  it('arma el link de Google Calendar en UTC', () => {
    const url = new URL(urlGoogleCalendar({
      codigo: 'REU-2027-0001', abogado: 'Ana', modalidad: 'videollamada', linkVideollamada: 'https://meet.example.test/a',
      inicio: '2027-01-04T12:30:00.000Z', fin: '2027-01-04T13:00:00.000Z',
    }, 'Estudio'));
    expect(url.searchParams.get('dates')).toBe('20270104T123000Z/20270104T130000Z');
    expect(url.searchParams.get('location')).toBe('https://meet.example.test/a');
  });
});
