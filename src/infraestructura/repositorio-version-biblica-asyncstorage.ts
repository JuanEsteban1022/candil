// Guarda en el dispositivo la versión bíblica que eligió la persona (specs/version-biblica, R6;
// ADR-0001: datos solo en el dispositivo). Nunca se envía en RT-01 (R8).

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { RepositorioVersionBiblica } from '../dominio/version-biblica';

const CLAVE = 'candil:version-biblica';

export class RepositorioVersionBiblicaAsyncStorage implements RepositorioVersionBiblica {
  async guardar(id: string): Promise<void> {
    await AsyncStorage.setItem(CLAVE, id);
  }

  // null si todavía no eligió nada o si lo guardado no es un texto con contenido. Si la versión ya
  // no existe, `versionElegida` (dominio) la cambia por la por defecto.
  async obtener(): Promise<string | null> {
    const guardada = await AsyncStorage.getItem(CLAVE);
    return typeof guardada === 'string' && guardada.trim() !== '' ? guardada : null;
  }
}
