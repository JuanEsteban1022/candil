// Tests del contenido de muestra de HU-002 (b). Fuente: specs/HU-002/spec.md (R15 y R16).
// Comprueba la estructura, no la redacción: los textos los revisa la persona dueña del producto.

import type { Disciplina } from '../dominio/configurar-habito';
import type { Nivel } from '../dominio/dias-cumplidos';
import { contenidoDelDia } from './contenido-de-muestra';

const DISCIPLINAS: Disciplina[] = ['Oración guiada', 'Lectura de un Salmo'];
const NIVELES: Nivel[] = ['15 segundos', '1 minuto', '5 minutos'];

describe('contenidoDelDia (muestra)', () => {
  test.each(DISCIPLINAS)(
    'R16: hay un texto para cada nivel de los 3 días de %s',
    (disciplina) => {
      for (const dia of [1, 2, 3]) {
        for (const nivel of NIVELES) {
          const { texto } = contenidoDelDia(disciplina, nivel, dia);
          expect(texto.trim().length).toBeGreaterThan(0);
        }
      }
    },
  );

  test.each(DISCIPLINAS)(
    'el nivel más largo trae más texto que el más corto (%s)',
    (disciplina) => {
      for (const dia of [1, 2, 3]) {
        const corto = contenidoDelDia(disciplina, '15 segundos', dia).texto;
        const medio = contenidoDelDia(disciplina, '1 minuto', dia).texto;
        const largo = contenidoDelDia(disciplina, '5 minutos', dia).texto;

        expect(corto.length).toBeLessThan(medio.length);
        expect(medio.length).toBeLessThan(largo.length);
      }
    },
  );

  test('cada día de muestra tiene un texto distinto', () => {
    const textos = [1, 2, 3].map(
      (dia) => contenidoDelDia('Oración guiada', '1 minuto', dia).texto,
    );

    expect(new Set(textos).size).toBe(3);
  });

  test('las dos disciplinas tienen textos distintos', () => {
    expect(contenidoDelDia('Oración guiada', '1 minuto', 1).texto).not.toBe(
      contenidoDelDia('Lectura de un Salmo', '1 minuto', 1).texto,
    );
  });

  test('R16: pasado el día 3 la muestra se repite en ciclo (el día 4 usa el texto del día 1)', () => {
    for (const disciplina of DISCIPLINAS) {
      for (const nivel of NIVELES) {
        expect(contenidoDelDia(disciplina, nivel, 4).texto).toBe(
          contenidoDelDia(disciplina, nivel, 1).texto,
        );
        expect(contenidoDelDia(disciplina, nivel, 6).texto).toBe(
          contenidoDelDia(disciplina, nivel, 3).texto,
        );
      }
    }
  });

  test('siempre devuelve un texto, también en el día 66', () => {
    expect(contenidoDelDia('Lectura de un Salmo', '5 minutos', 66).texto.length).toBeGreaterThan(0);
  });
});
