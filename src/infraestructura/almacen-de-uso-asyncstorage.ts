// Almacenamiento local del consentimiento y del ID anónimo de RT-01 (solo en el dispositivo).
// Implementa AlmacenDeUso del dominio. Los errores de AsyncStorage se propagan: los capta el dominio.

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AlmacenDeUso, Consentimiento } from '../dominio/compartir-uso';

const CLAVE_CONSENTIMIENTO = 'candil:uso:consentimiento';
const CLAVE_ID = 'candil:uso:id';

export class AlmacenDeUsoAsyncStorage implements AlmacenDeUso {
  // Un valor guardado que no sea una respuesta conocida se lee como "sin responder".
  async obtenerConsentimiento(): Promise<Consentimiento | null> {
    const valor = await AsyncStorage.getItem(CLAVE_CONSENTIMIENTO);
    return valor === 'aceptado' || valor === 'rechazado' ? valor : null;
  }

  async guardarConsentimiento(consentimiento: Consentimiento): Promise<void> {
    await AsyncStorage.setItem(CLAVE_CONSENTIMIENTO, consentimiento);
  }

  async obtenerId(): Promise<string | null> {
    return AsyncStorage.getItem(CLAVE_ID);
  }

  async guardarId(id: string): Promise<void> {
    await AsyncStorage.setItem(CLAVE_ID, id);
  }
}
