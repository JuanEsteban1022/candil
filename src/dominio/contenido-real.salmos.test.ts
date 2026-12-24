// El molde de los Salmos del contenido real (specs/contenido-real, R18 a R21; ADR-0004).
// Los textos llevan un marcador donde la app inserta el versículo de la versión elegida.

import {
  CITAS_DE_EJEMPLO,
  contenidoRealDeEjemplo,
  versionDeEjemplo,
} from '../pruebas/contenido-real-de-ejemplo';
import type { ArchivoCrudo } from '../pruebas/contenido-real-de-ejemplo';
import {
  bancoDeContenidoReal,
  componerTextoDeSalmo,
  informeDeContenido,
  validarContenidoReal,
} from './contenido-real';

const ORACION = 0;
const SALMOS = 1;

function con(cambio: (archivos: ArchivoCrudo[]) => void): ArchivoCrudo[] {
  const archivos = contenidoRealDeEjemplo();
  cambio(archivos);
  return archivos;
}

const codigos = (problemas: { codigo: string }[]) => problemas.map((p) => p.codigo);
const palabrasSueltas = (cantidad: number) =>
  Array.from({ length: cantidad }, (_, i) => `palabra${i}`).join(' ');

describe('R18 · marcadores de los Salmos', () => {
  test('el contenido de ejemplo, con sus marcadores, no tiene errores ni avisos', () => {
    const r = validarContenidoReal(contenidoRealDeEjemplo());

    expect(r.errores).toEqual([]);
    expect(r.avisos).toEqual([]);
  });

  test('un texto de Salmo sin marcador es un error', () => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[2].textos['1 minuto'] = palabrasSueltas(50);
      }),
    );

    expect(r.errores).toContainEqual(
      expect.objectContaining({
        codigo: 'MARCADOR_DE_VERSICULO',
        disciplina: 'Lectura de un Salmo',
        dia: 3,
        nivel: '1 minuto',
      }),
    );
  });

  test.each([
    ['15 segundos', '{{pasaje}}'],
    ['1 minuto', '{{versiculo}}'],
    ['5 minutos', '{{versiculo}}'],
  ] as const)('el marcador equivocado en %s (%s) es un error', (nivel, marcador) => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[4].textos[nivel] = `${palabrasSueltas(60)} ${marcador}`;
      }),
    );

    expect(r.errores).toContainEqual(
      expect.objectContaining({ codigo: 'MARCADOR_DE_VERSICULO', dia: 5, nivel }),
    );
  });

  test('un marcador repetido o desconocido es un error', () => {
    const repetido = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].textos['1 minuto'] = `${palabrasSueltas(50)} {{pasaje}} {{pasaje}}`;
      }),
    );
    const desconocido = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].textos['1 minuto'] = `${palabrasSueltas(50)} {{pasaje}} {{otro}}`;
      }),
    );

    expect(codigos(repetido.errores)).toContain('MARCADOR_DE_VERSICULO');
    expect(codigos(desconocido.errores)).toContain('MARCADOR_DE_VERSICULO');
  });

  test('un texto que es solo el marcador cuenta como vacío y no como escrito', () => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].textos['15 segundos'] = '{{versiculo}}';
      }),
    );

    expect(r.errores).toContainEqual(
      expect.objectContaining({ codigo: 'TEXTO_VACIO', dia: 1, nivel: '15 segundos' }),
    );
    expect(r.avance['Lectura de un Salmo'].escritos['15 segundos']).toBe(65);
  });

  test('Oración guiada no lleva marcadores', () => {
    const r = validarContenidoReal(
      con((a) => {
        a[ORACION].dias[0].textos['1 minuto'] += ' {{pasaje}}';
      }),
    );

    expect(r.errores).toContainEqual(
      expect.objectContaining({
        codigo: 'MARCADOR_DE_VERSICULO',
        disciplina: 'Oración guiada',
        dia: 1,
      }),
    );
  });

  test('los marcadores no cuentan como palabras', () => {
    const justoEnElLimite = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].textos['15 segundos'] = `${palabrasSueltas(40)} {{versiculo}}`;
        a[SALMOS].dias[0].textos['1 minuto'] = `${palabrasSueltas(41)} {{pasaje}}`;
      }),
    );
    const sobrepasa = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].textos['15 segundos'] = `${palabrasSueltas(41)} {{versiculo}}`;
      }),
    );

    expect(justoEnElLimite.avisos).toEqual([]);
    expect(codigos(sobrepasa.avisos)).toContain('LONGITUD_FUERA_DE_RANGO');
  });

  test('la extensión creciente se mide sin los marcadores', () => {
    const r = validarContenidoReal(
      con((a) => {
        // Con marcador el de 15 segundos mide 13 más (43) y el de 1 minuto 10 más (50), pero sin
        // marcador el de 15 segundos (30) y el de 1 minuto (40) crecen igual: no es error.
        a[SALMOS].dias[0].textos['15 segundos'] = `${'a'.repeat(30)} {{versiculo}}`;
        a[SALMOS].dias[0].textos['1 minuto'] = `${'b'.repeat(40)} {{pasaje}}`;
        a[SALMOS].dias[0].textos['5 minutos'] = `${'c'.repeat(100)} {{pasaje}}`;
      }),
    );
    const noCrece = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].textos['15 segundos'] = `${'a'.repeat(45)} {{versiculo}}`;
        a[SALMOS].dias[0].textos['1 minuto'] = `${'b'.repeat(40)} {{pasaje}}`;
      }),
    );

    expect(codigos(r.errores)).not.toContain('NIVEL_NO_CRECE');
    expect(codigos(noCrece.errores)).toContain('NIVEL_NO_CRECE');
  });

  test('el lenguaje de culpa se busca solo en lo que escribe el autor', () => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].textos['1 minuto'] = `${palabrasSueltas(50)} fallaste {{pasaje}}`;
      }),
    );

    expect(r.errores).toContainEqual(
      expect.objectContaining({ codigo: 'LENGUAJE_DE_CULPA', dia: 1, nivel: '1 minuto' }),
    );
  });
});

