// Tests de la fábrica de contenido de HU-002 (b): modo aleatorio y modo secuencial.
// Fuente: specs/HU-002/spec.md (R15, R16, R16b y escenario 11).

import type { BancoDeContenido, TextosDelDia } from '../dominio/contenido';
import { crearContenidoDelDia } from './contenido';

// Banco de prueba: el texto indica el tema y el nivel, p. ej. "O3|1 minuto".
const dias = (prefijo: string, cantidad: number): TextosDelDia[] =>
  Array.from({ length: cantidad }, (_, i) => ({
    '15 segundos': `${prefijo}${i + 1}|15 segundos`,
    '1 minuto': `${prefijo}${i + 1}|1 minuto`,
    '5 minutos': `${prefijo}${i + 1}|5 minutos`,
  }));

const banco = (cantidad: number): BancoDeContenido => ({
  'Oración guiada': dias('O', cantidad),
  'Lectura de un Salmo': dias('S', cantidad),
});

const tema = (texto: string) => texto.split('|')[0];

describe('crearContenidoDelDia · modo secuencial', () => {
  const contenido = crearContenidoDelDia(banco(4), { modo: 'secuencial', semilla: 1 });

  test('la posición n es el tema n', () => {
    expect(contenido('Oración guiada', '15 segundos', 1).texto).toBe('O1|15 segundos');
    expect(contenido('Oración guiada', '1 minuto', 3).texto).toBe('O3|1 minuto');
    expect(contenido('Lectura de un Salmo', '5 minutos', 4).texto).toBe('S4|5 minutos');
  });

  test('si la posición pasa del final del banco, vuelve a empezar', () => {
    expect(tema(contenido('Oración guiada', '1 minuto', 5).texto)).toBe('O1');
    expect(tema(contenido('Oración guiada', '1 minuto', 8).texto)).toBe('O4');
  });

  test('no depende de la semilla', () => {
    const otro = crearContenidoDelDia(banco(4), { modo: 'secuencial', semilla: 999 });

    expect(otro('Oración guiada', '1 minuto', 2).texto).toBe(
      contenido('Oración guiada', '1 minuto', 2).texto,
    );
  });
});

describe('crearContenidoDelDia · modo aleatorio', () => {
  const contenido = crearContenidoDelDia(banco(14), { modo: 'aleatorio', semilla: 4242 });

  test('R16: la misma posición da siempre el mismo texto (releer hoy, mismo texto)', () => {
    expect(contenido('Oración guiada', '1 minuto', 9).texto).toBe(
      contenido('Oración guiada', '1 minuto', 9).texto,
    );
  });

  test('R16: la primera ronda recorre los 14 temas sin repetir ninguno', () => {
    const temas = Array.from({ length: 14 }, (_, i) =>
      tema(contenido('Lectura de un Salmo', '1 minuto', i + 1).texto),
    );

    expect(new Set(temas).size).toBe(14);
  });

  test('escenario 11: el texto de hoy no repite el de ayer, en ninguna posición del ciclo', () => {
    for (let semilla = 1; semilla <= 20; semilla++) {
      const c = crearContenidoDelDia(banco(14), { modo: 'aleatorio', semilla });
      for (let posicion = 1; posicion < 66; posicion++) {
        expect(tema(c('Oración guiada', '1 minuto', posicion + 1).texto)).not.toBe(
          tema(c('Oración guiada', '1 minuto', posicion).texto),
        );
      }
    }
  });

  test('R16b: los tres niveles de una posición comparten tema', () => {
    for (let posicion = 1; posicion <= 30; posicion++) {
      const temas = (['15 segundos', '1 minuto', '5 minutos'] as const).map((nivel) =>
        tema(contenido('Oración guiada', nivel, posicion).texto),
      );

      expect(new Set(temas).size).toBe(1);
    }
  });

  test('cada nivel devuelve su propia extensión', () => {
    expect(contenido('Oración guiada', '15 segundos', 1).texto).toMatch(/\|15 segundos$/);
    expect(contenido('Oración guiada', '5 minutos', 1).texto).toMatch(/\|5 minutos$/);
  });

  test('personas distintas (semillas distintas) siguen órdenes distintos', () => {
    const orden = (semilla: number) => {
      const c = crearContenidoDelDia(banco(14), { modo: 'aleatorio', semilla });
      return Array.from({ length: 14 }, (_, i) =>
        tema(c('Oración guiada', '1 minuto', i + 1).texto),
      );
    };

    expect(orden(1)).not.toEqual(orden(2));
  });

  test('funciona hasta el día 66', () => {
    expect(contenido('Lectura de un Salmo', '5 minutos', 66).texto).toMatch(/^S\d+\|5 minutos$/);
  });
});

describe('crearContenidoDelDia · bancos inválidos', () => {
  test('el modo aleatorio exige al menos 3 temas por disciplina', () => {
    expect(() =>
      crearContenidoDelDia(banco(2), { modo: 'aleatorio', semilla: 1 }),
    ).toThrow(RangeError);
  });

  test('un banco vacío no es válido en ningún modo', () => {
    expect(() =>
      crearContenidoDelDia(banco(0), { modo: 'secuencial', semilla: 1 }),
    ).toThrow(RangeError);
  });

  test('el modo secuencial acepta bancos de menos de 3 temas', () => {
    expect(() =>
      crearContenidoDelDia(banco(1), { modo: 'secuencial', semilla: 1 }),
    ).not.toThrow();
  });
});
