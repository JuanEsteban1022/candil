// Validación estricta de la foto de uso en el servicio (RT-01, sección 4b de la spec).
// Los tests salen de la spec: no se cambian para que pasen.

import type { Habito } from '../../../src/dominio/configurar-habito';
import type { DiaCumplido } from '../../../src/dominio/dias-cumplidos';
import { construirFotoDeUso } from '../../../src/dominio/uso-anonimo';
import { TAMANO_MAXIMO_BYTES, validarFotoDeUso } from './validar-foto';

const HOY = '2027-01-10';
const ID = '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c';

const foto = (cambio: Record<string, unknown> = {}): Record<string, unknown> => ({
  id: ID,
  onboarding: '2027-01-04',
  dias: [
    { fecha: '2027-01-05', nivel: '1 minuto' },
    { fecha: '2027-01-06', nivel: '5 minutos' },
  ],
  version: '1.0.0',
  ...cambio,
});

const codigoDe = (entrada: unknown, hoy = HOY) => {
  const r = validarFotoDeUso(entrada, hoy);
  return r.ok ? 'OK' : r.codigo;
};

describe('validarFotoDeUso', () => {
  test('una foto correcta se acepta y vuelve ordenada por fecha', () => {
    const r = validarFotoDeUso(
      foto({
        dias: [
          { fecha: '2027-01-06', nivel: '5 minutos' },
          { fecha: '2027-01-05', nivel: '1 minuto' },
        ],
      }),
      HOY,
    );

    expect(r).toEqual({
      ok: true,
      foto: {
        id: ID,
        onboarding: '2027-01-04',
        dias: [
          { fecha: '2027-01-05', nivel: '1 minuto' },
          { fecha: '2027-01-06', nivel: '5 minutos' },
        ],
        version: '1.0.0',
      },
    });
  });

  test('una foto sin días cumplidos es válida', () => {
    expect(codigoDe(foto({ dias: [] }))).toBe('OK');
  });

  test('toda foto que construye la app pasa la validación del servicio', () => {
    const habito: Habito = {
      disciplina: 'Lectura de un Salmo',
      ancla: 'Antes de dormir',
      hora: '22:30',
      fechaOnboarding: '2027-01-04',
    };
    const dias: DiaCumplido[] = [
      { fecha: '2027-01-05', nivel: '15 segundos', emocion: 'En paz' },
      { fecha: '2027-01-07', nivel: '5 minutos' },
    ];

    for (const version of ['1.0.0', '2.13.7-beta.1', 'desconocida']) {
      const deLaApp = construirFotoDeUso({ id: ID, habito, dias, version });
      expect(codigoDe(deLaApp)).toBe('OK');
    }
  });

  test('el resultado no comparte referencias con la entrada', () => {
    const entrada = foto();
    const r = validarFotoDeUso(entrada, HOY);

    expect(r.ok).toBe(true);
    if (r.ok) {
      r.foto.dias.push({ fecha: '2027-01-08', nivel: '1 minuto' });
    }
    expect((entrada.dias as unknown[]).length).toBe(2);
  });

  describe('forma', () => {
    test.each([null, undefined, 'texto', 42, true, [], [foto()]])('rechaza %p', (entrada) => {
      expect(codigoDe(entrada)).toBe('FORMA_INVALIDA');
    });

    test.each(['id', 'onboarding', 'dias', 'version'])('rechaza una foto sin "%s"', (campo) => {
      const f = foto();
      delete f[campo];

      expect(codigoDe(f)).toBe('FORMA_INVALIDA');
    });

    test.each([
      ['id', 5],
      ['onboarding', 20270104],
      ['version', 1],
    ])('rechaza "%s" con un tipo equivocado', (campo, valor) => {
      expect(codigoDe(foto({ [campo]: valor }))).toBe('FORMA_INVALIDA');
    });
  });

  describe('campos no permitidos (nada sensible)', () => {
    test.each(['disciplina', 'ancla', 'hora', 'emocion', 'nombre', 'correo'])(
      'rechaza un campo "%s" en la foto',
      (campo) => {
        expect(codigoDe(foto({ [campo]: 'algo' }))).toBe('CAMPO_NO_PERMITIDO');
      },
    );

    test('rechaza una emoción dentro de un día', () => {
      const f = foto({ dias: [{ fecha: '2027-01-05', nivel: '1 minuto', emocion: 'En paz' }] });

      expect(codigoDe(f)).toBe('CAMPO_NO_PERMITIDO');
    });

    test('rechaza cualquier campo extra dentro de un día', () => {
      const f = foto({ dias: [{ fecha: '2027-01-05', nivel: '1 minuto', hora: '22:30' }] });

      expect(codigoDe(f)).toBe('CAMPO_NO_PERMITIDO');
    });

    test('un campo heredado del prototipo no cuenta como campo de más', () => {
      const f = Object.create({ disciplina: 'x' }) as Record<string, unknown>;
      Object.assign(f, foto());

      expect(codigoDe(f)).toBe('OK');
    });
  });

  describe('id', () => {
    test.each([
      '',
      'no-es-un-id',
      '3f2b8a40-5c1d-1e7a-9b6c-1d2e3f4a5b6c', // versión 1
      '3f2b8a40-5c1d-4e7a-1b6c-1d2e3f4a5b6c', // variante inválida
      '3F2B8A40-5C1D-4E7A-9B6C-1D2E3F4A5B6C', // mayúsculas
      '3f2b8a405c1d4e7a9b6c1d2e3f4a5b6c',
      ` ${ID}`,
    ])('rechaza "%s"', (id) => {
      expect(codigoDe(foto({ id }))).toBe('ID_INVALIDO');
    });
  });

  describe('fechas', () => {
    test.each([
      '2027-02-30',
      '2027-13-01',
      '2027-1-1',
      '27-01-04',
      'abc',
      '',
      '2027-01-04T10:00:00Z',
      ' 2027-01-04',
    ])('rechaza el onboarding "%s"', (onboarding) => {
      expect(codigoDe(foto({ onboarding, dias: [] }))).toBe('FECHA_INVALIDA');
    });

    test('un día con una fecha que no existe se rechaza', () => {
      expect(codigoDe(foto({ dias: [{ fecha: '2027-02-29', nivel: '1 minuto' }] }))).toBe(
        'FECHA_INVALIDA',
      );
    });

    test('acepta el 29 de febrero de un año bisiesto', () => {
      expect(
        codigoDe(
          foto({ onboarding: '2028-02-29', dias: [{ fecha: '2028-02-29', nivel: '1 minuto' }] }),
          '2028-03-01',
        ),
      ).toBe('OK');
    });

    test('rechaza un onboarding anterior a 2026-01-01', () => {
      expect(codigoDe(foto({ onboarding: '2025-12-31', dias: [] }))).toBe('FECHA_FUERA_DE_RANGO');
    });

    test('acepta desde 2026-01-01', () => {
      expect(codigoDe(foto({ onboarding: '2026-01-01', dias: [] }))).toBe('OK');
    });

    test('acepta hasta mañana (por la zona horaria) y rechaza pasado mañana', () => {
      expect(codigoDe(foto({ onboarding: '2027-01-11', dias: [] }))).toBe('OK');
      expect(codigoDe(foto({ onboarding: '2027-01-12', dias: [] }))).toBe('FECHA_FUERA_DE_RANGO');
    });

    test('rechaza un día cumplido en el futuro', () => {
      expect(codigoDe(foto({ dias: [{ fecha: '2027-01-12', nivel: '1 minuto' }] }))).toBe(
        'FECHA_FUERA_DE_RANGO',
      );
    });

    test('rechaza un día anterior al onboarding', () => {
      expect(codigoDe(foto({ dias: [{ fecha: '2027-01-03', nivel: '1 minuto' }] }))).toBe(
        'DIA_ANTERIOR_AL_ONBOARDING',
      );
    });

    test('acepta un día cumplido el mismo día del onboarding', () => {
      expect(codigoDe(foto({ dias: [{ fecha: '2027-01-04', nivel: '1 minuto' }] }))).toBe('OK');
    });
  });

  describe('días', () => {
    test.each(['no es una lista', 5, null, { 0: 1 }])('rechaza dias = %p', (dias) => {
      expect(codigoDe(foto({ dias }))).toBe('DIAS_INVALIDOS');
    });

    test('rechaza un día que no es un objeto', () => {
      expect(codigoDe(foto({ dias: ['2027-01-05'] }))).toBe('DIAS_INVALIDOS');
      expect(codigoDe(foto({ dias: [null] }))).toBe('DIAS_INVALIDOS');
    });

    test('rechaza un día sin fecha o sin nivel', () => {
      expect(codigoDe(foto({ dias: [{ nivel: '1 minuto' }] }))).toBe('DIAS_INVALIDOS');
      expect(codigoDe(foto({ dias: [{ fecha: '2027-01-05' }] }))).toBe('DIAS_INVALIDOS');
    });

    test('acepta hasta 1000 días y rechaza 1001', () => {
      const fechas = (n: number) =>
        Array.from({ length: n }, (_, i) => {
          const d = new Date(Date.UTC(2026, 0, 1 + i));
          return { fecha: d.toISOString().slice(0, 10), nivel: '15 segundos' };
        });

      expect(codigoDe(foto({ onboarding: '2026-01-01', dias: fechas(1000) }), '2030-01-01')).toBe(
        'OK',
      );
      expect(codigoDe(foto({ onboarding: '2026-01-01', dias: fechas(1001) }), '2030-01-01')).toBe(
        'DIAS_INVALIDOS',
      );
    });

    test('rechaza una fecha repetida', () => {
      const f = foto({
        dias: [
          { fecha: '2027-01-05', nivel: '1 minuto' },
          { fecha: '2027-01-05', nivel: '5 minutos' },
        ],
      });

      expect(codigoDe(f)).toBe('DIA_REPETIDO');
    });

    test.each(['', '1 minutos', '15 Segundos', '2 minutos', 5, null])(
      'rechaza el nivel %p',
      (nivel) => {
        expect(codigoDe(foto({ dias: [{ fecha: '2027-01-05', nivel }] }))).toBe('NIVEL_INVALIDO');
      },
    );

    test.each(['15 segundos', '1 minuto', '5 minutos'])('acepta el nivel "%s"', (nivel) => {
      expect(codigoDe(foto({ dias: [{ fecha: '2027-01-05', nivel }] }))).toBe('OK');
    });
  });

  describe('versión', () => {
    test.each(['', 'a'.repeat(33), 'con espacio', '1.0.0;drop', '1.0.0\n', 'v1.0.0🙂', '<script>'])(
      'rechaza "%s"',
      (version) => {
        expect(codigoDe(foto({ version }))).toBe('VERSION_INVALIDA');
      },
    );

    test.each(['1', '1.0.0', '2.13.7-beta.1', '1.0.0+build_5', 'desconocida', 'a'.repeat(32)])(
      'acepta "%s"',
      (version) => {
        expect(codigoDe(foto({ version }))).toBe('OK');
      },
    );
  });

  test('nunca lanza con entradas raras', () => {
    const raras: unknown[] = [
      Object.create(null),
      { id: { toString: () => ID } },
      foto({ dias: [{ fecha: { valueOf: () => '2027-01-05' }, nivel: '1 minuto' }] }),
      foto({ dias: new Array(3) }),
      new Proxy({}, { get: () => 1, ownKeys: () => ['id'] }),
    ];

    for (const entrada of raras) {
      expect(() => validarFotoDeUso(entrada, HOY)).not.toThrow();
      expect(codigoDe(entrada)).not.toBe('OK');
    }
  });

  test('el resultado de un rechazo no repite datos de la persona', () => {
    const r = validarFotoDeUso(foto({ id: 'texto-privado-123', disciplina: 'x' }), HOY);

    expect(JSON.stringify(r)).not.toContain('texto-privado-123');
  });

  test('el límite del cuerpo es de 32 KB', () => {
    expect(TAMANO_MAXIMO_BYTES).toBe(32 * 1024);
  });
});
