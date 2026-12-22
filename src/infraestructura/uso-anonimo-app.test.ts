// El cableado real de RT-01: almacenamiento, envío por HTTP y configuración (R9, R12 y R14).
// AsyncStorage y fetch son dobles; el resto es el código real.

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Habito } from '../dominio/configurar-habito';
import type { DiaCumplido } from '../dominio/dias-cumplidos';
import { esIdAnonimo } from '../dominio/uso-anonimo';
import {
  direccionDelServicio,
  enviarUsoActual,
  responderConsentimientoActual,
  versionDeLaApp,
} from './uso-anonimo-app';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16).fill(0x42) }));

const HABITO: Habito = {
  disciplina: 'Lectura de un Salmo',
  ancla: 'Antes de dormir',
  hora: '22:30',
  fechaOnboarding: '2027-01-04',
};
const DIAS: DiaCumplido[] = [{ fecha: '2027-01-05', nivel: '1 minuto', emocion: 'En paz' }];

const DIRECCION = 'https://uso.candil.example/registrar';
const fetchOriginal = globalThis.fetch;

describe('uso anónimo (cableado)', () => {
  const fetchFn = jest.fn();

  beforeEach(async () => {
    await AsyncStorage.clear();
    fetchFn.mockReset().mockResolvedValue({ ok: true, status: 204 });
    globalThis.fetch = fetchFn as never;
    delete process.env.EXPO_PUBLIC_USO_ANONIMO_URL;
  });

  afterAll(() => {
    globalThis.fetch = fetchOriginal;
  });

  test('R12: sin dirección configurada la dirección es vacía y no se envía nada', async () => {
    await AsyncStorage.setItem('candil:uso:consentimiento', 'aceptado');

    expect(direccionDelServicio()).toBe('');
    expect(await enviarUsoActual(HABITO, DIAS)).toEqual({ enviado: false });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  test('la dirección sale de EXPO_PUBLIC_USO_ANONIMO_URL', () => {
    process.env.EXPO_PUBLIC_USO_ANONIMO_URL = DIRECCION;

    expect(direccionDelServicio()).toBe(DIRECCION);
  });

  test('la versión de la app es un texto', () => {
    expect(typeof versionDeLaApp()).toBe('string');
    expect(versionDeLaApp().length).toBeGreaterThan(0);
  });

  test('R12: con una dirección http no se envía', async () => {
    process.env.EXPO_PUBLIC_USO_ANONIMO_URL = 'http://uso.candil.example/registrar';
    await AsyncStorage.setItem('candil:uso:consentimiento', 'aceptado');

    expect(await enviarUsoActual(HABITO, DIAS)).toEqual({ enviado: false });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  test('Escenario: al aceptar se guarda la respuesta, se crea el ID y se envía la foto', async () => {
    process.env.EXPO_PUBLIC_USO_ANONIMO_URL = DIRECCION;

    const r = await responderConsentimientoActual('aceptado', HABITO, []);

    expect(r).toEqual({ guardado: true });
    expect(await AsyncStorage.getItem('candil:uso:consentimiento')).toBe('aceptado');
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const cuerpo = JSON.parse(fetchFn.mock.calls[0][1].body);
    expect(cuerpo).toEqual({
      id: expect.any(String),
      onboarding: '2027-01-04',
      dias: [],
      version: versionDeLaApp(),
    });
    expect(esIdAnonimo(cuerpo.id)).toBe(true);
    expect(await AsyncStorage.getItem('candil:uso:id')).toBe(cuerpo.id);
  });

  test('Escenario: la foto enviada no lleva nada sensible', async () => {
    process.env.EXPO_PUBLIC_USO_ANONIMO_URL = DIRECCION;
    await responderConsentimientoActual('aceptado', HABITO, []);

    await enviarUsoActual(HABITO, DIAS);

    for (const [, init] of fetchFn.mock.calls) {
      for (const sensible of ['Lectura de un Salmo', 'Antes de dormir', '22:30', 'En paz']) {
        expect(init.body).not.toContain(sensible);
      }
    }
  });

  test('Escenario: al cumplir un día se actualiza la foto con el mismo ID', async () => {
    process.env.EXPO_PUBLIC_USO_ANONIMO_URL = DIRECCION;
    await responderConsentimientoActual('aceptado', HABITO, []);

    await enviarUsoActual(HABITO, DIAS);

    const [primera, segunda] = fetchFn.mock.calls.map(([, init]) => JSON.parse(init.body));
    expect(segunda.id).toBe(primera.id);
    expect(segunda.dias).toEqual([{ fecha: '2027-01-05', nivel: '1 minuto' }]);
  });

  test('Escenario: al rechazar no se envía nada nunca', async () => {
    process.env.EXPO_PUBLIC_USO_ANONIMO_URL = DIRECCION;

    await responderConsentimientoActual('rechazado', HABITO, []);
    await enviarUsoActual(HABITO, DIAS);

    expect(fetchFn).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem('candil:uso:id')).toBeNull();
  });

  test('Escenario: un servidor caído no se nota', async () => {
    process.env.EXPO_PUBLIC_USO_ANONIMO_URL = DIRECCION;
    fetchFn.mockResolvedValue({ ok: false, status: 500 });
    await AsyncStorage.setItem('candil:uso:consentimiento', 'aceptado');

    await expect(enviarUsoActual(HABITO, DIAS)).resolves.toEqual({ enviado: false });
  });
});
