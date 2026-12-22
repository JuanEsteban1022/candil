// Tests de HU-002 (a) · Registrar un día cumplido.
// Fuente: specs/HU-002/spec.md. Los escenarios 1, 2, 3, 5, 6 y 7 se prueban aquí;
// el 4 ("salir antes de terminar") es de interfaz y se prueba en la parte (b).
// Los tests salen de la spec: no se cambian para que pasen.

import { registrarDiaCumplido } from './dias-cumplidos';
import type {
  DiaCumplido,
  Emocion,
  RepositorioDiasCumplidos,
} from './dias-cumplidos';

// Repositorio en memoria con la semántica que exige la spec: guardar solo si no existe.
class RepositorioEnMemoria implements RepositorioDiasCumplidos {
  private dias = new Map<string, DiaCumplido>();

  constructor(iniciales: DiaCumplido[] = []) {
    iniciales.forEach((d) => this.dias.set(d.fecha, d));
  }

  async obtenerTodos(): Promise<DiaCumplido[]> {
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

describe('HU-002 (a) · Registrar un día cumplido', () => {
  test('Escenario: Daniela hace la sesión corta en un día pesado', async () => {
    const repositorio = new RepositorioEnMemoria();

    const resultado = await registrarDiaCumplido(
      { nivel: '15 segundos' },
      { repositorio, hoy: '2027-01-06' },
    );

    expect(resultado).toEqual({
      ok: true,
      dia: { fecha: '2027-01-06', nivel: '15 segundos' },
      nuevo: true,
      diasCumplidos: 1,
    });
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos' },
    ]);
  });

  test('Escenario: Daniela hace la sesión larga un día tranquilo', async () => {
    const repositorio = new RepositorioEnMemoria();

    const resultado = await registrarDiaCumplido(
      { nivel: '5 minutos' },
      { repositorio, hoy: '2027-01-09' },
    );

    expect(resultado).toMatchObject({
      ok: true,
      dia: { fecha: '2027-01-09', nivel: '5 minutos' },
      nuevo: true,
    });
  });

  test('Escenario: Un día no se cuenta dos veces', async () => {
    const repositorio = new RepositorioEnMemoria([
      { fecha: '2027-01-06', nivel: '15 segundos' },
    ]);

    const resultado = await registrarDiaCumplido(
      { nivel: '5 minutos' },
      { repositorio, hoy: '2027-01-06' },
    );

    expect(resultado).toEqual({
      ok: true,
      dia: { fecha: '2027-01-06', nivel: '15 segundos' },
      nuevo: false,
      diasCumplidos: 1,
    });
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos' },
    ]);
  });

  test('Escenario: La sesión que cruza la medianoche cuenta en la fecha de "Terminé"', async () => {
    const repositorio = new RepositorioEnMemoria();

    // La sesión empezó a las 23:58 del 2027-01-10; "Terminé" se toca a las 00:03 del 2027-01-11.
    // Quien llama calcula `hoy` en ese momento, así que el dominio recibe 2027-01-11.
    const resultado = await registrarDiaCumplido(
      { nivel: '5 minutos' },
      { repositorio, hoy: '2027-01-11' },
    );

    expect(resultado).toMatchObject({
      ok: true,
      dia: { fecha: '2027-01-11' },
    });
    const fechas = (await repositorio.obtenerTodos()).map((d) => d.fecha);
    expect(fechas).toEqual(['2027-01-11']);
    expect(fechas).not.toContain('2027-01-10');
  });

  test('Escenario: Tocar "Terminé" dos veces seguidas no duplica el día', async () => {
    const repositorio = new RepositorioEnMemoria();
    const contexto = { repositorio, hoy: '2027-01-08' };

    const [primero, segundo] = await Promise.all([
      registrarDiaCumplido({ nivel: '1 minuto' }, contexto),
      registrarDiaCumplido({ nivel: '1 minuto' }, contexto),
    ]);

    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '1 minuto' },
    ]);
    expect([primero, segundo].filter((r) => r.ok && r.nuevo)).toHaveLength(1);
    expect(primero).toMatchObject({ diasCumplidos: 1 });
    expect(segundo).toMatchObject({ diasCumplidos: 1 });
  });

  test('Escenario: El dispositivo no puede guardar el día', async () => {
    const repositorioQueFalla: RepositorioDiasCumplidos = {
      obtenerTodos: async () => [],
      guardarSiNoExiste: async () => {
        throw new Error('almacenamiento lleno');
      },
      guardarEmocionSiNoHay: async () => null,
    };

    const resultado = await registrarDiaCumplido(
      { nivel: '15 segundos' },
      { repositorio: repositorioQueFalla, hoy: '2027-01-08' },
    );

    expect(resultado).toEqual({
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR',
      mensaje: 'No pudimos guardar tu día. Inténtalo de nuevo',
    });
  });

  test('Regla R4: días distintos suman, cada uno con su nivel', async () => {
    const repositorio = new RepositorioEnMemoria();

    await registrarDiaCumplido({ nivel: '15 segundos' }, { repositorio, hoy: '2027-01-06' });
    await registrarDiaCumplido({ nivel: '1 minuto' }, { repositorio, hoy: '2027-01-07' });
    const resultado = await registrarDiaCumplido(
      { nivel: '5 minutos' },
      { repositorio, hoy: '2027-01-09' },
    );

    expect(resultado).toMatchObject({ ok: true, nuevo: true, diasCumplidos: 3 });
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos' },
      { fecha: '2027-01-07', nivel: '1 minuto' },
      { fecha: '2027-01-09', nivel: '5 minutos' },
    ]);
  });

  test('Regla R7: no hay tope de días cumplidos en la parte (a)', async () => {
    const repositorio = new RepositorioEnMemoria();
    let resultado;

    for (let i = 0; i < 70; i++) {
      const fecha = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
      resultado = await registrarDiaCumplido(
        { nivel: '15 segundos' },
        { repositorio, hoy: fecha },
      );
    }

    expect(resultado).toMatchObject({ ok: true, diasCumplidos: 70 });
  });
});
