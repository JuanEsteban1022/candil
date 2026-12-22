// Consentimiento, ID y envío de la foto de uso (RT-01, parte b). Fuente: specs/RT-01/spec.md.
// Los tests salen de la spec: no se cambian para que pasen.

import {
  AlmacenDeUsoEnMemoria,
  EnviadorDeUsoEnMemoria,
} from '../pruebas/almacen-de-uso-en-memoria';
import {
  debePreguntarConsentimiento,
  direccionValida,
  enviarUsoSiCorresponde,
  obtenerOCrearId,
  responderConsentimiento,
} from './compartir-uso';
import type { Habito } from './configurar-habito';
import type { DiaCumplido } from './dias-cumplidos';
import { esIdAnonimo } from './uso-anonimo';

const DIRECCION = 'https://uso.candil.example/registrar';
const ID_A = '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c';
const ID_B = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

const HABITO: Habito = {
  disciplina: 'Lectura de un Salmo',
  ancla: 'Antes de dormir',
  hora: '22:30',
  fechaOnboarding: '2027-01-04',
};

const DIAS: DiaCumplido[] = [{ fecha: '2027-01-05', nivel: '1 minuto', emocion: 'En paz' }];

function contexto(o: { direccion?: string; ids?: string[] } = {}) {
  const almacen = new AlmacenDeUsoEnMemoria();
  const enviador = new EnviadorDeUsoEnMemoria();
  const ids = [...(o.ids ?? [ID_A, ID_B])];
  const generarId = jest.fn(() => ids.shift() ?? ID_B);
  return {
    almacen,
    enviador,
    generarId,
    contexto: {
      almacen,
      enviador,
      direccion: o.direccion === undefined ? DIRECCION : o.direccion,
      generarId,
    },
  };
}

const entrada = (dias: DiaCumplido[] = DIAS) => ({ habito: HABITO, dias, version: '1.0.0' });

describe('direccionValida (R12)', () => {
  test.each([
    'https://uso.candil.example/registrar',
    'https://abc.supabase.co/functions/v1/uso',
    'https://uso.candil.example',
  ])('acepta "%s"', (d) => {
    expect(direccionValida(d)).toBe(true);
  });

  test.each([
    '',
    '   ',
    undefined,
    null,
    'http://uso.candil.example/registrar',
    'ftp://uso.candil.example',
    'https://',
    'https:// uso.candil.example',
    'uso.candil.example/registrar',
    ' https://uso.candil.example',
    'https://uso.candil.example/a b',
  ])('rechaza %p', (d) => {
    expect(direccionValida(d as string)).toBe(false);
  });
});

describe('debePreguntarConsentimiento (R8)', () => {
  test.each([
    [null, true],
    ['aceptado', false],
    ['rechazado', false],
  ] as const)('con %p pregunta=%s', (consentimiento, pregunta) => {
    expect(debePreguntarConsentimiento(consentimiento)).toBe(pregunta);
  });
});

describe('obtenerOCrearId (R3 y R13)', () => {
  test('crea un ID, lo guarda y lo devuelve', async () => {
    const { almacen, generarId } = contexto();

    const id = await obtenerOCrearId({ almacen, generarId });

    expect(id).toBe(ID_A);
    expect(almacen.id).toBe(ID_A);
  });

  test('Escenario: usa siempre el mismo ID', async () => {
    const { almacen, generarId } = contexto();

    const ids = [
      await obtenerOCrearId({ almacen, generarId }),
      await obtenerOCrearId({ almacen, generarId }),
      await obtenerOCrearId({ almacen, generarId }),
    ];

    expect(new Set(ids).size).toBe(1);
    expect(generarId).toHaveBeenCalledTimes(1);
  });

  test('conserva el ID que ya estaba guardado', async () => {
    const { almacen, generarId } = contexto();
    almacen.id = ID_B;

    expect(await obtenerOCrearId({ almacen, generarId })).toBe(ID_B);
    expect(generarId).not.toHaveBeenCalled();
  });

  test.each(['', 'no-es-un-id', '3f2b8a40-5c1d-1e7a-9b6c-1d2e3f4a5b6c'])(
    'reemplaza un ID guardado inválido ("%s")',
    async (invalido) => {
      const { almacen, generarId } = contexto();
      almacen.id = invalido;

      const id = await obtenerOCrearId({ almacen, generarId });

      expect(esIdAnonimo(id)).toBe(true);
      expect(id).toBe(ID_A);
      expect(almacen.id).toBe(ID_A);
    },
  );

  test('si no se puede guardar el ID, lanza (no se usa un ID que no se conserva)', async () => {
    const { almacen, generarId } = contexto();
    almacen.falla.guardarId = true;

    await expect(obtenerOCrearId({ almacen, generarId })).rejects.toThrow();
  });

  test('un ID generado inválido lanza antes de guardarlo', async () => {
    const { almacen } = contexto();

    await expect(obtenerOCrearId({ almacen, generarId: () => 'basura' })).rejects.toThrow();
    expect(almacen.id).toBeNull();
  });
});

