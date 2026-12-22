// Cómo se muestran los avisos cuando la app está abierta (HU-004). Decisión de la spec: como
// banner y en la lista, sin sonido ni cifra en el ícono: un aviso amable, sin insistir.
// Hay que llamarla una vez al arrancar la app, antes de que pueda llegar un aviso.

import * as Notifications from 'expo-notifications';

export function configurarManejadorDeAvisos(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}
