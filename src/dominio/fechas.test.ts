// Tests de las fechas del dominio (HU-005). Las fechas son texto AAAA-MM-DD y no dependen de la
// zona horaria del dispositivo.

import { diasEntre, sumarDias } from './fechas';

describe('diasEntre', () => {
  test('el mismo día son 0 días', () => {
    expect(diasEntre('2027-01-06', '2027-01-06')).toBe(0);
  });

  test('días consecutivos son 1', () => {
    expect(diasEntre('2027-01-08', '2027-01-09')).toBe(1);
  });

  test('cuenta los días dentro del mes', () => {
    expect(diasEntre('2027-01-04', '2027-01-09')).toBe(5);
  });

  test('cruza el fin de mes y de año', () => {
    expect(diasEntre('2027-01-30', '2027-02-02')).toBe(3);
    expect(diasEntre('2026-12-30', '2027-01-02')).toBe(3);
  });

  test('respeta los años bisiestos', () => {
    expect(diasEntre('2028-02-28', '2028-03-01')).toBe(2);
    expect(diasEntre('2027-02-28', '2027-03-01')).toBe(1);
  });

  test('cuenta el ciclo completo: del 2027-01-04 al 2027-03-11 hay 66 días', () => {
    expect(diasEntre('2027-01-04', '2027-03-11')).toBe(66);
  });

  test('es negativo si la segunda fecha es anterior', () => {
    expect(diasEntre('2027-01-09', '2027-01-08')).toBe(-1);
  });
});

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

  test('resta con números negativos', () => {
    expect(sumarDias('2027-01-01', -1)).toBe('2026-12-31');
    expect(sumarDias('2027-01-04', -1)).toBe('2027-01-03');
  });

  test('es la inversa de diasEntre', () => {
    expect(diasEntre('2027-01-04', sumarDias('2027-01-04', 40))).toBe(40);
  });
});
