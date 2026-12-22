// Cambiar la disciplina habitual (HU-007, parte a). Fuente: specs/HU-007/spec.md (R2 a R4).
// Los tests salen de la spec: no se cambian para que pasen.

import { cambiarDisciplinaHabitual } from './cambiar-disciplina';
import type { Habito, RepositorioHabito } from './configurar-habito';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

class RepositorioEnMemoria implements RepositorioHabito {
  guardado: Habito = HABITO;
  guardados = 0;
  falla = false;

  async guardar(habito: Habito) {
    if (this.falla) {
      throw new Error('almacenamiento lleno');
    }
    this.guardado = habito;
    this.guardados += 1;
  }
}

describe('cambiarDisciplinaHabitual', () => {
  test('Escenario: guarda la disciplina nueva y conserva todo lo demás (R2 y R3)', async () => {
    const repositorio = new RepositorioEnMemoria();

    const r = await cambiarDisciplinaHabitual(
      { habito: HABITO, disciplina: 'Lectura de un Salmo' },
      { repositorio },
    );

    expect(r).toEqual({
      ok: true,
      cambio: true,
      habito: { ...HABITO, disciplina: 'Lectura de un Salmo' },
    });
    expect(repositorio.guardado).toEqual({ ...HABITO, disciplina: 'Lectura de un Salmo' });
  });

  test('también cambia de Salmo a oración', async () => {
    const repositorio = new RepositorioEnMemoria();
    const habito: Habito = { ...HABITO, disciplina: 'Lectura de un Salmo' };

    const r = await cambiarDisciplinaHabitual(
      { habito, disciplina: 'Oración guiada' },
      { repositorio },
    );

    expect(r).toEqual({
      ok: true,
      cambio: true,
      habito: { ...habito, disciplina: 'Oración guiada' },
    });
  });

  test('Escenario: elegir la que ya es la habitual no guarda ni da error (R2)', async () => {
    const repositorio = new RepositorioEnMemoria();

    const r = await cambiarDisciplinaHabitual(
      { habito: HABITO, disciplina: 'Oración guiada' },
      { repositorio },
    );

    expect(r).toEqual({ ok: true, cambio: false, habito: HABITO });
    expect(repositorio.guardados).toBe(0);
  });

  test('Escenario: si no se puede guardar, hay mensaje y la habitual no cambia (R4)', async () => {
    const repositorio = new RepositorioEnMemoria();
    repositorio.falla = true;

    const r = await cambiarDisciplinaHabitual(
      { habito: HABITO, disciplina: 'Lectura de un Salmo' },
      { repositorio },
    );

    expect(r).toEqual({
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR',
      mensaje: 'No pudimos guardar tu configuración. Inténtalo de nuevo',
    });
    expect(repositorio.guardado).toEqual(HABITO);
  });

  test.each([null, undefined, '', 'Meditación', 'oración guiada', 5])(
    'una disciplina inválida (%p) se rechaza y no se guarda nada',
    async (disciplina) => {
      const repositorio = new RepositorioEnMemoria();

      const r = await cambiarDisciplinaHabitual(
        { habito: HABITO, disciplina: disciplina as never },
        { repositorio },
      );

      expect(r).toEqual({
        ok: false,
        error: 'DISCIPLINA_NO_ELEGIDA',
        mensaje: 'Elige una disciplina para empezar',
      });
      expect(repositorio.guardados).toBe(0);
    },
  );

  test('no modifica el hábito que recibe', async () => {
    const habito = { ...HABITO };

    await cambiarDisciplinaHabitual(
      { habito, disciplina: 'Lectura de un Salmo' },
      { repositorio: new RepositorioEnMemoria() },
    );

    expect(habito).toEqual(HABITO);
  });
});
