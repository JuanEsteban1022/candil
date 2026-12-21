// Permiso de notificaciones de HU-001. Programar el recordatorio es de HU-004.

import * as Notifications from 'expo-notifications';

// Lanza el aviso nativo de permiso. Devuelve si el usuario lo concedió.
// Nunca lanza: si falla, el onboarding continúa igual (R6 de la spec).
export async function solicitarPermisoNotificaciones(): Promise<boolean> {
  try {
    const respuesta = await Notifications.requestPermissionsAsync();
    return respuesta.granted;
  } catch {
    return false;
  }
}
