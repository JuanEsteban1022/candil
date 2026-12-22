// Cableado real de RT-01: el almacén local, el envío por HTTP y la configuración de la app.
// Aquí no hay reglas (viven en dominio/compartir-uso.ts): solo se juntan las piezas.

import Constants from 'expo-constants';

import { enviarUsoSiCorresponde, responderConsentimiento } from '../dominio/compartir-uso';
import type { Consentimiento } from '../dominio/compartir-uso';
import type { Habito } from '../dominio/configurar-habito';
import type { DiaCumplido } from '../dominio/dias-cumplidos';
import { AlmacenDeUsoAsyncStorage } from './almacen-de-uso-asyncstorage';
import { EnviadorDeUsoHttp } from './enviador-de-uso-http';
import { generarIdAnonimo } from './generar-id-anonimo';

export const almacenDeUso = new AlmacenDeUsoAsyncStorage();

// R12: la dirección del servicio se configura al compilar con EXPO_PUBLIC_USO_ANONIMO_URL. Sin ella
// (o si no es https) no se envía nada. Se lee en cada llamada para que sea fácil de probar.
export function direccionDelServicio(): string {
  return process.env.EXPO_PUBLIC_USO_ANONIMO_URL ?? '';
}

export function versionDeLaApp(): string {
  return Constants.expoConfig?.version ?? 'desconocida';
}

function contexto() {
  const direccion = direccionDelServicio();
  return {
    almacen: almacenDeUso,
    enviador: new EnviadorDeUsoHttp(direccion),
    direccion,
    generarId: generarIdAnonimo,
  };
}

export function enviarUsoActual(habito: Habito, dias: readonly DiaCumplido[]) {
  return enviarUsoSiCorresponde({ habito, dias, version: versionDeLaApp() }, contexto());
}

export function responderConsentimientoActual(
  respuesta: Consentimiento,
  habito: Habito,
  dias: readonly DiaCumplido[],
) {
  return responderConsentimiento(
    respuesta,
    { habito, dias, version: versionDeLaApp() },
    contexto(),
  );
}
