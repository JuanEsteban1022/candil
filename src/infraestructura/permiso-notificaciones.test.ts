// Pruebas del permiso de notificaciones de HU-001 (expo-notifications simulado).

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import {
  CANAL_RECORDATORIOS,
  solicitarPermisoNotificaciones,
} from './permiso-notificaciones';

jest.mock('expo-notifications', () => ({
  requestPermissionsAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 5 },
}));

const solicitar = Notifications.requestPermissionsAsync as jest.Mock;
const crearCanal = Notifications.setNotificationChannelAsync as jest.Mock;

describe('solicitarPermisoNotificaciones', () => {
  test('devuelve true si el usuario concede el permiso', async () => {
    solicitar.mockResolvedValueOnce({ granted: true });

    expect(await solicitarPermisoNotificaciones()).toBe(true);
  });

  test('devuelve false si el usuario rechaza el permiso', async () => {
    solicitar.mockResolvedValueOnce({ granted: false });

    expect(await solicitarPermisoNotificaciones()).toBe(false);
  });

  test('devuelve false, sin lanzar, si la solicitud falla', async () => {
    solicitar.mockRejectedValueOnce(new Error('no disponible'));

    expect(await solicitarPermisoNotificaciones()).toBe(false);
  });
});

// En Android 13 o superior el aviso del sistema solo aparece si ya existe un canal de
// notificaciones (por verificar en un Android real). Por eso se crea antes de pedir el permiso.
describe('solicitarPermisoNotificaciones en Android', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
    crearCanal.mockReset();
    solicitar.mockReset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('crea el canal de recordatorios con su nombre antes de pedir el permiso', async () => {
    crearCanal.mockResolvedValue(null);
    solicitar.mockResolvedValue({ granted: true });

    await solicitarPermisoNotificaciones();

    expect(crearCanal).toHaveBeenCalledTimes(1);
    expect(crearCanal).toHaveBeenCalledWith(CANAL_RECORDATORIOS, {
      name: 'Recordatorios',
      importance: 5,
    });
    expect(crearCanal.mock.invocationCallOrder[0]).toBeLessThan(
      solicitar.mock.invocationCallOrder[0],
    );
  });

  test('el canal se llama "recordatorios", el mismo que usará HU-004 para programar avisos', () => {
    expect(CANAL_RECORDATORIOS).toBe('recordatorios');
  });

  test('devuelve el resultado del permiso', async () => {
    crearCanal.mockResolvedValue(null);
    solicitar.mockResolvedValue({ granted: false });

    expect(await solicitarPermisoNotificaciones()).toBe(false);
  });

  test('si falla crear el canal, igual pide el permiso', async () => {
    crearCanal.mockRejectedValue(new Error('no se pudo crear el canal'));
    solicitar.mockResolvedValue({ granted: true });

    expect(await solicitarPermisoNotificaciones()).toBe(true);
    expect(solicitar).toHaveBeenCalledTimes(1);
  });

  test('sigue sin lanzar si también falla la solicitud del permiso', async () => {
    crearCanal.mockResolvedValue(null);
    solicitar.mockRejectedValue(new Error('no disponible'));

    expect(await solicitarPermisoNotificaciones()).toBe(false);
  });
});

describe('solicitarPermisoNotificaciones en iOS', () => {
  test('no crea ningún canal (no existen en iOS)', async () => {
    crearCanal.mockReset();
    solicitar.mockReset();
    solicitar.mockResolvedValue({ granted: true });

    await solicitarPermisoNotificaciones();

    expect(Platform.OS).toBe('ios');
    expect(crearCanal).not.toHaveBeenCalled();
  });
});
