// Validación del contenido real de los 66 días. Fuente: specs/contenido-real/spec.md.
// Los tests salen de la spec: no se cambian para que pasen.

import { contenidoRealDeEjemplo } from '../pruebas/contenido-real-de-ejemplo';
import type { ArchivoCrudo } from '../pruebas/contenido-real-de-ejemplo';
import { TOTAL_DIAS_CICLO } from './ciclo';
import {
  DIAS_DEL_CONTENIDO,
  bancoDeContenidoReal,
  informeDeContenido,
  validarContenidoReal,
} from './contenido-real';

const SALMOS = 1;
const ORACION = 0;

function con(cambio: (archivos: ArchivoCrudo[]) => void): ArchivoCrudo[] {
  const archivos = contenidoRealDeEjemplo();
  cambio(archivos);
  return archivos;
}

const codigos = (problemas: { codigo: string }[]) => problemas.map((p) => p.codigo);

test('los días del contenido real son los del ciclo', () => {
  expect(DIAS_DEL_CONTENIDO).toBe(TOTAL_DIAS_CICLO);
});

describe('validarContenidoReal', () => {
  test('el contenido de ejemplo completo y revisado no tiene errores ni avisos', () => {
    const r = validarContenidoReal(contenidoRealDeEjemplo());

    expect(r.errores).toEqual([]);
    expect(r.avisos).toEqual([]);
  });

  describe('R4 · estructura', () => {
    test.each([null, undefined, 'texto', 42, {}])(
      'un dato que no es una lista (%p) no lanza',
      (dato) => {
        const r = validarContenidoReal(dato);

        expect(codigos(r.errores)).toContain('ESTRUCTURA_INVALIDA');
      },
    );

    test('un archivo con forma incorrecta se reporta sin lanzar', () => {
      const r = validarContenidoReal([
        { disciplina: 'Oración guiada', dias: 'no es una lista' },
        5,
      ]);

      expect(codigos(r.errores)).toContain('ESTRUCTURA_INVALIDA');
    });

    test('falta una disciplina', () => {
      const r = validarContenidoReal([contenidoRealDeEjemplo()[ORACION]]);

      expect(r.errores).toContainEqual(
        expect.objectContaining({
          codigo: 'DISCIPLINA_FALTANTE',
          disciplina: 'Lectura de un Salmo',
        }),
      );
    });

    test('una disciplina repetida', () => {
      const [oracion] = contenidoRealDeEjemplo();
      const r = validarContenidoReal([oracion, oracion, contenidoRealDeEjemplo()[SALMOS]]);

      expect(codigos(r.errores)).toContain('DISCIPLINA_REPETIDA');
    });

    test('una disciplina desconocida es un error de estructura', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].disciplina = 'Meditación';
        }),
      );

      expect(codigos(r.errores)).toContain('ESTRUCTURA_INVALIDA');
    });

    test('falta un día', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias = a[ORACION].dias.filter((d) => d.dia !== 30);
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({ codigo: 'DIA_FALTANTE', disciplina: 'Oración guiada', dia: 30 }),
      );
    });

    test('un día repetido', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[9].dia = 9;
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({ codigo: 'DIA_REPETIDO', disciplina: 'Oración guiada', dia: 9 }),
      );
    });

    test.each([0, 67, -1, 2.5])('un día fuera de rango (%p) es un error', (numero) => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[0].dia = numero;
        }),
      );

      expect(r.errores.length).toBeGreaterThan(0);
    });

    test('más de 66 días es un error', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias.push({ ...a[ORACION].dias[0], dia: 67 });
        }),
      );

      expect(r.errores.length).toBeGreaterThan(0);
    });
  });

  describe('R5 · textos completos', () => {
    test.each(['', '   ', '\n\t'])('un texto vacío (%j) indica día y nivel', (vacio) => {
      const r = validarContenidoReal(
        con((a) => {
          a[SALMOS].dias[4].textos['1 minuto'] = vacio;
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({
          codigo: 'TEXTO_VACIO',
          disciplina: 'Lectura de un Salmo',
          dia: 5,
          nivel: '1 minuto',
        }),
      );
    });

    test('un nivel que falta se trata como texto vacío', () => {
      const r = validarContenidoReal(
        con((a) => {
          delete (a[ORACION].dias[0].textos as Record<string, string>)['5 minutos'];
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({ codigo: 'TEXTO_VACIO', dia: 1, nivel: '5 minutos' }),
      );
    });
  });

  describe('R6 · extensión creciente', () => {
    test('el texto de 15 segundos no puede ser tan largo como el de 1 minuto', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[2].textos['15 segundos'] = a[ORACION].dias[2].textos['1 minuto'] + ' más';
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({ codigo: 'NIVEL_NO_CRECE', disciplina: 'Oración guiada', dia: 3 }),
      );
    });

    test('el texto de 1 minuto no puede ser tan largo como el de 5 minutos', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[2].textos['5 minutos'] = a[ORACION].dias[2].textos['1 minuto'];
        }),
      );

      expect(codigos(r.errores)).toContain('NIVEL_NO_CRECE');
    });

    test('no se reporta si un texto está vacío (ya es otro error)', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[2].textos['1 minuto'] = '';
        }),
      );

      expect(codigos(r.errores)).not.toContain('NIVEL_NO_CRECE');
    });
  });

  describe('R7 · sin repetidos', () => {
    test('dos días con el mismo texto en un nivel', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[10].textos['15 segundos'] = a[ORACION].dias[3].textos['15 segundos'];
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({
          codigo: 'TEXTO_REPETIDO',
          disciplina: 'Oración guiada',
          dia: 11,
          nivel: '15 segundos',
        }),
      );
    });

    test('el mismo texto en otra disciplina no cuenta como repetido', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[SALMOS].dias[0].textos['15 segundos'] = a[ORACION].dias[0].textos['15 segundos'];
        }),
      );

      expect(codigos(r.errores)).not.toContain('TEXTO_REPETIDO');
    });

    test('los textos vacíos no cuentan como repetidos entre sí', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[0].textos['15 segundos'] = '';
          a[ORACION].dias[1].textos['15 segundos'] = '';
        }),
      );

      expect(codigos(r.errores)).not.toContain('TEXTO_REPETIDO');
    });
  });

  describe('R8 · sin lenguaje de culpa', () => {
    test.each([
      'No te preocupes si estás atrasado hoy',
      'Mantén tu racha de oración',
      'No perdiste nada, perdiste el día',
      'Si fallaste ayer, vuelve',
      'Esto es tu culpa',
      'Sin castigo ni culpa, pero con un castigo mayor',
      'Quien castiga no entiende',
      'Hoy no cumpliste lo prometido',
      'Aún te falta mucho por orar',
      'Te faltan tres días',
      'Llevas días ATRASADOS',
    ])('rechaza "%s"', (frase) => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[5].textos['5 minutos'] += ` ${frase}`;
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({ codigo: 'LENGUAJE_DE_CULPA', dia: 6, nivel: '5 minutos' }),
      );
    });

    test.each([
      'Ven sin culpa y sin prisa',
      'Descansa, sin castigo alguno',
      'Hoy empiezas de nuevo, sin culpa',
    ])('acepta la expresión de gracia "%s"', (frase) => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[5].textos['5 minutos'] += ` ${frase}`;
        }),
      );

      expect(codigos(r.errores)).not.toContain('LENGUAJE_DE_CULPA');
    });

    test('no confunde palabras que solo contienen una marca ("racha" dentro de otra palabra)', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[5].textos['5 minutos'] += ' brachas frachamos';
        }),
      );

      expect(codigos(r.errores)).not.toContain('LENGUAJE_DE_CULPA');
    });
  });

  describe('R9 · sin marcadores pendientes', () => {
    test.each([
      'TODO revisar',
      'xxx',
      'PENDIENTE de escribir',
      'Lorem ipsum dolor',
      'texto [...] aquí',
      'texto […] aquí',
      'cita [ ]',
    ])('rechaza "%s"', (marca) => {
      const r = validarContenidoReal(
        con((a) => {
          a[SALMOS].dias[7].textos['1 minuto'] += ` ${marca}`;
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({ codigo: 'MARCADOR_PENDIENTE', dia: 8, nivel: '1 minuto' }),
      );
    });

    test('una palabra normal como "todos" no es un marcador', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[SALMOS].dias[7].textos['1 minuto'] += ' todos y todo pendientes';
        }),
      );

      expect(codigos(r.errores)).not.toContain('MARCADOR_PENDIENTE');
    });
  });

  describe('R10 · citas de los Salmos', () => {
    test.each(['Salmo 23', 'Salmo 23:1', 'Salmo 23:1-6', 'Salmo 150', 'Salmo 1:1-2'])(
      'acepta "%s"',
      (referencia) => {
        const r = validarContenidoReal(
          con((a) => {
            a[SALMOS].dias[0].referencia = referencia;
          }),
        );

        expect(codigos(r.errores)).not.toContain('REFERENCIA_INVALIDA');
      },
    );

    test.each([undefined, '', '   '])(
      'una cita faltante (%p) es REFERENCIA_FALTANTE',
      (referencia) => {
        const r = validarContenidoReal(
          con((a) => {
            a[SALMOS].dias[2].referencia = referencia;
          }),
        );

        expect(r.errores).toContainEqual(
          expect.objectContaining({
            codigo: 'REFERENCIA_FALTANTE',
            disciplina: 'Lectura de un Salmo',
            dia: 3,
          }),
        );
        expect(codigos(r.errores)).not.toContain('REFERENCIA_INVALIDA');
      },
    );

    test.each([
      'Salmos 23',
      'salmo 23',
      'Salmo 0',
      'Salmo 151',
      'Salmo 23:0',
      'Salmo 23:6-1',
      'Salmo 23:3-3',
      'Salmo 23:1-',
      'Salmo veintitrés',
      'Juan 3:16',
    ])('una cita mal escrita (%p) es REFERENCIA_INVALIDA', (referencia) => {
      const r = validarContenidoReal(
        con((a) => {
          a[SALMOS].dias[2].referencia = referencia;
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({
          codigo: 'REFERENCIA_INVALIDA',
          disciplina: 'Lectura de un Salmo',
          dia: 3,
        }),
      );
    });

    test('la misma referencia en dos días es un error', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[SALMOS].dias[20].referencia = 'Salmo 23:1-3';
          a[SALMOS].dias[22].referencia = 'Salmo 23:1-3';
        }),
      );

      expect(r.errores).toContainEqual(
        expect.objectContaining({ codigo: 'REFERENCIA_REPETIDA', dia: 23 }),
      );
    });

    test('espacios de más no esconden una referencia repetida', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[SALMOS].dias[20].referencia = 'Salmo 23:1-3';
          a[SALMOS].dias[22].referencia = ' Salmo 23:1-3 ';
        }),
      );

      expect(codigos(r.errores)).toContain('REFERENCIA_REPETIDA');
    });

    test('la oración guiada no necesita referencia', () => {
      const r = validarContenidoReal(contenidoRealDeEjemplo());

      expect(r.errores.filter((e) => e.disciplina === 'Oración guiada')).toEqual([]);
    });
  });

  describe('R11 · revisión', () => {
    test.each(['borrador', '', 'aprobado', 'REVISADO'])(
      'el estado "%s" no cuenta como revisado',
      (estado) => {
        const r = validarContenidoReal(
          con((a) => {
            a[ORACION].dias[1].estado = estado;
          }),
        );

        expect(r.errores).toContainEqual(
          expect.objectContaining({ codigo: 'NO_REVISADO', disciplina: 'Oración guiada', dia: 2 }),
        );
      },
    );
  });

  describe('R12 · extensión por nivel (avisos)', () => {
    test.each([
      ['15 segundos', 7, 'LONGITUD_FUERA_DE_RANGO'],
      ['15 segundos', 41, 'LONGITUD_FUERA_DE_RANGO'],
      ['1 minuto', 29, 'LONGITUD_FUERA_DE_RANGO'],
      ['1 minuto', 161, 'LONGITUD_FUERA_DE_RANGO'],
      ['5 minutos', 59, 'LONGITUD_FUERA_DE_RANGO'],
      ['5 minutos', 701, 'LONGITUD_FUERA_DE_RANGO'],
    ] as const)('%s con %i palabras avisa', (nivel, cantidad, codigo) => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[0].textos[nivel] = Array.from(
            { length: cantidad },
            (_, i) => `p${i}`,
          ).join(' ');
        }),
      );

      expect(r.avisos).toContainEqual(
        expect.objectContaining({ codigo, disciplina: 'Oración guiada', dia: 1, nivel }),
      );
    });

    test.each([
      ['15 segundos', 8],
      ['15 segundos', 40],
      ['1 minuto', 30],
      ['1 minuto', 160],
      ['5 minutos', 60],
      ['5 minutos', 700],
    ] as const)('%s con %i palabras (límite) no avisa', (nivel, cantidad) => {
      const r = validarContenidoReal(
        con((a) => {
          a[ORACION].dias[0].textos[nivel] = Array.from(
            { length: cantidad },
            (_, i) => `p${i}`,
          ).join(' ');
        }),
      );

      expect(codigos(r.avisos)).not.toContain('LONGITUD_FUERA_DE_RANGO');
    });

    test('un aviso no impide activar el contenido', () => {
      const archivos = con((a) => {
        a[ORACION].dias[0].textos['15 segundos'] = 'corto';
      });

      expect(validarContenidoReal(archivos).errores.map((e) => e.codigo)).not.toContain(
        'LONGITUD_FUERA_DE_RANGO',
      );
    });
  });

  describe('R13 · mismo Salmo en varios días (aviso)', () => {
    test('dos días con el mismo Salmo y versículos distintos avisan, no fallan', () => {
      const r = validarContenidoReal(
        con((a) => {
          a[SALMOS].dias[0].referencia = 'Salmo 119:1-8';
          a[SALMOS].dias[1].referencia = 'Salmo 119:9-16';
        }),
      );

      expect(r.avisos).toContainEqual(
        expect.objectContaining({ codigo: 'SALMO_REPETIDO', dia: 2 }),
      );
      expect(codigos(r.errores)).not.toContain('REFERENCIA_REPETIDA');
    });
  });

  describe('R14 · avance', () => {
    test('el contenido completo marca 66 de 66 en todo', () => {
      const { avance } = validarContenidoReal(contenidoRealDeEjemplo());

      for (const disciplina of ['Oración guiada', 'Lectura de un Salmo'] as const) {
        expect(avance[disciplina]).toEqual({
          escritos: { '15 segundos': 66, '1 minuto': 66, '5 minutos': 66 },
          revisados: 66,
        });
      }
    });

    test('cuenta solo lo escrito y lo revisado', () => {
      const { avance } = validarContenidoReal(
        con((a) => {
          a[ORACION].dias.slice(12).forEach((d) => {
            d.textos['15 segundos'] = '';
            d.estado = 'borrador';
          });
        }),
      );

      expect(avance['Oración guiada'].escritos['15 segundos']).toBe(12);
      expect(avance['Oración guiada'].escritos['5 minutos']).toBe(66);
      expect(avance['Oración guiada'].revisados).toBe(12);
    });

    test('con datos inválidos el avance es cero', () => {
      const { avance } = validarContenidoReal(null);

      expect(avance['Oración guiada'].revisados).toBe(0);
      expect(avance['Lectura de un Salmo'].escritos['1 minuto']).toBe(0);
    });
  });

  describe('R14 · informe en español', () => {
    test('muestra el avance y el conteo de lo pendiente', () => {
      const informe = informeDeContenido(
        validarContenidoReal(
          con((a) => {
            a[ORACION].dias.slice(10).forEach((d) => {
              d.textos['15 segundos'] = '';
              d.estado = 'borrador';
            });
          }),
        ),
      );

      expect(informe).toContain('Oración guiada');
      expect(informe).toContain('15 segundos: 10/66');
      expect(informe).toContain('Revisados: 10/66');
      expect(informe).toContain('Lectura de un Salmo');
      expect(informe).toMatch(/pendiente/i);
      expect(informe).toMatch(/citas por completar/i);
      expect(informe).toMatch(/no se activa|todavía no/i);
    });

    test('lista los errores que no son "falta escribir o revisar" con su día', () => {
      const informe = informeDeContenido(
        validarContenidoReal(
          con((a) => {
            a[SALMOS].dias[2].referencia = 'Salmo 999';
          }),
        ),
      );

      expect(informe).toContain('Lectura de un Salmo');
      expect(informe).toContain('día 3');
      expect(informe).toContain('REFERENCIA_INVALIDA');
    });

    test('con todo listo dice que el contenido real se activa', () => {
      const informe = informeDeContenido(validarContenidoReal(contenidoRealDeEjemplo()));

      expect(informe).toMatch(/se activa|listo para activarse/i);
      expect(informe).not.toMatch(/no se activa/i);
    });
  });
});

