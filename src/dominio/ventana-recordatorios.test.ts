// Planificación de la ventana de recordatorios de HU-004 (spike de notificaciones).
// Regla de HU-004: no se envía recordatorio si el día ya está cumplido.
// Se programan avisos individuales por día (no uno repetido), para poder cancelar el de hoy.

import { idRecordatorio, planificarRecordatorios, sumarDias } from './ventana-recordatorios';

describe('sumarDias', () => {
  test('suma días dentro del mes', () => {
    expect(sumarDias('2027-01-05', 2)).toBe('2027-01-07');
  });

  test('cruza el fin de mes y de año', () => {
    expect(sumarDias('2027-01-30', 3)).toBe('2027-02-02');
    expect(sumarDias('2027-12-31', 1)).toBe('2028-01-01');
  });

  test('respeta los años bisiestos', () => {
    expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29');
    expect(sumarDias('2027-02-28', 1)).toBe('2027-03-01');
  });
});

describe('idRecordatorio', () => {
  test('es determinista por fecha, para poder cancelarlo sin guardar nada', () => {
    expect(idRecordatorio('2027-01-05')).toBe('recordatorio-2027-01-05');
  });
});

describe('planificarRecordatorios', () => {
  const base = {
    hoy: '2027-01-05',
    horaActual: '06:00',
    hora: '06:50',
    diasCumplidos: [] as string[],
    dias: 3,
  };

  test('programa un aviso por día a la hora del ancla, empezando hoy', () => {
    expect(planificarRecordatorios(base)).toEqual([
      { id: 'recordatorio-2027-01-05', fecha: '2027-01-05', hora: '06:50' },
      { id: 'recordatorio-2027-01-06', fecha: '2027-01-06', hora: '06:50' },
      { id: 'recordatorio-2027-01-07', fecha: '2027-01-07', hora: '06:50' },
    ]);
  });

  test('no programa el aviso de un día ya cumplido', () => {
    const plan = planificarRecordatorios({
      ...base,
      diasCumplidos: ['2027-01-05'],
    });

    expect(plan.map((r) => r.fecha)).toEqual(['2027-01-06', '2027-01-07']);
  });

  test('no programa el de hoy si la hora del ancla ya pasó', () => {
    const plan = planificarRecordatorios({ ...base, horaActual: '07:30' });

    expect(plan.map((r) => r.fecha)).toEqual(['2027-01-06', '2027-01-07']);
  });

  test('no programa el de hoy si la hora actual es justo la del ancla', () => {
    const plan = planificarRecordatorios({ ...base, horaActual: '06:50' });

    expect(plan.map((r) => r.fecha)).toEqual(['2027-01-06', '2027-01-07']);
  });

  test('un día cumplido sin avisos pendientes no alarga la ventana', () => {
    const plan = planificarRecordatorios({
      ...base,
      diasCumplidos: ['2027-01-06'],
    });

    expect(plan.map((r) => r.fecha)).toEqual(['2027-01-05', '2027-01-07']);
  });

  test('cruza el fin de mes', () => {
    const plan = planificarRecordatorios({
      ...base,
      hoy: '2027-01-30',
      dias: 4,
    });

    expect(plan.map((r) => r.fecha)).toEqual([
      '2027-01-30',
      '2027-01-31',
      '2027-02-01',
      '2027-02-02',
    ]);
  });

  test('devuelve tantos avisos como días pide la ventana (para probar el límite de iOS)', () => {
    expect(planificarRecordatorios({ ...base, dias: 64 })).toHaveLength(64);
    expect(planificarRecordatorios({ ...base, dias: 70 })).toHaveLength(70);
  });

  test('una ventana de 0 días no programa nada', () => {
    expect(planificarRecordatorios({ ...base, dias: 0 })).toEqual([]);
  });
});