describe('R19 · versículo clave', () => {
  test('con la cita puesta, falta el versículo clave: es una cita por completar', () => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].versiculoClave = null;
        delete a[SALMOS].dias[1].versiculoClave;
      }),
    );

    expect(r.errores).toContainEqual(
      expect.objectContaining({ codigo: 'VERSICULO_CLAVE_FALTANTE', dia: 1 }),
    );
    expect(r.errores).toContainEqual(
      expect.objectContaining({ codigo: 'VERSICULO_CLAVE_FALTANTE', dia: 2 }),
    );
    expect(informeDeContenido(r)).toContain('2 citas por completar');
  });

  test('sin cita no se pide el versículo clave: solo falta la cita', () => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].referencia = '';
        a[SALMOS].dias[0].versiculoClave = null;
      }),
    );

    expect(codigos(r.errores)).toContain('REFERENCIA_FALTANTE');
    expect(codigos(r.errores)).not.toContain('VERSICULO_CLAVE_FALTANTE');
  });

  test.each([
    ['Salmo 23:1-3', 4],
    ['Salmo 23:1-3', 0],
    ['Salmo 23:1-3', 1.5],
    ['Salmo 119:105', 104],
  ])('%s con la clave %p fuera de la cita es un error', (referencia, clave) => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].referencia = referencia;
        a[SALMOS].dias[0].versiculoClave = clave;
      }),
    );

    expect(r.errores).toContainEqual(
      expect.objectContaining({ codigo: 'VERSICULO_CLAVE_INVALIDO', dia: 1 }),
    );
  });

  test('una clave que no es un número es un error', () => {
    const r = validarContenidoReal(
      con((a) => {
        (a[SALMOS].dias[0] as unknown as { versiculoClave: unknown }).versiculoClave = '1';
      }),
    );

    expect(codigos(r.errores)).toContain('VERSICULO_CLAVE_INVALIDO');
  });

  // Citas que no están entre las 66 del ejemplo, para que no se repitan con ninguna.
  test.each([
    ['Salmo 150:1-3', 1],
    ['Salmo 150:1-3', 3],
    ['Salmo 119:106', 106],
    ['Salmo 51', 7],
  ])('%s con la clave %p es válido', (referencia, clave) => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].referencia = referencia;
        a[SALMOS].dias[0].versiculoClave = clave;
      }),
    );

    expect(codigos(r.errores)).not.toContain('VERSICULO_CLAVE_INVALIDO');
    expect(codigos(r.errores)).not.toContain('VERSICULO_CLAVE_FALTANTE');
  });

  test('Oración guiada no pide versículo clave', () => {
    const r = validarContenidoReal(contenidoRealDeEjemplo());

    expect(codigos(r.errores)).not.toContain('VERSICULO_CLAVE_FALTANTE');
  });
});

