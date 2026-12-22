// Activación del contenido real (R15 a R17 de specs/contenido-real/spec.md): solo se usa cuando
// está completo, válido y revisado; si no, sigue la muestra. Nunca se mezclan.

import type { Habito } from '../dominio/configurar-habito';
import type { Nivel } from '../dominio/dias-cumplidos';
import { semillaDeHabito } from '../dominio/orden-del-contenido';
import { contenidoRealDeEjemplo } from '../pruebas/contenido-real-de-ejemplo';
import type { ArchivoCrudo } from '../pruebas/contenido-real-de-ejemplo';
import { crearContenidoDelDia } from './contenido';
import { BANCO_DE_MUESTRA } from './contenido-de-muestra';
import { crearContenidoActivo } from './contenido-activo';

const NIVELES: Nivel[] = ['15 segundos', '1 minuto', '5 minutos'];
const DISCIPLINAS = ['Oración guiada', 'Lectura de un Salmo'] as const;

const habito = (disciplina: Habito['disciplina']): Habito => ({
  disciplina,
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
});

function conRevisionPendiente(): ArchivoCrudo[] {
  const archivos = contenidoRealDeEjemplo();
  archivos[1].dias[40].estado = 'borrador';
  return archivos;
}

describe('crearContenidoActivo', () => {
  describe.each(DISCIPLINAS)('con el contenido real completo y revisado (%s)', (disciplina) => {
    const indice = disciplina === 'Oración guiada' ? 0 : 1;

    test('R16: el día n del ciclo lee el tema n, en modo secuencial', () => {
      const archivos = contenidoRealDeEjemplo();
      const contenido = crearContenidoActivo(habito(disciplina), archivos);

      for (const dia of [1, 2, 30, 65, 66]) {
        for (const nivel of NIVELES) {
          expect(contenido(disciplina, nivel, dia).texto).toBe(
            archivos[indice].dias[dia - 1].textos[nivel].trim(),
          );
        }
      }
    });

    test('no depende de la semilla del hábito (el orden es el mismo para todas las personas)', () => {
      const archivos = contenidoRealDeEjemplo();
      const otro: Habito = { ...habito(disciplina), fechaOnboarding: '2030-05-05' };

      for (const dia of [1, 17, 66]) {
        expect(crearContenidoActivo(otro, archivos)(disciplina, '1 minuto', dia)).toEqual(
          crearContenidoActivo(habito(disciplina), archivos)(disciplina, '1 minuto', dia),
        );
      }
    });
  });

  describe.each([
    ['sin contenido real (null)', () => null],
    ['con datos inválidos', () => [1, 2, 3]],
    ['con un día sin revisar', conRevisionPendiente],
    [
      'con un texto vacío',
      () => {
        const a = contenidoRealDeEjemplo();
        a[0].dias[3].textos['1 minuto'] = '';
        return a;
      },
    ],
    [
      'con solo una disciplina lista',
      () => {
        const a = contenidoRealDeEjemplo();
        a[0].dias.forEach((d) => (d.estado = 'borrador'));
        return a;
      },
    ],
  ])('%s', (_nombre, archivos) => {
    test.each(DISCIPLINAS)('R15: %s sigue con la muestra, en modo aleatorio', (disciplina) => {
      const h = habito(disciplina);
      const contenido = crearContenidoActivo(h, archivos());
      const muestra = crearContenidoDelDia(BANCO_DE_MUESTRA, {
        modo: 'aleatorio',
        semilla: semillaDeHabito(h),
      });

      for (let dia = 1; dia <= 66; dia++) {
        for (const nivel of NIVELES) {
          expect(contenido(disciplina, nivel, dia)).toEqual(muestra(disciplina, nivel, dia));
        }
      }
    });
  });

  test('nunca mezcla: con la oración lista pero los Salmos pendientes, ambas usan la muestra', () => {
    const archivos = conRevisionPendiente(); // Salmos con un día sin revisar; oración completa
    const contenido = crearContenidoActivo(habito('Oración guiada'), archivos);
    const real = archivos[0].dias[0].textos['15 segundos'].trim();

    for (let dia = 1; dia <= 14; dia++) {
      expect(contenido('Oración guiada', '15 segundos', dia).texto).not.toBe(real);
    }
  });

  test('R17: devuelve siempre una función ContenidoDelDia que da un texto', () => {
    const contenido = crearContenidoActivo(habito('Lectura de un Salmo'), contenidoRealDeEjemplo());

    expect(typeof contenido('Lectura de un Salmo', '5 minutos', 12).texto).toBe('string');
  });
});
