// Tests de HU-001 · Configurar mi hábito al empezar.
// Fuente: specs/HU-001/spec.md. Un test por escenario Gherkin, con su nombre.
// Los tests salen de la spec: no se cambian para que pasen.

import { configurarHabito } from './configurar-habito';
import type { Habito, RepositorioHabito } from './configurar-habito';

class RepositorioEnMemoria implements RepositorioHabito {
  guardados: Habito[] = [];

  async guardar(habito: Habito): Promise<void> {
    this.guardados.push(habito);
  }
}

const HOY = '2027-01-04'; // lunes

describe('HU-001 · Configurar mi hábito al empezar', () => {
  let repositorio: RepositorioEnMemoria;

  beforeEach(() => {
    repositorio = new RepositorioEnMemoria();
  });

  test('Escenario: Daniela configura su hábito con el café de la mañana', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: 'Oración guiada',
        ancla: { tipo: 'lista', valor: 'Después de preparar el café' },
        hora: '06:50',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toEqual({
      ok: true,
      onboardingCompletado: true,
      habito: {
        disciplina: 'Oración guiada',
        ancla: 'Después de preparar el café',
        hora: '06:50',
        fechaOnboarding: '2027-01-04',
      },
      progreso: { diasCumplidos: 0, total: 66, porcentaje: 0 },
    });
    expect(repositorio.guardados).toEqual([
      {
        disciplina: 'Oración guiada',
        ancla: 'Después de preparar el café',
        hora: '06:50',
        fechaOnboarding: '2027-01-04',
      },
    ]);
  });

  test('Escenario: No se puede continuar sin elegir disciplina', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: null,
        ancla: { tipo: 'lista', valor: 'Después de preparar el café' },
        hora: '06:50',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'DISCIPLINA_NO_ELEGIDA',
      mensaje: 'Elige una disciplina para empezar',
    });
    expect(repositorio.guardados).toHaveLength(0);
  });

  test('Escenario: Daniela escribe su propia ancla con "Otro..."', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: 'Lectura de un Salmo',
        ancla: { tipo: 'otro', texto: 'Al llegar a la oficina' },
        hora: '08:15',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toMatchObject({
      ok: true,
      onboardingCompletado: true,
      habito: { ancla: 'Al llegar a la oficina', hora: '08:15' },
    });
    expect(repositorio.guardados).toHaveLength(1);
    expect(repositorio.guardados[0]).toMatchObject({
      disciplina: 'Lectura de un Salmo',
      ancla: 'Al llegar a la oficina',
      hora: '08:15',
    });
  });

  test('Escenario: No se puede continuar sin ancla', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: 'Lectura de un Salmo',
        ancla: null,
        hora: '07:00',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'ANCLA_NO_ELEGIDA',
      mensaje: 'Elige después de qué rutina vas a abrir Candil',
    });
    expect(repositorio.guardados).toHaveLength(0);
  });

  test('Escenario: "Otro..." con el texto vacío', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: 'Lectura de un Salmo',
        ancla: { tipo: 'otro', texto: '' },
        hora: '07:00',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'ANCLA_OTRO_VACIA',
      mensaje: 'Escribe tu rutina o elige una de la lista',
    });
    expect(repositorio.guardados).toHaveLength(0);
  });

  test('Escenario: Una hora inválida no se guarda', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: 'Oración guiada',
        ancla: { tipo: 'lista', valor: 'Antes de dormir' },
        hora: '25:99',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'HORA_INVALIDA',
      mensaje: 'Elige una hora válida',
    });
    expect(repositorio.guardados).toHaveLength(0);
  });

  test.each(['', '7:5', '24:00', '12:60', '06:5', 'abc', '06-50'])(
    'Regla R3: la hora "%s" no es una hora válida',
    async (hora) => {
      const resultado = await configurarHabito(
        {
          disciplina: 'Oración guiada',
          ancla: { tipo: 'lista', valor: 'Antes de dormir' },
          hora,
        },
        { repositorio, hoy: HOY },
      );

      expect(resultado).toMatchObject({ ok: false, error: 'HORA_INVALIDA' });
      expect(repositorio.guardados).toHaveLength(0);
    },
  );

  test.each(['00:00', '07:00', '23:59'])(
    'Regla R3: la hora "%s" es válida',
    async (hora) => {
      const resultado = await configurarHabito(
        {
          disciplina: 'Oración guiada',
          ancla: { tipo: 'lista', valor: 'Antes de dormir' },
          hora,
        },
        { repositorio, hoy: HOY },
      );

      expect(resultado).toMatchObject({ ok: true, habito: { hora } });
    },
  );

  test('Regla R3b: se muestra solo el primer error (disciplina, ancla, hora)', async () => {
    const resultado = await configurarHabito(
      { disciplina: null, ancla: null, hora: '25:99' },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toMatchObject({
      ok: false,
      error: 'DISCIPLINA_NO_ELEGIDA',
    });
  });

  test('Escenario: El dispositivo no puede guardar la configuración', async () => {
    const repositorioQueFalla: RepositorioHabito = {
      guardar: async () => {
        throw new Error('almacenamiento lleno');
      },
    };

    const resultado = await configurarHabito(
      {
        disciplina: 'Oración guiada',
        ancla: { tipo: 'lista', valor: 'Después de preparar el café' },
        hora: '06:50',
      },
      { repositorio: repositorioQueFalla, hoy: HOY },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR',
      mensaje: 'No pudimos guardar tu configuración. Inténtalo de nuevo',
    });
  });

  test('Borde: "Otro..." con espacios alrededor se guarda recortado', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: 'Oración guiada',
        ancla: { tipo: 'otro', texto: '  Al llegar a la oficina  ' },
        hora: '08:15',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toMatchObject({
      ok: true,
      habito: { ancla: 'Al llegar a la oficina' },
    });
    expect(repositorio.guardados[0].ancla).toBe('Al llegar a la oficina');
  });

  test('Borde: un ancla de la lista se guarda tal cual', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: 'Lectura de un Salmo',
        ancla: { tipo: 'lista', valor: 'Antes de dormir' },
        hora: '22:30',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toMatchObject({
      ok: true,
      habito: { ancla: 'Antes de dormir', hora: '22:30' },
    });
    expect(repositorio.guardados[0].ancla).toBe('Antes de dormir');
  });

  test('Regla R4: "Otro..." con solo espacios cuenta como vacío', async () => {
    const resultado = await configurarHabito(
      {
        disciplina: 'Oración guiada',
        ancla: { tipo: 'otro', texto: '   ' },
        hora: '07:00',
      },
      { repositorio, hoy: HOY },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'ANCLA_OTRO_VACIA',
      mensaje: 'Escribe tu rutina o elige una de la lista',
    });
    expect(repositorio.guardados).toHaveLength(0);
  });
});
