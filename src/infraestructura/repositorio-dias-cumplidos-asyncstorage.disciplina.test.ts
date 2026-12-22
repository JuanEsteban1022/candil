// La disciplina del día en el almacenamiento (HU-007, R9, R10 y R14). Fuente: specs/HU-007/spec.md.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { RepositorioDiasCumplidosAsyncStorage } from './repositorio-dias-cumplidos-asyncstorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const CLAVE = 'candil:dias-cumplidos';

describe('RepositorioDiasCumplidosAsyncStorage · disciplina', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('guarda y lee la disciplina del día', async () => {
    const repo = new RepositorioDiasCumplidosAsyncStorage();

    const r = await repo.guardarSiNoExiste({
      fecha: '2027-01-05',
      nivel: '1 minuto',
      disciplina: 'Lectura de un Salmo',
    });

    expect(r.dia).toEqual({
      fecha: '2027-01-05',
      nivel: '1 minuto',
      disciplina: 'Lectura de un Salmo',
    });
    expect(await new RepositorioDiasCumplidosAsyncStorage().obtenerTodos()).toEqual([
      { fecha: '2027-01-05', nivel: '1 minuto', disciplina: 'Lectura de un Salmo' },
    ]);
    expect(JSON.parse((await AsyncStorage.getItem(CLAVE)) as string)).toEqual({
      '2027-01-05': { nivel: '1 minuto', disciplina: 'Lectura de un Salmo' },
    });
  });

  test('un día guardado sin disciplina (anterior a HU-007) se lee sin ese campo', async () => {
    await AsyncStorage.setItem(CLAVE, JSON.stringify({ '2027-01-05': { nivel: '5 minutos' } }));

    const dias = await new RepositorioDiasCumplidosAsyncStorage().obtenerTodos();

    expect(dias).toEqual([{ fecha: '2027-01-05', nivel: '5 minutos' }]);
    expect(Object.keys(dias[0])).not.toContain('disciplina');
  });

  test.each(['Meditación', '', 5, null, ['Oración guiada']])(
    'R14: una disciplina inválida (%p) se ignora y el día se conserva',
    async (disciplina) => {
      await AsyncStorage.setItem(
        CLAVE,
        JSON.stringify({ '2027-01-05': { nivel: '1 minuto', disciplina } }),
      );

      expect(await new RepositorioDiasCumplidosAsyncStorage().obtenerTodos()).toEqual([
        { fecha: '2027-01-05', nivel: '1 minuto' },
      ]);
    },
  );

  test('R9: gana el primer registro, también para la disciplina', async () => {
    const repo = new RepositorioDiasCumplidosAsyncStorage();
    await repo.guardarSiNoExiste({
      fecha: '2027-01-05',
      nivel: '5 minutos',
      disciplina: 'Oración guiada',
    });

    const r = await repo.guardarSiNoExiste({
      fecha: '2027-01-05',
      nivel: '15 segundos',
      disciplina: 'Lectura de un Salmo',
    });

    expect(r.creado).toBe(false);
    expect(r.dia).toEqual({
      fecha: '2027-01-05',
      nivel: '5 minutos',
      disciplina: 'Oración guiada',
    });
  });

  test('guardar la emoción conserva la disciplina del día', async () => {
    const repo = new RepositorioDiasCumplidosAsyncStorage();
    await repo.guardarSiNoExiste({
      fecha: '2027-01-05',
      nivel: '1 minuto',
      disciplina: 'Lectura de un Salmo',
    });

    const r = await repo.guardarEmocionSiNoHay('2027-01-05', 'En paz');

    expect(r?.dia).toEqual({
      fecha: '2027-01-05',
      nivel: '1 minuto',
      disciplina: 'Lectura de un Salmo',
      emocion: 'En paz',
    });
    expect((await repo.obtenerTodos())[0].disciplina).toBe('Lectura de un Salmo');
  });

  test('un día sin disciplina sigue sin ella tras guardar la emoción', async () => {
    await AsyncStorage.setItem(CLAVE, JSON.stringify({ '2027-01-05': { nivel: '1 minuto' } }));
    const repo = new RepositorioDiasCumplidosAsyncStorage();

    await repo.guardarEmocionSiNoHay('2027-01-05', 'Agradecido');

    expect((await repo.obtenerTodos())[0]).toEqual({
      fecha: '2027-01-05',
      nivel: '1 minuto',
      emocion: 'Agradecido',
    });
  });

  test('sin disciplina en la entrada no se guarda el campo', async () => {
    const repo = new RepositorioDiasCumplidosAsyncStorage();

    await repo.guardarSiNoExiste({ fecha: '2027-01-05', nivel: '15 segundos' });

    expect(JSON.parse((await AsyncStorage.getItem(CLAVE)) as string)).toEqual({
      '2027-01-05': { nivel: '15 segundos' },
    });
  });
});
