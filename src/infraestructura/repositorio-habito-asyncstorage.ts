// Almacenamiento local del hábito con AsyncStorage (ADR-0001: datos solo en el dispositivo).
// Implementa RepositorioHabito del dominio y añade la lectura que necesita la app al arrancar.

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Habito, RepositorioHabito } from '../dominio/configurar-habito';

const CLAVE = 'candil:habito';
const DISCIPLINAS = ['Oración guiada', 'Lectura de un Salmo'];

function esHabito(valor: unknown): valor is Habito {
  if (typeof valor !== 'object' || valor === null) {
    return false;
  }
  const h = valor as Record<string, unknown>;
  return (
    typeof h.disciplina === 'string' &&
    DISCIPLINAS.includes(h.disciplina) &&
    typeof h.ancla === 'string' &&
    typeof h.hora === 'string' &&
    typeof h.fechaOnboarding === 'string'
  );
}

export class RepositorioHabitoAsyncStorage implements RepositorioHabito {
  async guardar(habito: Habito): Promise<void> {
    await AsyncStorage.setItem(CLAVE, JSON.stringify(habito));
  }

  // Devuelve null si no hay hábito o si los datos guardados están corruptos.
  async obtener(): Promise<Habito | null> {
    const texto = await AsyncStorage.getItem(CLAVE);
    if (texto === null) {
      return null;
    }
    try {
      const datos: unknown = JSON.parse(texto);
      return esHabito(datos) ? datos : null;
    } catch {
      return null;
    }
  }
}