describe('R20 · la cita existe en cada versión incluida', () => {
  const citas = (...faltantes: string[]) => CITAS_DE_EJEMPLO.filter((c) => !faltantes.includes(c));

  test('si todas las versiones traen todas las citas, no hay error', () => {
    const r = validarContenidoReal(contenidoRealDeEjemplo(), {
      versiones: [
        { id: 'rvr09', citas },
        { id: 'otra', citas },
      ].map((v) => ({ id: v.id, citas: v.citas() })),
    });

    expect(r.errores).toEqual([]);
  });

  test('una cita que falta en alguna versión es un error que nombra la versión', () => {
    const r = validarContenidoReal(contenidoRealDeEjemplo(), {
      versiones: [
        { id: 'rvr09', citas: citas() },
        { id: 'otra', citas: citas(CITAS_DE_EJEMPLO[9]) },
      ],
    });

    expect(r.errores).toContainEqual(
      expect.objectContaining({ codigo: 'CITA_SIN_VERSICULOS', dia: 10 }),
    );
    expect(r.errores.find((e) => e.codigo === 'CITA_SIN_VERSICULOS')?.mensaje).toContain('otra');
    expect(r.errores.filter((e) => e.codigo === 'CITA_SIN_VERSICULOS')).toHaveLength(1);
  });

  test('sin versiones no se comprueba (la validación de siempre)', () => {
    const r = validarContenidoReal(
      con((a) => {
        a[SALMOS].dias[0].referencia = 'Salmo 150:1-3';
        a[SALMOS].dias[0].versiculoClave = 1;
      }),
    );

    expect(codigos(r.errores)).not.toContain('CITA_SIN_VERSICULOS');
  });
});

describe('R21 · componer el texto del Salmo', () => {
  const pasaje = [
    { n: 1, lineas: ['Jehová es mi pastor;', 'nada me faltará.'] },
    { n: 2, lineas: ['En lugares de delicados pastos me hará yacer.'] },
    { n: 3, lineas: ['Confortará mi alma.'] },
  ];
  const datos = {
    referencia: 'Salmo 23:1-3',
    versiculoClave: 2,
    pasaje,
    nombreVersion: 'Reina-Valera 1909',
  };

  test('{{pasaje}} pone todos los versículos, sin números, y la cita al pie', () => {
    expect(componerTextoDeSalmo('Lee despacio.\n\n{{pasaje}}\n\nAmén.', datos)).toBe(
      [
        'Lee despacio.',
        '',
        'Jehová es mi pastor;',
        'nada me faltará.',
        'En lugares de delicados pastos me hará yacer.',
        'Confortará mi alma.',
        '',
        'Salmo 23:1-3 · Reina-Valera 1909',
        '',
        'Amén.',
      ].join('\n'),
    );
  });

  test('{{versiculo}} pone solo el versículo clave, con su propia cita', () => {
    expect(componerTextoDeSalmo('{{versiculo}}\n\nQuédate con esto.', datos)).toBe(
      [
        'En lugares de delicados pastos me hará yacer.',
        '',
        'Salmo 23:2 · Reina-Valera 1909',
        '',
        'Quédate con esto.',
      ].join('\n'),
    );
  });

  test('si el versículo clave no está en el pasaje, usa el primero', () => {
    expect(componerTextoDeSalmo('{{versiculo}}', { ...datos, versiculoClave: 9 })).toBe(
      'Jehová es mi pastor;\nnada me faltará.\n\nSalmo 23:1 · Reina-Valera 1909',
    );
  });

  test('un texto sin marcador queda igual', () => {
    expect(componerTextoDeSalmo('Solo una invitación.', datos)).toBe('Solo una invitación.');
  });

  test('los símbolos especiales del versículo no se interpretan', () => {
    const raro = [{ n: 1, lineas: ['precio $& y $1 y $$'] }];

    expect(
      componerTextoDeSalmo('{{pasaje}}', { ...datos, referencia: 'Salmo 1:1', pasaje: raro }),
    ).toBe('precio $& y $1 y $$\n\nSalmo 1:1 · Reina-Valera 1909');
  });
});

