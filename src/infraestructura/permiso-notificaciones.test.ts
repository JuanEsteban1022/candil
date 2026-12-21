// Pruebas del permiso de notificaciones de HU-001 (expo-notifications simulado).

import * as Notifications from 'expo-notifications';

import { solicitarPermisoNotificaciones } from './permiso-notificaciones';

jest.mock('expo-notifications', () => ({
  requestPermissionsAsync: jest.fn(),
}));

const solicitar = Notifications.requestPermissionsAsync as jest.Mock;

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
