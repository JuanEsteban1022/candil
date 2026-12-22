// Tests del banco de contenido de muestra de HU-002 (b). Fuente: specs/HU-002/spec.md (R15, R16 y R16b).
// Comprueba la estructura, no la redacción: los textos los revisa la persona dueña del producto.

import type { Disciplina } from '../dominio/configurar-habito';
import type { Nivel } from '../dominio/dias-cumplidos';
import { crearContenidoDelDia } from './contenido';
import { BANCO_DE_MUESTRA } from './contenido-de-muestra';

const DISCIPLINAS: Disciplina[] = ['Oración guiada', 'Lectura de un Salmo'];
const NIVELES: Nivel[] = ['15 segundos', '1 minuto', '5 minutos'];

describe('BANCO_DE_MUESTRA', () => {
  test.each(DISCIPLINAS)('R16: %s tiene 14 temas', (disciplina) => {
    expect(BANCO_DE_MUESTRA[disciplina]).toHaveLength(14);
  });

  test.each(DISCIPLINAS)('cada tema de %s tiene un texto para cada nivel', (disciplina) => {
    for (const tema of BANCO_DE_MUESTRA[disciplina]) {
      for (const nivel of NIVELES) {
        expect(tema[nivel].trim().length).toBeGreaterThan(0);
      }
    }
  });

  test.each(DISCIPLINAS)(
    'el nivel más largo trae más texto que el más corto (%s)',
    (disciplina) => {
      for (const tema of BANCO_DE_MUESTRA[disciplina]) {
        expect(tema['15 segundos'].length).toBeLessThan(tema['1 minuto'].length);
        expect(tema['1 minuto'].length).toBeLessThan(tema['5 minutos'].length);
      }
    },
  );

  test.each(DISCIPLINAS)('no hay textos repetidos entre los temas de %s', (disciplina) => {
    for (const nivel of NIVELES) {
      const textos = BANCO_DE_MUESTRA[disciplina].map((tema) => tema[nivel]);
      expect(new Set(textos).size).toBe(textos.length);
    }
  });

  test('las dos disciplinas tienen textos distintos', () => {
    expect(BANCO_DE_MUESTRA['Oración guiada'][0]['1 minuto']).not.toBe(
      BANCO_DE_MUESTRA['Lectura de un Salmo'][0]['1 minuto'],
    );
  });

  test('cada texto de Salmo cita su referencia', () => {
    for (const tema of BANCO_DE_MUESTRA['Lectura de un Salmo']) {
      for (const nivel of NIVELES) {
        expect(tema[nivel]).toMatch(/Salmo \d+/);
      }
    }
  });

  test('el nivel de 5 minutos de cada oración guiada es una guía de 5 pasos', () => {
    for (const tema of BANCO_DE_MUESTRA['Oración guiada']) {
      const texto = tema['5 minutos'];
      for (const paso of ['1. ', '2. ', '3. ', '4. ', '5. ']) {
        expect(texto).toContain(paso);
      }
    }
  });

  test('tono de gracia: ningún texto exige ni reprocha', () => {
    for (const disciplina of DISCIPLINAS) {
      for (const tema of BANCO_DE_MUESTRA[disciplina]) {
        for (const nivel of NIVELES) {
          expect(tema[nivel]).not.toMatch(/debes|tienes que|deberías|fallaste|castigo/i);
        }
      }
    }
  });

  test('sirve para el modo aleatorio de la fábrica: cada persona recorre los 14 temas sin repetir', () => {
    const contenido = crearContenidoDelDia(BANCO_DE_MUESTRA, {
      modo: 'aleatorio',
      semilla: 2027,
    });
    const primeraRonda = Array.from(
      { length: 14 },
      (_, i) => contenido('Lectura de un Salmo', '15 segundos', i + 1).texto,
    );

    expect(new Set(primeraRonda).size).toBe(14);
  });
});
