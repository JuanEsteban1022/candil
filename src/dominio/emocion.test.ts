// Tests de HU-003 · Micro-cierre emocional (dominio). Fuente: specs/HU-003/spec.md.
// Los tests salen de la spec: no se cambian para que pasen.

import { registrarDiaCumplido, registrarEmocion } from './dias-cumplidos';
import type {
  DiaCumplido,
  Emocion,
  RepositorioDiasCumplidos,
} from './dias-cumplidos';

// Repositorio en memoria con la semántica de la spec: la primera emoción gana.
class RepositorioEnMemoria implements RepositorioDiasCumplidos {
  private dias = new Map<string, DiaCumplido>();

  constructor(iniciales: DiaCumplido[] = []) {
    iniciales.forEach((d) => this.dias.set(d.fecha, d));
  }

  async obtenerTodos() {
    return [...this.dias.values()];
  }

  async guardarSiNoExiste(dia: DiaCumplido) {
    const existente = this.dias.get(dia.fecha);
    if (existente) {
      return { dia: existente, creado: false, total: this.dias.size };
    }
    this.dias.set(dia.fecha, dia);
    return { dia, creado: true, total: this.dias.size };
  }

  async guardarEmocionSiNoHay(fecha: string, emocion: Emocion) {
    const existente = this.dias.get(fecha);
    if (!existente) {
      return null;
    }
    if (existente.emocion) {
      return { dia: existente, aplicada: false };
    }
    const dia = { ...existente, emocion };
    this.dias.set(fecha, dia);
    return { dia, aplicada: true };
  }
}

const MENSAJE = 'No pudimos guardar cómo te sientes. Inténtalo de nuevo';

describe('HU-003 · Registrar la emoción del día', () => {
  test('Escenario: Daniela cierra con "Agradecido"', async () => {
    const repositorio = new RepositorioEnMemoria([
      { fecha: '2027-01-07', nivel: '1 minuto' },
    ]);

    const resultado = await registrarEmocion(
      { fecha: '2027-01-07', emocion: 'Agradecido' },
      { repositorio },
    );

    expect(resultado).toEqual({
      ok: true,
      dia: { fecha: '2027-01-07', nivel: '1 minuto', emocion: 'Agradecido' },
      aplicada: true,
    });
    // El día sigue cumplido, ahora con su emoción.
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-07', nivel: '1 minuto', emocion: 'Agradecido' },
    ]);
  });

  test('Escenario: Daniela omite el micro-cierre cerrando la app', async () => {
    const repositorio = new RepositorioEnMemoria();

    const resultado = await registrarDiaCumplido(
      { nivel: '15 segundos' },
      { repositorio, hoy: '2027-01-08' },
    );

    expect(resultado).toMatchObject({ ok: true, nuevo: true });
    const dias = await repositorio.obtenerTodos();
    expect(dias).toEqual([{ fecha: '2027-01-08', nivel: '15 segundos' }]);
    expect(dias[0]).not.toHaveProperty('emocion');
  });

  test('Escenario: Solo se permite una emoción por sesión', async () => {
    const repositorio = new RepositorioEnMemoria([
      { fecha: '2027-01-08', nivel: '15 segundos' },
    ]);
    await registrarEmocion({ fecha: '2027-01-08', emocion: 'En paz' }, { repositorio });

    const resultado = await registrarEmocion(
      { fecha: '2027-01-08', emocion: 'Fortalecido' },
      { repositorio },
    );

    expect(resultado).toEqual({
      ok: true,
      dia: { fecha: '2027-01-08', nivel: '15 segundos', emocion: 'En paz' },
      aplicada: false,
    });
    expect((await repositorio.obtenerTodos())[0].emocion).toBe('En paz');
  });

  test('Regla R3: dos toques seguidos dejan una sola emoción, la del primero', async () => {
    const repositorio = new RepositorioEnMemoria([
      { fecha: '2027-01-08', nivel: '15 segundos' },
    ]);

    const [primero, segundo] = await Promise.all([
      registrarEmocion({ fecha: '2027-01-08', emocion: 'En paz' }, { repositorio }),
      registrarEmocion({ fecha: '2027-01-08', emocion: 'Fortalecido' }, { repositorio }),
    ]);

    expect([primero, segundo].filter((r) => r.ok && r.aplicada)).toHaveLength(1);
    expect((await repositorio.obtenerTodos())[0].emocion).toBe('En paz');
  });

  test('Escenario: No se pudo guardar la emoción', async () => {
    const base = new RepositorioEnMemoria([
      { fecha: '2027-01-08', nivel: '15 segundos' },
    ]);
    const repositorioQueFalla: RepositorioDiasCumplidos = {
      obtenerTodos: () => base.obtenerTodos(),
      guardarSiNoExiste: (dia) => base.guardarSiNoExiste(dia),
      guardarEmocionSiNoHay: async () => {
        throw new Error('almacenamiento lleno');
      },
    };

    const resultado = await registrarEmocion(
      { fecha: '2027-01-08', emocion: 'Fortalecido' },
      { repositorio: repositorioQueFalla },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR_EMOCION',
      mensaje: MENSAJE,
    });
    // Regla R5: el día sigue cumplido y sin emoción.
    expect(await base.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '15 segundos' },
    ]);
  });

  test('Escenario: La emoción se guarda en el día que se cumplió', async () => {
    const repositorio = new RepositorioEnMemoria([
      { fecha: '2027-01-10', nivel: '5 minutos' },
      { fecha: '2027-01-11', nivel: '15 segundos' },
    ]);

    // "Terminé" fue a las 23:59 del 2027-01-10; la emoción se toca a las 00:01 del 2027-01-11.
    // Quien llama pasa la fecha del día cumplido, no la de ahora.
    const resultado = await registrarEmocion(
      { fecha: '2027-01-10', emocion: 'Agradecido' },
      { repositorio },
    );

    expect(resultado).toMatchObject({ ok: true, aplicada: true });
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-10', nivel: '5 minutos', emocion: 'Agradecido' },
      { fecha: '2027-01-11', nivel: '15 segundos' },
    ]);
  });

  test('Regla R5: no hay emoción sin un día cumplido', async () => {
    const repositorio = new RepositorioEnMemoria();

    const resultado = await registrarEmocion(
      { fecha: '2027-01-08', emocion: 'En paz' },
      { repositorio },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'DIA_NO_CUMPLIDO',
      mensaje: MENSAJE,
    });
    expect(await repositorio.obtenerTodos()).toEqual([]);
  });

  test('registrar de nuevo el día no borra la emoción ya guardada', async () => {
    const repositorio = new RepositorioEnMemoria([
      { fecha: '2027-01-08', nivel: '1 minuto', emocion: 'En paz' },
    ]);

    const resultado = await registrarDiaCumplido(
      { nivel: '5 minutos' },
      { repositorio, hoy: '2027-01-08' },
    );

    expect(resultado).toMatchObject({
      ok: true,
      nuevo: false,
      dia: { nivel: '1 minuto', emocion: 'En paz' },
    });
  });
});
