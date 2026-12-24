// Versículos incluidos en la app, uno por versión (specs/version-biblica, parte b; ADR-0004).

import { VERSIONES_BIBLICAS } from '../dominio/version-biblica';
import {
  VERSIONES_INCLUIDAS,
  pasajeDe,
  versionesConTexto,
  versionesDisponibles,
} from './versiculos';

const FORMATO_CITA = /^Salmo (\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/;

describe('versiones incluidas', () => {
  test('la Reina-Valera 1909 está incluida', () => {
    expect(VERSIONES_INCLUIDAS.map((v) => v.version)).toContain('rvr09');
  });

  test('cada versión incluida está en el catálogo del dominio y no se repite', () => {
    const ids = VERSIONES_INCLUIDAS.map((v) => v.version);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(VERSIONES_BIBLICAS.map((v) => v.id)).toContain(id);
    }
  });

  test('las versiones disponibles son las del catálogo que están incluidas', () => {
    const disponibles = versionesDisponibles();
    expect(disponibles.map((v) => v.id)).toEqual(
      VERSIONES_BIBLICAS.filter((v) => VERSIONES_INCLUIDAS.some((i) => i.version === v.id)).map(
        (v) => v.id,
      ),
    );
    expect(disponibles[0].nombre).toBe('Reina-Valera 1909');
  });
});

describe('versionesConTexto', () => {
  test('trae cada versión incluida con su nombre del catálogo y todos sus pasajes', () => {
    const versiones = versionesConTexto();

    expect(versiones.map((v) => v.id)).toEqual(VERSIONES_INCLUIDAS.map((v) => v.version));
    const rvr09 = versiones.find((v) => v.id === 'rvr09');
    expect(rvr09?.nombre).toBe('Reina-Valera 1909');
    expect(Object.keys(rvr09?.pasajes ?? {})).toHaveLength(66);
  });
});

describe('pasajeDe', () => {
  test('devuelve los versículos de la cita, numerados, con sus líneas', () => {
    const pasaje = pasajeDe('rvr09', 'Salmo 23:1-3');

    expect(pasaje?.map((v) => v.n)).toEqual([1, 2, 3]);
    expect(pasaje?.[0].lineas).toEqual(['Jehová es mi pastor; nada me faltará.']);
    expect(pasaje?.[1].lineas).toHaveLength(2);
  });

  test('una cita de un solo versículo', () => {
    expect(pasajeDe('rvr09', 'Salmo 119:105')?.map((v) => v.n)).toEqual([105]);
  });

  test('una cita o una versión que no existen no devuelven nada', () => {
    expect(pasajeDe('rvr09', 'Salmo 23:4-6')).toBeUndefined();
    expect(pasajeDe('rvr09', 'Salmo 999')).toBeUndefined();
    expect(pasajeDe('desconocida', 'Salmo 23:1-3')).toBeUndefined();
  });
});

describe.each(VERSIONES_INCLUIDAS.map((v) => [v.version, v] as const))(
  'datos de la versión %s',
  (_id, archivo) => {
    const citas = Object.keys(archivo.pasajes);

    test('trae los 66 pasajes de la lista aprobada de Salmos', () => {
      expect(citas).toHaveLength(66);
    });

    test.each(citas)('%s: la cita tiene formato y los versículos coinciden con ella', (cita) => {
      const partes = FORMATO_CITA.exec(cita);
      expect(partes).not.toBeNull();
      const desde = Number(partes?.[2]);
      const hasta = Number(partes?.[3] ?? partes?.[2]);
      const esperados = Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);

      expect(archivo.pasajes[cita].map((v) => v.n)).toEqual(esperados);
    });

    test('ningún versículo está vacío ni trae marcas de la fuente', () => {
      for (const [cita, versiculos] of Object.entries(archivo.pasajes)) {
        for (const versiculo of versiculos) {
          expect(versiculo.lineas.length).toBeGreaterThan(0);
          for (const linea of versiculo.lineas) {
            expect({ cita, linea: linea.trim() }).toEqual({ cita, linea });
            expect(linea).not.toBe('');
            expect(linea).not.toMatch(/[[\]]|\s{2,}/);
          }
        }
      }
    });
  },
);

describe('ortografía actual de la Reina-Valera 1909', () => {
  const texto = JSON.stringify(VERSIONES_INCLUIDAS.find((v) => v.version === 'rvr09'));

  test('no quedan formas antiguas de la ortografía de 1909', () => {
    expect(texto).not.toMatch(/(?<![\p{L}])á(?![\p{L}])/u);
    expect(texto).not.toMatch(/(?<![\p{L}])(oir|fué|fuí|aquéllos|éstos)(?![\p{L}])/u);
    expect(texto).not.toMatch(/JEHOVÁ|ALZARÉ|BENDECIRÉ/);
  });

  test('ninguna palabra queda toda en mayúsculas, salvo el nombre divino "JAH"', () => {
    const versiculos = Object.values(
      VERSIONES_INCLUIDAS.find((v) => v.version === 'rvr09')?.pasajes ?? {},
    ).flat();
    const enMayusculas = versiculos
      .flatMap((v) => v.lineas)
      .flatMap((linea) => linea.match(/(?<![\p{L}])\p{Lu}{2,}(?![\p{L}])/gu) ?? [])
      .filter((palabra) => palabra !== 'JAH');

    expect(enMayusculas).toEqual([]);
  });

  test('"oíd" lleva tilde y "Él" lleva tilde cuando es Dios quien actúa', () => {
    expect(texto).not.toMatch(/(?<![\p{L}])oid(?![\p{L}])/u);
    expect(pasajeDe('rvr09', 'Salmo 66:16-17')?.[0].lineas[0]).toBe('Venid, oíd todos los que teméis a Dios,');
    expect(pasajeDe('rvr09', 'Salmo 147:3-5')?.[0].lineas[0]).toBe('Él sana a los quebrantados de corazón,');
    expect(pasajeDe('rvr09', 'Salmo 100:1-5')?.[2].lineas[1]).toBe('Él nos hizo, y no nosotros a nosotros mismos.');
  });

  test('el artículo "El" sigue sin tilde donde no es un pronombre', () => {
    expect(pasajeDe('rvr09', 'Salmo 91:1-4')?.[0].lineas[0]).toBe('El que habita al abrigo del Altísimo,');
  });

  test('corrige un error de la fuente: Salmo 145:9 dice "misericordias" en plural', () => {
    expect(pasajeDe('rvr09', 'Salmo 145:8-9')?.[1].lineas).toEqual([
      'Bueno es Jehová para con todos;',
      'Y sus misericordias sobre todas sus obras.',
    ]);
    expect(texto).not.toContain('sus misericordia sobre');
  });

  test('conserva el nombre "Jehová"', () => {
    expect(texto).toContain('Jehová');
  });
});
