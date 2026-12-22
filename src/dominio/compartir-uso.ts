// Consentimiento, ID y envío de la foto de uso (RT-01, parte b). Dominio puro.
// Reglas: specs/RT-01/spec.md (R8 a R14). Decisión: docs/adr/0003-registro-anonimo-de-uso.md.
//
// Todo lo que toca la red o el almacenamiento llega por interfaces (AlmacenDeUso y EnviadorDeUso),
// y nada de lo que se hace aquí puede lanzar hacia la interfaz: un fallo al enviar o al guardar
// no se muestra ni bloquea la app.

import type { Habito } from './configurar-habito';
import type { DiaCumplido } from './dias-cumplidos';
import { construirFotoDeUso, esIdAnonimo } from './uso-anonimo';
import type { FotoDeUso } from './uso-anonimo';

export type Consentimiento = 'aceptado' | 'rechazado';

export interface AlmacenDeUso {
  obtenerConsentimiento(): Promise<Consentimiento | null>;
  guardarConsentimiento(consentimiento: Consentimiento): Promise<void>;
  obtenerId(): Promise<string | null>;
  guardarId(id: string): Promise<void>;
}

export interface EnviadorDeUso {
  enviar(foto: FotoDeUso): Promise<void>;
}

type Contexto = {
  almacen: AlmacenDeUso;
  enviador: EnviadorDeUso;
  direccion: string | null | undefined;
  generarId: () => string;
};

type EntradaDeUso = { habito: Habito; dias: readonly DiaCumplido[]; version: string };

// R12: solo se envía a una dirección https bien formada.
const FORMATO_DIRECCION = /^https:\/\/[^\s/?#]+(?:[/?#]\S*)?$/;

export function direccionValida(direccion: string | null | undefined): boolean {
  return typeof direccion === 'string' && FORMATO_DIRECCION.test(direccion);
}

// R8: se pregunta una sola vez; con cualquier respuesta (aceptada o rechazada) ya no se vuelve a
// preguntar.
export function debePreguntarConsentimiento(consentimiento: Consentimiento | null): boolean {
  return consentimiento === null;
}

// R3 y R13: el ID se crea la primera vez que hace falta y se conserva. Un valor guardado que no es
// un UUID v4 se reemplaza. Si no se puede guardar, lanza: un ID distinto en cada envío falsearía
// las métricas.
export async function obtenerOCrearId(contexto: {
  almacen: AlmacenDeUso;
  generarId: () => string;
}): Promise<string> {
  const guardado = await contexto.almacen.obtenerId();
  if (guardado !== null && esIdAnonimo(guardado)) {
    return guardado;
  }
  const nuevo = contexto.generarId();
  if (!esIdAnonimo(nuevo)) {
    throw new Error('El ID generado no es un UUID v4 válido');
  }
  await contexto.almacen.guardarId(nuevo);
  return nuevo;
}

// R9, R10 y R12: envía la foto completa si hay consentimiento y una dirección válida. Nunca lanza.
export async function enviarUsoSiCorresponde(
  entrada: EntradaDeUso,
  contexto: Contexto,
): Promise<{ enviado: boolean }> {
  try {
    if (!direccionValida(contexto.direccion)) {
      return { enviado: false };
    }
    if ((await contexto.almacen.obtenerConsentimiento()) !== 'aceptado') {
      return { enviado: false };
    }
    const id = await obtenerOCrearId(contexto);
    await contexto.enviador.enviar(
      construirFotoDeUso({
        id,
        habito: entrada.habito,
        dias: entrada.dias,
        version: entrada.version,
      }),
    );
    return { enviado: true };
  } catch {
    return { enviado: false };
  }
}

// R8, R8c y R11: guarda la respuesta y, si aceptó, envía la foto de inmediato. Nunca lanza; si no
// se pudo guardar la respuesta lo informa para que la app siga sin mostrar nada y vuelva a preguntar.
export async function responderConsentimiento(
  respuesta: Consentimiento,
  entrada: EntradaDeUso,
  contexto: Contexto,
): Promise<{ guardado: boolean }> {
  try {
    await contexto.almacen.guardarConsentimiento(respuesta);
  } catch {
    return { guardado: false };
  }
  // Solo envía si la respuesta guardada es "aceptado" (lo comprueba enviarUsoSiCorresponde).
  await enviarUsoSiCorresponde(entrada, contexto);
  return { guardado: true };
}