describe('enviarUsoSiCorresponde', () => {
  test('Escenario: con consentimiento envía la foto con el ID, el onboarding y los días', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';

    const r = await enviarUsoSiCorresponde(entrada(), c.contexto);

    expect(r).toEqual({ enviado: true });
    expect(c.enviador.enviadas).toEqual([
      {
        id: ID_A,
        onboarding: '2027-01-04',
        dias: [{ fecha: '2027-01-05', nivel: '1 minuto' }],
        version: '1.0.0',
      },
    ]);
  });

  test('Escenario: la foto enviada no lleva nada sensible', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';

    await enviarUsoSiCorresponde(entrada(), c.contexto);

    const texto = JSON.stringify(c.enviador.enviadas);
    for (const sensible of ['Lectura de un Salmo', 'Antes de dormir', '22:30', 'En paz']) {
      expect(texto).not.toContain(sensible);
    }
  });

  test('HU-007 R13: la disciplina de cada día tampoco viaja en la foto', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';
    const dias: DiaCumplido[] = [
      { fecha: '2027-01-05', nivel: '1 minuto', disciplina: 'Oración guiada' },
      { fecha: '2027-01-06', nivel: '5 minutos', disciplina: 'Lectura de un Salmo' },
    ];

    await enviarUsoSiCorresponde(entrada(dias), c.contexto);

    expect(JSON.stringify(c.enviador.enviadas)).not.toMatch(/Oración guiada|Lectura de un Salmo|disciplina/);
    expect(c.enviador.enviadas[0].dias).toEqual([
      { fecha: '2027-01-05', nivel: '1 minuto' },
      { fecha: '2027-01-06', nivel: '5 minutos' },
    ]);
  });

  test.each([null, 'rechazado'] as const)(
    'Escenario: con el consentimiento %p no envía nada ni crea un ID',
    async (consentimiento) => {
      const c = contexto();
      c.almacen.consentimiento = consentimiento;

      const r = await enviarUsoSiCorresponde(entrada(), c.contexto);

      expect(r).toEqual({ enviado: false });
      expect(c.enviador.enviadas).toEqual([]);
      expect(c.almacen.id).toBeNull();
      expect(c.generarId).not.toHaveBeenCalled();
    },
  );

  test.each(['', 'http://uso.candil.example/registrar', 'no es una dirección'])(
    'R12: con la dirección "%s" no envía aunque haya consentimiento',
    async (direccion) => {
      const c = contexto({ direccion });
      c.almacen.consentimiento = 'aceptado';

      const r = await enviarUsoSiCorresponde(entrada(), c.contexto);

      expect(r).toEqual({ enviado: false });
      expect(c.enviador.enviadas).toEqual([]);
    },
  );

  test('Escenario: un fallo del servidor no se muestra ni lanza (R10)', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';
    c.enviador.falla = true;

    await expect(enviarUsoSiCorresponde(entrada(), c.contexto)).resolves.toEqual({
      enviado: false,
    });
  });

  test('Escenario: sin conexión, el siguiente envío lleva la foto completa (R9 y R10)', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';
    c.enviador.falla = true;
    await enviarUsoSiCorresponde(entrada(), c.contexto); // 2027-01-05, sin conexión

    c.enviador.falla = false;
    const dias: DiaCumplido[] = [...DIAS, { fecha: '2027-01-06', nivel: '15 segundos' }];
    await enviarUsoSiCorresponde(entrada(dias), c.contexto);

    expect(c.enviador.enviadas).toHaveLength(1);
    expect(c.enviador.enviadas[0].dias.map((d) => d.fecha)).toEqual(['2027-01-05', '2027-01-06']);
  });

  test('el ID no cambia entre envíos', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';

    await enviarUsoSiCorresponde(entrada(), c.contexto);
    await enviarUsoSiCorresponde(entrada(), c.contexto);
    await enviarUsoSiCorresponde(entrada(), c.contexto);

    expect(new Set(c.enviador.enviadas.map((f) => f.id)).size).toBe(1);
  });

  test('si no se puede leer el consentimiento, no envía ni lanza', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';
    c.almacen.falla.leerConsentimiento = true;

    await expect(enviarUsoSiCorresponde(entrada(), c.contexto)).resolves.toEqual({
      enviado: false,
    });
    expect(c.enviador.enviadas).toEqual([]);
  });

  test('si no se puede guardar el ID, no envía ni lanza (R13)', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';
    c.almacen.falla.guardarId = true;

    await expect(enviarUsoSiCorresponde(entrada(), c.contexto)).resolves.toEqual({
      enviado: false,
    });
    expect(c.enviador.enviadas).toEqual([]);
  });

  test('no modifica los días que recibe', async () => {
    const c = contexto();
    c.almacen.consentimiento = 'aceptado';
    const dias = DIAS.map((d) => ({ ...d }));

    await enviarUsoSiCorresponde(entrada(dias), c.contexto);

    expect(dias).toEqual(DIAS);
  });
});

