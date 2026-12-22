// Tests del orden aleatorio del contenido de HU-002 (b).
// Fuente: specs/HU-002/spec.md (R16, R16b y escenario 11).
// No se prueba "azar": el generador es determinista, así que se comprueban propiedades.

import type { Habito } from './configurar-habito';
import {
  indiceDelTexto,
  ordenDeRonda,
  semillaDe,
  semillaDeHabito,
} from './orden-del-contenido';

const rango = (n: number) => Array.from({ length: n }, (_, i) => i);

describe('semillaDe', () => {
  test('el mismo texto da siempre la misma semilla', () => {
    expect(semillaDe('2027-01-04|Oración guiada')).toBe(
      semillaDe('2027-01-04|Oración guiada'),
    );
  });

  test('textos distintos dan semillas distintas', () => {
    expect(semillaDe('2027-01-04|Oración guiada')).not.toBe(
      semillaDe('2027-01-05|Oración guiada'),
    );
  });

  test('devuelve un entero sin signo de 32 bits', () => {
    const semilla = semillaDe('cualquier texto');

    expect(Number.isInteger(semilla)).toBe(true);
    expect(semilla).toBeGreaterThanOrEqual(0);
    expect(semilla).toBeLessThanOrEqual(0xffffffff);
  });
});

describe('semillaDeHabito', () => {
  const habito: Habito = {
    disciplina: 'Oración guiada',
    ancla: 'Después de preparar el café',
    hora: '06:50',
    fechaOnboarding: '2027-01-04',
  };

  test('es la misma para el mismo hábito', () => {
    expect(semillaDeHabito(habito)).toBe(semillaDeHabito({ ...habito }));
  });

  test('cambia si cambia la fecha de onboarding', () => {
    expect(semillaDeHabito({ ...habito, fechaOnboarding: '2027-01-05' })).not.toBe(
      semillaDeHabito(habito),
    );
  });

  // HU-006 R11 y HU-007 R12: editar la hora, el ancla o la disciplina habitual no reordena el
  // contenido: la semilla sale solo de la fecha de onboarding.
  test.each([
    ['hora', { hora: '07:30' }],
    ['ancla', { ancla: 'Antes de dormir' }],
    ['disciplina', { disciplina: 'Lectura de un Salmo' as const }],
  ])('no cambia si cambia la %s', (_nombre, cambio) => {
    expect(semillaDeHabito({ ...habito, ...cambio })).toBe(semillaDeHabito(habito));
  });
});

describe('ordenDeRonda', () => {
  test.each([3, 5, 14, 66])(
    'es una permutación de 0 a %i - 1 (cada texto una sola vez)',
    (total) => {
      for (let ronda = 0; ronda < 6; ronda++) {
        const orden = ordenDeRonda(total, 12345, ronda);

        expect([...orden].sort((a, b) => a - b)).toEqual(rango(total));
      }
    },
  );

  test('es determinista: misma semilla y ronda, mismo orden', () => {
    expect(ordenDeRonda(14, 777, 2)).toEqual(ordenDeRonda(14, 777, 2));
  });

  test('semillas distintas dan órdenes distintos', () => {
    expect(ordenDeRonda(14, 1, 0)).not.toEqual(ordenDeRonda(14, 2, 0));
  });

  test('rondas distintas dan órdenes distintos', () => {
    expect(ordenDeRonda(14, 777, 0)).not.toEqual(ordenDeRonda(14, 777, 1));
  });

  test('de verdad mezcla: no es el orden secuencial', () => {
    expect(ordenDeRonda(14, 12345, 0)).not.toEqual(rango(14));
  });

  test('el último de una ronda nunca es el primero de la siguiente', () => {
    for (const total of [3, 5, 14, 66]) {
      for (let semilla = 1; semilla <= 60; semilla++) {
        for (let ronda = 0; ronda < 8; ronda++) {
          const actual = ordenDeRonda(total, semilla, ronda);
          const siguiente = ordenDeRonda(total, semilla, ronda + 1);

          expect(siguiente[0]).not.toBe(actual[total - 1]);
        }
      }
    }
  });

  test('rechaza un total menor que 3, donde no se puede evitar repetir', () => {
    expect(() => ordenDeRonda(2, 1, 0)).toThrow(RangeError);
    expect(() => ordenDeRonda(0, 1, 0)).toThrow(RangeError);
  });

  test('rechaza una ronda negativa', () => {
    expect(() => ordenDeRonda(14, 1, -1)).toThrow(RangeError);
  });
});

describe('indiceDelTexto', () => {
  test.each([3, 14])(
    'en cada ronda de %i posiciones aparece cada texto exactamente una vez',
    (total) => {
      for (let ronda = 0; ronda < 4; ronda++) {
        const indices = rango(total).map((i) =>
          indiceDelTexto(ronda * total + i + 1, total, 4242),
        );

        expect([...indices].sort((a, b) => a - b)).toEqual(rango(total));
      }
    },
  );

  test('escenario 11: la posición de hoy nunca repite la de ayer', () => {
    for (const total of [3, 5, 14, 66]) {
      for (let semilla = 1; semilla <= 40; semilla++) {
        for (let posicion = 1; posicion < 300; posicion++) {
          expect(indiceDelTexto(posicion + 1, total, semilla)).not.toBe(
            indiceDelTexto(posicion, total, semilla),
          );
        }
      }
    }
  });

  test('la misma posición da siempre el mismo texto (releer hoy, mismo texto)', () => {
    expect(indiceDelTexto(9, 14, 99)).toBe(indiceDelTexto(9, 14, 99));
  });

  test('personas distintas (semillas distintas) no siguen el mismo orden', () => {
    const orden = (semilla: number) =>
      rango(14).map((i) => indiceDelTexto(i + 1, 14, semilla));

    expect(orden(1)).not.toEqual(orden(2));
  });

  test('el índice siempre cae dentro del banco', () => {
    for (let posicion = 1; posicion <= 66; posicion++) {
      const indice = indiceDelTexto(posicion, 14, 5);

      expect(indice).toBeGreaterThanOrEqual(0);
      expect(indice).toBeLessThan(14);
    }
  });

  test('rechaza una posición menor que 1', () => {
    expect(() => indiceDelTexto(0, 14, 1)).toThrow(RangeError);
  });
});
