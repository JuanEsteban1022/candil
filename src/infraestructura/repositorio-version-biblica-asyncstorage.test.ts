// Pruebas del guardado de la versión bíblica elegida con AsyncStorage (specs/version-biblica, R6).

import AsyncStorage from '@react-native-async-storage/async-storage';

import { RepositorioVersionBiblicaAsyncStorage } from './repositorio-version-biblica-asyncstorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('RepositorioVersionBiblicaAsyncStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('guarda la versión y la devuelve al leerla', async () => {
    const repositorio = new RepositorioVersionBiblicaAsyncStorage();

    await repositorio.guardar('rvr09');

    expect(await repositorio.obtener()).toBe('rvr09');
  });

  test('devuelve null si todavía no se eligió ninguna', async () => {
    expect(await new RepositorioVersionBiblicaAsyncStorage().obtener()).toBeNull();
  });

  test('guardar otra versión reemplaza la anterior', async () => {
    const repositorio = new RepositorioVersionBiblicaAsyncStorage();

    await repositorio.guardar('rvr09');
    await repositorio.guardar('otra');

    expect(await repositorio.obtener()).toBe('otra');
  });

  test('devuelve null si lo guardado no es un texto con contenido', async () => {
    await AsyncStorage.setItem('candil:version-biblica', '');
    expect(await new RepositorioVersionBiblicaAsyncStorage().obtener()).toBeNull();
  });

  test('se guarda en su propia clave, sin tocar el hábito', async () => {
    await AsyncStorage.setItem('candil:habito', '{"x":1}');

    await new RepositorioVersionBiblicaAsyncStorage().guardar('rvr09');

    expect(await AsyncStorage.getItem('candil:habito')).toBe('{"x":1}');
    expect(await AsyncStorage.getItem('candil:version-biblica')).toBe('rvr09');
  });
});