describe('responderConsentimiento (R8, R8c, R9 y R11)', () => {
  test('Escenario: al aceptar guarda la respuesta y envía la foto de inmediato', async () => {
    const c = contexto();

    const r = await responderConsentimiento(
      'aceptado',
      {
        ...entrada([]),
      },
      c.contexto,
    );

    expect(r).toEqual({ guardado: true });
    expect(c.almacen.consentimiento).toBe('aceptado');
    expect(c.enviador.enviadas).toEqual([
      { id: ID_A, onboarding: '2027-01-04', dias: [], version: '1.0.0' },
    ]);
  });

  test('Escenario: al rechazar guarda la respuesta y no envía nada ni crea un ID', async () => {
    const c = contexto();

    const r = await responderConsentimiento('rechazado', entrada(), c.contexto);

    expect(r).toEqual({ guardado: true });
    expect(c.almacen.consentimiento).toBe('rechazado');
    expect(c.enviador.enviadas).toEqual([]);
    expect(c.almacen.id).toBeNull();
  });

  test('Escenario: tras rechazar, cumplir días no envía nada', async () => {
    const c = contexto();
    await responderConsentimiento('rechazado', entrada([]), c.contexto);

    await enviarUsoSiCorresponde(entrada(), c.contexto);
    await enviarUsoSiCorresponde(
      entrada([...DIAS, { fecha: '2027-01-06', nivel: '5 minutos' }]),
      c.contexto,
    );

    expect(c.enviador.enviadas).toEqual([]);
  });

  test('R8c: si no se puede guardar la respuesta, no lanza, no envía y lo informa', async () => {
    const c = contexto();
    c.almacen.falla.guardarConsentimiento = true;

    const r = await responderConsentimiento('aceptado', entrada(), c.contexto);

    expect(r).toEqual({ guardado: false });
    expect(c.enviador.enviadas).toEqual([]);
    expect(c.almacen.consentimiento).toBeNull();
  });

  test('si el envío falla al aceptar, la respuesta queda guardada igual', async () => {
    const c = contexto();
    c.enviador.falla = true;

    const r = await responderConsentimiento('aceptado', entrada(), c.contexto);

    expect(r).toEqual({ guardado: true });
    expect(c.almacen.consentimiento).toBe('aceptado');
  });

  test('Escenario: Daniela cambia de opinión: apagar deja de enviar y encender conserva el ID (R11 y R13)', async () => {
    const c = contexto();
    await responderConsentimiento('aceptado', entrada(), c.contexto);
    const idInicial = c.almacen.id;

    await responderConsentimiento('rechazado', entrada(), c.contexto);
    await enviarUsoSiCorresponde(entrada(), c.contexto);
    expect(c.enviador.enviadas).toHaveLength(1);

    await responderConsentimiento('aceptado', entrada(), c.contexto);

    expect(c.almacen.id).toBe(idInicial);
    expect(c.enviador.enviadas).toHaveLength(2);
    expect(c.enviador.enviadas[1].id).toBe(idInicial);
  });

  test('sin dirección configurada, aceptar guarda la respuesta pero no envía', async () => {
    const c = contexto({ direccion: '' });

    const r = await responderConsentimiento('aceptado', entrada(), c.contexto);

    expect(r).toEqual({ guardado: true });
    expect(c.enviador.enviadas).toEqual([]);
  });
});
