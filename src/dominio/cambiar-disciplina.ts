// Caso de uso de HU-007 (parte a) · Cambiar la disciplina habitual.
// Dominio puro: no depende de React, React Native ni Expo.
// Reglas: specs/HU-007/spec.md (R2 a R4). Términos: docs/dominio.md.

import { MENSAJES, esDisciplina } from './configurar-habito';
import type { ErrorConfiguracion, Habito, RepositorioHabito } from './configurar-habito';

export type ResultadoCambioDeDisciplina =
  | { ok: true; habito: Habito; cambio: boolean }
  | {
      ok: false;
      error: Extract<ErrorConfiguracion, 'DISCIPLINA_NO_ELEGIDA' | 'NO_SE_PUDO_GUARDAR'>;
      mensaje: string;
    };

// Solo cambia la disciplina del hábito: el ancla, la hora, la fecha de onboarding y los días
// cumplidos no se tocan, y los avisos no se reprograman (no dependen de la disciplina). Elegir la
// que ya es la habitual no guarda ni da error. Si no se puede guardar, no cambia nada.
export async function cambiarDisciplinaHabitual(
  entrada: { habito: Habito; disciplina: unknown },
  contexto: { repositorio: RepositorioHabito },
): Promise<ResultadoCambioDeDisciplina> {
  if (!esDisciplina(entrada.disciplina)) {
    return {
      ok: false,
      error: 'DISCIPLINA_NO_ELEGIDA',
      mensaje: MENSAJES.DISCIPLINA_NO_ELEGIDA,
    };
  }
  if (entrada.disciplina === entrada.habito.disciplina) {
    return { ok: true, habito: entrada.habito, cambio: false };
  }

  const habito: Habito = { ...entrada.habito, disciplina: entrada.disciplina };
  try {
    await contexto.repositorio.guardar(habito);
  } catch {
    return {
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR',
      mensaje: MENSAJES.NO_SE_PUDO_GUARDAR,
    };
  }
  return { ok: true, habito, cambio: true };
}
