// Almacén local del consentimiento y del ID anónimo (RT-01, R3, R8 y R13). Solo en el dispositivo.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { AlmacenDeUsoAsyncStorage } from './almacen-de-uso-asyncstorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const ID = '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c';

describe('AlmacenDeUsoAsyncStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('sin nada guardado no hay consentimiento ni ID', async () => {
    const almacen = new AlmacenDeUsoAsyncStorage();

    expect(await almacen.obtenerConsentimiento()).toBeNull();
    expect(await almacen.obtenerId()).toBeNull();
  });

  test.each(['aceptado', 'rechazado'] as const)(
    'guarda y lee el consentimiento "%s"',
    async (c) => {
      await new AlmacenDeUsoAsyncStorage().guardarConsentimiento(c);

      expect(await new AlmacenDeUsoAsyncStorage().obtenerConsentimiento()).toBe(c);
    },
  );

  test('guarda y lee el ID', async () => {
    await new AlmacenDeUsoAsyncStorage().guardarId(ID);

    expect(await new AlmacenDeUsoAsyncStorage().obtenerId()).toBe(ID);
  });

  test.each(['', 'quizas', 'ACEPTADO', '{"a":1}'])(
    'un consentimiento guardado inválido ("%s") se lee como sin responder',
    async (basura) => {
      await AsyncStorage.setItem('candil:uso:consentimiento', basura);

      expect(await new AlmacenDeUsoAsyncStorage().obtenerConsentimiento()).toBeNull();
    },
  );

  test('el consentimiento y el ID son independientes', async () => {
    const almacen = new AlmacenDeUsoAsyncStorage();
    await almacen.guardarId(ID);
    await almacen.guardarConsentimiento('rechazado');
    await almacen.guardarConsentimiento('aceptado');

    expect(await almacen.obtenerId()).toBe(ID);
  });

  test('si AsyncStorage falla al leer, el error se propaga (lo capta el dominio)', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('sin lectura'));

    await expect(new AlmacenDeUsoAsyncStorage().obtenerConsentimiento()).rejects.toThrow();
  });
});
