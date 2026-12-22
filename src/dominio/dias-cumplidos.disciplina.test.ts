// El día cumplido guarda la disciplina con la que se hizo (HU-007, R9). Fuente: specs/HU-007/spec.md.

import { registrarDiaCumplido } from './dias-cumplidos';
import type { DiaCumplido, RepositorioDiasCumplidos } from './dias-cumplidos';

class RepositorioEnMemoria implements RepositorioDiasCumplidos {
  private dias = new Map<string, DiaCumplido>();
  recibidos: DiaCumplido[] = [];

  async obtenerTodos() {
    return [...this.dias.values()];
  }

  async guardarSiNoExiste(dia: DiaCumplido) {
    this.recibidos.push(dia);
    const existente = this.dias.get(dia.fecha);
    if (existente) {
      return { dia: existente, creado: false, total: this.dias.size };
    }
    this.dias.set(dia.fecha, dia);
    return { dia, creado: true, total: this.dias.size };
  }

  async guardarEmocionSiNoHay() {
    return null;
  }
}

describe('registrarDiaCumplido con disciplina', () => {
  test('Escenario: el día queda con la disciplina con la que se hizo', async () => {
    const repositorio = new RepositorioEnMemoria();

    const r = await registrarDiaCumplido(
      { nivel: '1 minuto', disciplina: 'Lectura de un Salmo' },
      { repositorio, hoy: '2027-01-05' },
    );

    expect(r).toMatchObject({
      ok: true,
      nuevo: true,
      dia: { fecha: '2027-01-05', nivel: '1 minuto', disciplina: 'Lectura de un Salmo' },
    });
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-05', nivel: '1 minuto', disciplina: 'Lectura de un Salmo' },
    ]);
  });

  test('sin disciplina el día se guarda como siempre, sin el campo', async () => {
    const repositorio = new RepositorioEnMemoria();

    await registrarDiaCumplido({ nivel: '15 segundos' }, { repositorio, hoy: '2027-01-05' });

    expect(Object.keys(repositorio.recibidos[0]).sort()).toEqual(['fecha', 'nivel']);
  });

  test('R9: gana el primer registro: un segundo registro con otra disciplina no la cambia', async () => {
    const repositorio = new RepositorioEnMemoria();
    await registrarDiaCumplido(
      { nivel: '5 minutos', disciplina: 'Oración guiada' },
      { repositorio, hoy: '2027-01-05' },
    );

    const r = await registrarDiaCumplido(
      { nivel: '15 segundos', disciplina: 'Lectura de un Salmo' },
      { repositorio, hoy: '2027-01-05' },
    );

    expect(r).toMatchObject({
      ok: true,
      nuevo: false,
      dia: { nivel: '5 minutos', disciplina: 'Oración guiada' },
    });
  });

  test('un fallo al guardar sigue dando el mismo mensaje', async () => {
    const repositorio = new RepositorioEnMemoria();
    repositorio.guardarSiNoExiste = async () => {
      throw new Error('almacenamiento lleno');
    };

    const r = await registrarDiaCumplido(
      { nivel: '1 minuto', disciplina: 'Oración guiada' },
      { repositorio, hoy: '2027-01-05' },
    );

    expect(r).toEqual({
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR',
      mensaje: 'No pudimos guardar tu día. Inténtalo de nuevo',
    });
  });
});
