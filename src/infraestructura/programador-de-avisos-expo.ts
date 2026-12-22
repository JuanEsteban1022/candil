// Adaptador de expo-notifications que implementa ProgramadorDeAvisos (HU-004, paso C).
// Reglas: specs/HU-004/spec.md y docs/adr/0002-recordatorios-locales.md.
// Los errores del sistema se propagan: el dominio los captura y los trata como un fallo
// recuperable (se reintenta la próxima vez que se abre la app).

import * as Notifications from 'expo-notifications';
import { PermissionStatus } from 'expo';
import { Platform } from 'react-native';

import type {
  AvisoPlanificado,
  EstadoDelPermiso,
  ProgramadorDeAvisos,
} from '../dominio/recordatorios';
import { fechaYHoraADate } from './fecha';
import { CANAL_RECORDATORIOS, crearCanalDeRecordatorios } from './permiso-notificaciones';

export class ProgramadorDeAvisosExpo implements ProgramadorDeAvisos {
  // El canal de Android se asegura una sola vez por instancia, antes del primer aviso: así
  // también funciona en instalaciones que nunca pasaron por la creación del canal del onboarding.
  private canal: Promise<void> | null = null;

  private asegurarCanal(): Promise<void> {
    if (this.canal === null) {
      this.canal = crearCanalDeRecordatorios();
    }
    return this.canal;
  }

  async estadoDelPermiso(): Promise<EstadoDelPermiso> {
    const permisos = await Notifications.getPermissionsAsync();
    if (permisos.granted) {
      return 'concedido';
    }
    // Un rechazo, aunque todavía permita volver a preguntar, cuenta como denegado: el inicio
    // lleva a los ajustes del teléfono.
    return permisos.status === PermissionStatus.UNDETERMINED ? 'sin-preguntar' : 'denegado';
  }

  async cancelarTodos(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  async cancelar(id: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(id);
  }

  async programar(aviso: AvisoPlanificado): Promise<void> {
    await this.asegurarCanal();
    await Notifications.scheduleNotificationAsync({
      identifier: aviso.id,
      content: { title: aviso.titulo, body: aviso.texto },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fechaYHoraADate(aviso.fecha, aviso.hora),
        ...(Platform.OS === 'android' ? { channelId: CANAL_RECORDATORIOS } : {}),
      },
    });
  }
}
