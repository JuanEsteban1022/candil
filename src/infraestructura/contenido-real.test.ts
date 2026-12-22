// Los archivos de contenido real incluidos en el repositorio (R1 a R3 de specs/contenido-real).
// No exige que estén completos: eso lo decide la activación. Exige que lo que haya esté bien.

import { validarContenidoReal } from '../dominio/contenido-real';
import { ARCHIVOS_DE_CONTENIDO_REAL } from './contenido-real';

const PENDIENTES = ['TEXTO_VACIO', 'REFERENCIA_FALTANTE', 'NO_REVISADO'];

describe('contenido real del repositorio', () => {
  const resultado = validarContenidoReal(ARCHIVOS_DE_CONTENIDO_REAL);

  test('R1: hay un archivo por disciplina', () => {
    expect(ARCHIVOS_DE_CONTENIDO_REAL).toHaveLength(2);
    const disciplinas = (ARCHIVOS_DE_CONTENIDO_REAL as { disciplina: string }[]).map(
      (a) => a.disciplina,
    );
    expect(disciplinas.sort()).toEqual(['Lectura de un Salmo', 'Oración guiada']);
  });

  test('R2 y R3: cada disciplina tiene los 66 días, del 1 al 66', () => {
    for (const archivo of ARCHIVOS_DE_CONTENIDO_REAL as { dias: { dia: number }[] }[]) {
      expect(archivo.dias.map((d) => d.dia)).toEqual(Array.from({ length: 66 }, (_, i) => i + 1));
    }
  });

  test('los Salmos indican la edición Reina-Valera 1909', () => {
    const salmos = (ARCHIVOS_DE_CONTENIDO_REAL as { disciplina: string; edicion?: string }[]).find(
      (a) => a.disciplina === 'Lectura de un Salmo',
    );

    expect(salmos?.edicion).toBe('Reina-Valera 1909');
  });

  test('lo que ya está escrito no tiene errores: solo queda lo pendiente', () => {
    const otros = resultado.errores.filter((e) => !PENDIENTES.includes(e.codigo));

    expect(otros).toEqual([]);
  });

  test('lo que ya está escrito no tiene avisos de extensión ni de Salmos repetidos', () => {
    expect(resultado.avisos).toEqual([]);
  });
});
