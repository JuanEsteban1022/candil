// Permiso de notificaciones de HU-001. Programar el recordatorio es de HU-004.

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Canal de Android de los recordatorios. HU-004 programa sus avisos en este mismo canal.
// Importancia por defecto (suena y aparece en la bandeja, sin ventana emergente): es un aviso
// amable. Ojo: en Android la importancia de un canal ya creado no se puede subir desde la app;
// la persona la cambia en los ajustes del teléfono.
export const CANAL_RECORDATORIOS = 'recordatorios';

// En Android 13 o superior el aviso del sistema solo aparece si ya existe un canal de
// notificaciones (por verificar en un Android real), así que se crea antes de pedir el permiso.
export async function crearCanalDeRecordatorios(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  try {
    await Notifications.setNotificationChannelAsync(CANAL_RECORDATORIOS, {
      name: 'Recordatorios',
      // eslint-disable-next-line import/namespace -- falso positivo: se reexporta con `export *`
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  } catch {
    // Sin canal igual se intenta pedir el permiso: no se bloquea el onboarding por esto.
  }
}

// Lanza el aviso nativo de permiso. Devuelve si el usuario lo concedió.
// Nunca lanza: si falla, el onboarding continúa igual (R6 de la spec).
export async function solicitarPermisoNotificaciones(): Promise<boolean> {
  try {
    await crearCanalDeRecordatorios();
    const respuesta = await Notifications.requestPermissionsAsync();
    return respuesta.granted;
  } catch {
    return false;
  }
}