describe('R21 · el banco compone el texto con la versión elegida', () => {
  const rvr = versionDeEjemplo('rvr09', 'Reina-Valera 1909');
  const otra = versionDeEjemplo('otra', 'Otra versión');

  test('cada texto de Salmo trae los versículos de la versión y ya no el marcador', () => {
    const banco = bancoDeContenidoReal(contenidoRealDeEjemplo(), {
      versiones: [rvr, otra],
      version: 'otra',
    });
    const dia1 = banco?.['Lectura de un Salmo'][0];
    const primero = CITAS_DE_EJEMPLO[0];
    const verso = Number(/:(\d+)/.exec(primero)?.[1]);

    expect(dia1?.['15 segundos']).toContain(`otra verso ${verso}`);
    expect(dia1?.['15 segundos']).toContain(`Salmo ${/Salmo (\d+)/.exec(primero)?.[1]}:${verso} · Otra versión`);
    expect(dia1?.['1 minuto']).toContain(`${primero} · Otra versión`);
    for (const nivel of ['15 segundos', '1 minuto', '5 minutos'] as const) {
      expect(dia1?.[nivel]).not.toContain('{{');
    }
  });

  test('cambiar la versión cambia solo el texto bíblico: lo del autor es lo mismo', () => {
    const enRvr = bancoDeContenidoReal(contenidoRealDeEjemplo(), { versiones: [rvr, otra], version: 'rvr09' });
    const enOtra = bancoDeContenidoReal(contenidoRealDeEjemplo(), { versiones: [rvr, otra], version: 'otra' });
    // Lo que escribió el autor (el texto sin el marcador) abre los dos textos por igual.
    const autor = contenidoRealDeEjemplo()[SALMOS].dias[6].textos['5 minutos'].replace('{{pasaje}}', '');

    expect(enRvr!['Lectura de un Salmo'][6]['5 minutos'].startsWith(autor)).toBe(true);
    expect(enOtra!['Lectura de un Salmo'][6]['5 minutos'].startsWith(autor)).toBe(true);
    expect(enRvr!['Lectura de un Salmo'][6]['5 minutos']).not.toBe(
      enOtra!['Lectura de un Salmo'][6]['5 minutos'],
    );
  });

  test('Oración guiada queda igual, sin tocar', () => {
    const banco = bancoDeContenidoReal(contenidoRealDeEjemplo(), { versiones: [rvr], version: 'rvr09' });

    expect(banco?.['Oración guiada'][0]['1 minuto']).toBe(
      contenidoRealDeEjemplo()[ORACION].dias[0].textos['1 minuto'].trim(),
    );
  });

  test('si falta una cita en alguna versión, no hay banco (no se activa)', () => {
    const incompleta = {
      ...otra,
      pasajes: Object.fromEntries(Object.entries(otra.pasajes).slice(1)),
    };

    expect(
      bancoDeContenidoReal(contenidoRealDeEjemplo(), { versiones: [rvr, incompleta], version: 'rvr09' }),
    ).toBeNull();
  });

  test('si la versión pedida no está entre las incluidas, usa la primera', () => {
    const banco = bancoDeContenidoReal(contenidoRealDeEjemplo(), {
      versiones: [rvr, otra],
      version: 'no-existe',
    });

    expect(banco?.['Lectura de un Salmo'][0]['1 minuto']).toContain('Reina-Valera 1909');
  });

  test('sin versiones el banco conserva los marcadores (la validación de siempre)', () => {
    const banco = bancoDeContenidoReal(contenidoRealDeEjemplo());

    expect(banco?.['Lectura de un Salmo'][0]['1 minuto']).toContain('{{pasaje}}');
  });
});
