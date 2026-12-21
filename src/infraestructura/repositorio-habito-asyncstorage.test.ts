// Pruebas del repositorio de HU-001 con AsyncStorage (mock oficial del paquete).

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Habito } from '../dominio/configurar-habito';
import { RepositorioHabitoAsyncStorage } from './repositorio-habito-asyncstorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

describe('RepositorioHabitoAsyncStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('guarda el hábito y lo devuelve al leerlo', async () => {
    const repositorio = new RepositorioHabitoAsyncStorage();

    await repositorio.guardar(HABITO);

    expect(await repositorio.obtener()).toEqual(HABITO);
  });

  test('devuelve null si todavía no hay hábito guardado', async () => {
    const repositorio = new RepositorioHabitoAsyncStorage();

    expect(await repositorio.obtener()).toBeNull();
  });

  test('devuelve null si los datos guardados están corruptos', async () => {
    await AsyncStorage.setItem('candil:habito', '{no es json');
    const repositorio = new RepositorioHabitoAsyncStorage();

    expect(await repositorio.obtener()).toBeNull();
  });

  test('devuelve null si los datos guardados no tienen la forma de un hábito', async () => {
    await AsyncStorage.setItem(
      'candil:habito',
      JSON.stringify({ disciplina: 'Otra cosa', hora: 7 }),
    );
    const repositorio = new RepositorioHabitoAsyncStorage();

    expect(await repositorio.obtener()).toBeNull();
  });

  test('propaga el error si el almacenamiento falla al guardar', async () => {
    const repositorio = new RepositorioHabitoAsyncStorage();
    jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('almacenamiento lleno'));

    await expect(repositorio.guardar(HABITO)).rejects.toThrow(
      'almacenamiento lleno',
    );
  });
});
