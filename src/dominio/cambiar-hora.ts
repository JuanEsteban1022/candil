// Caso de uso de HU-006 · Cambiar la hora de mi recordatorio.
// Dominio puro: no depende de React, React Native ni Expo.
// Reglas: specs/HU-006/spec.md. Términos: docs/dominio.md.

import { MENSAJES, validarHora } from './configurar-habito';
import type { ErrorConfiguracion, Habito, RepositorioHabito } from './configurar-habito';
import type { DiaCumplido } from './dias-cumplidos';
import { sincronizarRecordatorios } from './recordatorios';
import type { ProgramadorDeAvisos } from './recordatorios';

export type ResultadoCambioDeHora =
  | { ok: true; habito: Habito; cambio: boolean }
  | {
      ok: false;
      error: Extract<ErrorConfiguracion, 'HORA_INVALIDA' | 'NO_SE_PUDO_GUARDAR'>;
      mensaje: string;
    };

// R1 a R7: valida la hora, la guarda (si cambió) y recalcula los avisos con la hora nueva.
// Si no se puede guardar, no se toca nada. Un fallo al reprogramar no se muestra ni deshace la
// hora (se reintenta al abrir la app); con `dias` en null (no se pudieron leer) no se reprograma.
export async function cambiarHoraDelRecordatorio(
  entrada: {
    habito: Habito;
    hora: string;
    dias: readonly DiaCumplido[] | null;
    ahora: { fecha: string; hora: string };
  },
  contexto: {
    repositorio: RepositorioHabito;
    programador: ProgramadorDeAvisos;
  },
): Promise<ResultadoCambioDeHora> {
  const validada = validarHora(entrada.hora);
  if (!validada.ok) {
    return {
      ok: false,
      error: 'HORA_INVALIDA',
      mensaje: MENSAJES.HORA_INVALIDA,
    };
  }
  if (validada.valor === entrada.habito.hora) {
    return { ok: true, habito: entrada.habito, cambio: false };
  }

  const habito: Habito = { ...entrada.habito, hora: validada.valor };
  try {
    await contexto.repositorio.guardar(habito);
  } catch {
    return {
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR',
      mensaje: MENSAJES.NO_SE_PUDO_GUARDAR,
    };
  }

  if (entrada.dias !== null) {
    await sincronizarRecordatorios(
      { habito, dias: entrada.dias, ahora: entrada.ahora },
      { programador: contexto.programador },
    );
  }
  return { ok: true, habito, cambio: true };
}
