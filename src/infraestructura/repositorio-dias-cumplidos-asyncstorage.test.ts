// Pruebas del repositorio de días cumplidos de HU-002 (a) con AsyncStorage (mock oficial).
// Fuente: specs/HU-002/spec.md, reglas R4, R5, R6 y R8.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { registrarDiaCumplido } from '../dominio/dias-cumplidos';
import { RepositorioDiasCumplidosAsyncStorage } from './repositorio-dias-cumplidos-asyncstorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);

const CLAVE = 'candil:dias-cumplidos';

describe('RepositorioDiasCumplidosAsyncStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
  });

  test('no hay días al empezar', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    expect(await repositorio.obtenerTodos()).toEqual([]);
  });

  test('guarda un día nuevo y lo devuelve al leer', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    const resultado = await repositorio.guardarSiNoExiste({
      fecha: '2027-01-06',
      nivel: '15 segundos',
    });

    expect(resultado).toEqual({
      dia: { fecha: '2027-01-06', nivel: '15 segundos' },
      creado: true,
      total: 1,
    });
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos' },
    ]);
  });

  test('los datos sobreviven a una instancia nueva del repositorio', async () => {
    await new RepositorioDiasCumplidosAsyncStorage().guardarSiNoExiste({
      fecha: '2027-01-06',
      nivel: '1 minuto',
    });

    const otra = new RepositorioDiasCumplidosAsyncStorage();

    expect(await otra.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '1 minuto' },
    ]);
  });

  test('no pisa un día ya registrado: se conserva el nivel del primero', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-06', nivel: '15 segundos' });

    const resultado = await repositorio.guardarSiNoExiste({
      fecha: '2027-01-06',
      nivel: '5 minutos',
    });

    expect(resultado).toEqual({
      dia: { fecha: '2027-01-06', nivel: '15 segundos' },
      creado: false,
      total: 1,
    });
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos' },
    ]);
  });

  test('R5: dos guardados simultáneos del mismo día dejan uno solo, con el nivel del primero', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    const [primero, segundo] = await Promise.all([
      repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '1 minuto' }),
      repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '5 minutos' }),
    ]);

    expect(primero.creado).toBe(true);
    expect(segundo.creado).toBe(false);
    expect(segundo.dia.nivel).toBe('1 minuto');
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '1 minuto' },
    ]);
  });

  test('guardados simultáneos de días distintos no se pierden entre sí', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    await Promise.all([
      repositorio.guardarSiNoExiste({ fecha: '2027-01-06', nivel: '15 segundos' }),
      repositorio.guardarSiNoExiste({ fecha: '2027-01-07', nivel: '1 minuto' }),
      repositorio.guardarSiNoExiste({ fecha: '2027-01-09', nivel: '5 minutos' }),
    ]);

    expect(await repositorio.obtenerTodos()).toHaveLength(3);
  });

  test('devuelve los días ordenados por fecha', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-09', nivel: '5 minutos' });
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-06', nivel: '15 segundos' });

    const fechas = (await repositorio.obtenerTodos()).map((d) => d.fecha);

    expect(fechas).toEqual(['2027-01-06', '2027-01-09']);
  });

  test('R8: datos corruptos se tratan como vacíos', async () => {
    await AsyncStorage.setItem(CLAVE, '{no es json');
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    expect(await repositorio.obtenerTodos()).toEqual([]);
  });

  test('R8: se ignoran las entradas inválidas y se conservan las válidas', async () => {
    await AsyncStorage.setItem(
      CLAVE,
      JSON.stringify({
        '2027-01-06': { nivel: '15 segundos' },
        '2027-01-07': { nivel: 'un nivel que no existe' },
        'no-es-fecha': { nivel: '1 minuto' },
        '2027-01-08': 'basura',
      }),
    );
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos' },
    ]);
  });

  test('R6: si el almacenamiento falla al guardar, propaga el error y no deja el día', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('almacenamiento lleno'));

    await expect(
      repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '15 segundos' }),
    ).rejects.toThrow('almacenamiento lleno');
    expect(await repositorio.obtenerTodos()).toEqual([]);
  });

  test('un fallo al guardar no bloquea los guardados siguientes', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('almacenamiento lleno'));

    await expect(
      repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '15 segundos' }),
    ).rejects.toThrow();
    const resultado = await repositorio.guardarSiNoExiste({
      fecha: '2027-01-08',
      nivel: '15 segundos',
    });

    expect(resultado.creado).toBe(true);
  });

  // ───────────── HU-003 · emoción opcional (specs/HU-003/spec.md, R3, R5, R7 y R8) ─────────────

  test('HU-003: guarda la emoción en un día cumplido y la devuelve al leer', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-07', nivel: '1 minuto' });

    const resultado = await repositorio.guardarEmocionSiNoHay('2027-01-07', 'Agradecido');

    expect(resultado).toEqual({
      dia: { fecha: '2027-01-07', nivel: '1 minuto', emocion: 'Agradecido' },
      aplicada: true,
    });
    expect(await new RepositorioDiasCumplidosAsyncStorage().obtenerTodos()).toEqual([
      { fecha: '2027-01-07', nivel: '1 minuto', emocion: 'Agradecido' },
    ]);
  });

  test('HU-003 R3: la primera emoción gana y no se cambia', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '15 segundos' });
    await repositorio.guardarEmocionSiNoHay('2027-01-08', 'En paz');

    const resultado = await repositorio.guardarEmocionSiNoHay('2027-01-08', 'Fortalecido');

    expect(resultado).toEqual({
      dia: { fecha: '2027-01-08', nivel: '15 segundos', emocion: 'En paz' },
      aplicada: false,
    });
  });

  test('HU-003: devuelve null y no crea ningún día si ese día no existe', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    expect(await repositorio.guardarEmocionSiNoHay('2027-01-08', 'En paz')).toBeNull();
    expect(await repositorio.obtenerTodos()).toEqual([]);
  });

  test('HU-003 R3: dos emociones simultáneas dejan una sola, la del primero', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '15 segundos' });

    const [primero, segundo] = await Promise.all([
      repositorio.guardarEmocionSiNoHay('2027-01-08', 'En paz'),
      repositorio.guardarEmocionSiNoHay('2027-01-08', 'Fortalecido'),
    ]);

    expect(primero?.aplicada).toBe(true);
    expect(segundo?.aplicada).toBe(false);
    expect((await repositorio.obtenerTodos())[0].emocion).toBe('En paz');
  });

  test('HU-003 R8: emoción y día nuevo simultáneos no se pierden entre sí', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-06', nivel: '15 segundos' });

    await Promise.all([
      repositorio.guardarEmocionSiNoHay('2027-01-06', 'En paz'),
      repositorio.guardarSiNoExiste({ fecha: '2027-01-07', nivel: '1 minuto' }),
    ]);

    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos', emocion: 'En paz' },
      { fecha: '2027-01-07', nivel: '1 minuto' },
    ]);
  });

  test('HU-003: guardar un día nuevo no borra las emociones de los demás', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-06', nivel: '15 segundos' });
    await repositorio.guardarEmocionSiNoHay('2027-01-06', 'Agradecido');

    await repositorio.guardarSiNoExiste({ fecha: '2027-01-07', nivel: '5 minutos' });

    expect((await repositorio.obtenerTodos())[0].emocion).toBe('Agradecido');
  });

  test('HU-003: registrar de nuevo un día con emoción devuelve el día con su emoción', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '1 minuto' });
    await repositorio.guardarEmocionSiNoHay('2027-01-08', 'En paz');

    const resultado = await repositorio.guardarSiNoExiste({
      fecha: '2027-01-08',
      nivel: '5 minutos',
    });

    expect(resultado.creado).toBe(false);
    expect(resultado.dia).toEqual({
      fecha: '2027-01-08',
      nivel: '1 minuto',
      emocion: 'En paz',
    });
  });

  test('Escenario: los días anteriores sin emoción siguen siendo válidos (R7)', async () => {
    await AsyncStorage.setItem(
      CLAVE,
      JSON.stringify({
        '2027-01-06': { nivel: '15 segundos' },
        '2027-01-07': { nivel: '1 minuto' },
      }),
    );
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    const dias = await repositorio.obtenerTodos();

    expect(dias).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos' },
      { fecha: '2027-01-07', nivel: '1 minuto' },
    ]);
    expect(dias[0]).not.toHaveProperty('emocion');
  });

  test('R7: una emoción inválida guardada se ignora pero el día se conserva', async () => {
    await AsyncStorage.setItem(
      CLAVE,
      JSON.stringify({ '2027-01-06': { nivel: '15 segundos', emocion: 'Furioso' } }),
    );
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();

    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '15 segundos' },
    ]);
    // Al no contar como emoción, una válida sí se puede guardar.
    const resultado = await repositorio.guardarEmocionSiNoHay('2027-01-06', 'En paz');
    expect(resultado?.aplicada).toBe(true);
  });

  test('R5: si falla el guardado de la emoción, el día sigue sin emoción y los siguientes guardados funcionan', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    await repositorio.guardarSiNoExiste({ fecha: '2027-01-08', nivel: '15 segundos' });
    jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('almacenamiento lleno'));

    await expect(
      repositorio.guardarEmocionSiNoHay('2027-01-08', 'Fortalecido'),
    ).rejects.toThrow('almacenamiento lleno');
    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '15 segundos' },
    ]);

    const reintento = await repositorio.guardarEmocionSiNoHay('2027-01-08', 'Fortalecido');
    expect(reintento?.aplicada).toBe(true);
  });

  test('integración: registrarDiaCumplido con este repositorio cuenta el día una sola vez', async () => {
    const repositorio = new RepositorioDiasCumplidosAsyncStorage();
    const contexto = { repositorio, hoy: '2027-01-08' };

    await Promise.all([
      registrarDiaCumplido({ nivel: '1 minuto' }, contexto),
      registrarDiaCumplido({ nivel: '1 minuto' }, contexto),
    ]);

    expect(await repositorio.obtenerTodos()).toEqual([
      { fecha: '2027-01-08', nivel: '1 minuto' },
    ]);
  });
});
