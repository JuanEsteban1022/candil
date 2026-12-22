// Tests del ciclo de 66 días de HU-002 (b): día del ciclo y porcentaje.
// Fuente: specs/HU-002/spec.md (R9 y R17).
// Los valores del porcentaje coinciden con los ejemplos de HU-005.

import {
  TOTAL_DIAS_CICLO,
  diaDelCiclo,
  fraccionDelCiclo,
  porcentajeDelCiclo,
} from './ciclo';

describe('TOTAL_DIAS_CICLO', () => {
  test('el ciclo es de 66 días cumplidos', () => {
    expect(TOTAL_DIAS_CICLO).toBe(66);
  });
});

describe('diaDelCiclo (R9: días cumplidos + 1, no el calendario)', () => {
  test('sin días cumplidos, el primer día es el 1', () => {
    expect(diaDelCiclo(0)).toBe(1);
  });

  test('con 2 días cumplidos, el siguiente es el día 3', () => {
    expect(diaDelCiclo(2)).toBe(3);
  });

  test('con 65 días cumplidos, el siguiente es el día 66', () => {
    expect(diaDelCiclo(65)).toBe(66);
  });

  test('pasados los 66 días cumplidos se queda en 66', () => {
    expect(diaDelCiclo(66)).toBe(66);
    expect(diaDelCiclo(100)).toBe(66);
  });
});

describe('porcentajeDelCiclo (R17: días cumplidos sobre 66, entero más cercano)', () => {
  test.each([
    [0, 0],
    [2, 3],
    [3, 5],
    [33, 50],
    [50, 76],
    [66, 100],
  ])('con %i días cumplidos es el %i %%', (cumplidos, porcentaje) => {
    expect(porcentajeDelCiclo(cumplidos)).toBe(porcentaje);
  });

  test('nunca pasa de 100 %', () => {
    expect(porcentajeDelCiclo(70)).toBe(100);
  });
});

describe('fraccionDelCiclo (HU-005 R1: el arco es continuo y sin redondear)', () => {
  test.each([
    [0, 0],
    [33, 0.5],
    [66, 1],
  ])('con %i días cumplidos es %f', (cumplidos, fraccion) => {
    expect(fraccionDelCiclo(cumplidos)).toBe(fraccion);
  });

  test('con 1 día cumplido es 1/66, sin redondear a porcentaje', () => {
    expect(fraccionDelCiclo(1)).toBeCloseTo(1 / 66, 10);
  });

  test('nunca pasa de 1 aunque haya más de 66 días', () => {
    expect(fraccionDelCiclo(70)).toBe(1);
  });

  test('nunca baja de 0', () => {
    expect(fraccionDelCiclo(-3)).toBe(0);
  });
});
