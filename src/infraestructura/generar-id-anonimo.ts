// ID anónimo de RT-01 (R3): un UUID v4 hecho con bytes aleatorios seguros del sistema.

import { getRandomBytes } from 'expo-crypto';

import { uuidV4DesdeBytes } from '../dominio/uso-anonimo';

export function generarIdAnonimo(): string {
  return uuidV4DesdeBytes(getRandomBytes(16));
}
