// Manejador de los avisos con la app abierta (HU-004, paso C). Decisión de la spec: se muestran
// como banner y en la lista, sin sonido ni cifra en el ícono.

import * as Notifications from 'expo-notifications';

import { configurarManejadorDeAvisos } from './configurar-notificaciones';

jest.mock('expo-notifications', () => ({ setNotificationHandler: jest.fn() }));

const instalar = Notifications.setNotificationHandler as jest.Mock;

describe('configurarManejadorDeAvisos', () => {
  beforeEach(() => instalar.mockReset());

  test('instala un manejador de notificaciones', () => {
    configurarManejadorDeAvisos();

    expect(instalar).toHaveBeenCalledTimes(1);
    expect(typeof instalar.mock.calls[0][0].handleNotification).toBe('function');
  });

  test('con la app abierta muestra el aviso como banner y en la lista, sin sonido ni cifra', async () => {
    configurarManejadorDeAvisos();

    const comportamiento = await instalar.mock.calls[0][0].handleNotification();

    expect(comportamiento).toEqual({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    });
  });
});