describe('bancoDeContenidoReal', () => {
  test('sin errores devuelve el banco con 66 temas por disciplina y el texto de cada nivel', () => {
    const banco = bancoDeContenidoReal(contenidoRealDeEjemplo());

    expect(banco).not.toBeNull();
    expect(banco?.['Oración guiada']).toHaveLength(66);
    expect(banco?.['Lectura de un Salmo']).toHaveLength(66);
    expect(banco?.['Oración guiada'][4]['1 minuto']).toBe(
      contenidoRealDeEjemplo()[ORACION].dias[4].textos['1 minuto'],
    );
  });

  test('ordena los temas por día aunque el archivo venga desordenado', () => {
    const archivos = con((a) => {
      a[ORACION].dias.reverse();
    });

    const banco = bancoDeContenidoReal(archivos);

    expect(banco?.['Oración guiada'][0]['15 segundos']).toBe(
      contenidoRealDeEjemplo()[ORACION].dias[0].textos['15 segundos'],
    );
  });

  test('recorta los espacios de los extremos de cada texto', () => {
    const archivos = con((a) => {
      a[ORACION].dias[0].textos['15 segundos'] = `  ${a[ORACION].dias[0].textos['15 segundos']}\n`;
    });

    const banco = bancoDeContenidoReal(archivos);

    expect(banco?.['Oración guiada'][0]['15 segundos']).toBe(
      contenidoRealDeEjemplo()[ORACION].dias[0].textos['15 segundos'],
    );
  });

  test.each([
    ['un día sin revisar', (a: ArchivoCrudo[]) => void (a[ORACION].dias[0].estado = 'borrador')],
    ['un texto vacío', (a: ArchivoCrudo[]) => void (a[SALMOS].dias[5].textos['5 minutos'] = '')],
    ['una referencia inválida', (a: ArchivoCrudo[]) => void (a[SALMOS].dias[5].referencia = 'x')],
    ['un día faltante', (a: ArchivoCrudo[]) => void a[ORACION].dias.pop()],
  ])('con %s devuelve null', (_nombre, cambio) => {
    expect(bancoDeContenidoReal(con(cambio))).toBeNull();
  });

  test('con datos inválidos devuelve null sin lanzar', () => {
    expect(bancoDeContenidoReal(null)).toBeNull();
    expect(bancoDeContenidoReal([1, 2, 3])).toBeNull();
  });
});
