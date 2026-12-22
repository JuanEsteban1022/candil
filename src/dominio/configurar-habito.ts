// Caso de uso de HU-001 · Configurar mi hábito al empezar.
// Dominio puro: no depende de React, React Native ni Expo.
// Reglas: specs/HU-001/spec.md. Términos: docs/dominio.md.

import { TOTAL_DIAS_CICLO } from './ciclo';

export type Disciplina = 'Oración guiada' | 'Lectura de un Salmo';

// Las dos disciplinas del MVP. `esDisciplina` valida en ejecución un valor que viene de fuera del
// sistema de tipos (almacenamiento, entrada de la interfaz).
export const DISCIPLINAS: readonly Disciplina[] = ['Oración guiada', 'Lectura de un Salmo'];

export function esDisciplina(valor: unknown): valor is Disciplina {
  return typeof valor === 'string' && (DISCIPLINAS as readonly string[]).includes(valor);
}

export type AnclaElegida =
  | { tipo: 'lista'; valor: string }
  | { tipo: 'otro'; texto: string };

export type EntradaConfiguracion = {
  disciplina: Disciplina | null;
  ancla: AnclaElegida | null;
  hora: string; // HH:MM, hora local
};

export type Habito = {
  disciplina: Disciplina;
  ancla: string;
  hora: string;
  fechaOnboarding: string; // AAAA-MM-DD, fecha local
};

export type ProgresoCiclo = {
  diasCumplidos: number;
  total: number;
  porcentaje: number;
};

export type ErrorConfiguracion =
  | 'DISCIPLINA_NO_ELEGIDA'
  | 'ANCLA_NO_ELEGIDA'
  | 'ANCLA_OTRO_VACIA'
  | 'HORA_INVALIDA'
  | 'NO_SE_PUDO_GUARDAR';

export type ResultadoConfiguracion =
  | {
      ok: true;
      onboardingCompletado: true;
      habito: Habito;
      progreso: ProgresoCiclo;
    }
  | { ok: false; error: ErrorConfiguracion; mensaje: string };

export type Validacion<T> =
  | { ok: true; valor: T }
  | { ok: false; error: ErrorConfiguracion; mensaje: string };

export interface RepositorioHabito {
  guardar(habito: Habito): Promise<void>;
}

export const MENSAJES: Record<ErrorConfiguracion, string> = {
  DISCIPLINA_NO_ELEGIDA: 'Elige una disciplina para empezar',
  ANCLA_NO_ELEGIDA: 'Elige después de qué rutina vas a abrir Candil',
  ANCLA_OTRO_VACIA: 'Escribe tu rutina o elige una de la lista',
  HORA_INVALIDA: 'Elige una hora válida',
  NO_SE_PUDO_GUARDAR:
    'No pudimos guardar tu configuración. Inténtalo de nuevo',
};

const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function fallo(error: ErrorConfiguracion): {
  ok: false;
  error: ErrorConfiguracion;
  mensaje: string;
} {
  return { ok: false, error, mensaje: MENSAJES[error] };
}

// Validadores por paso: la interfaz los usa en cada "Continuar" y
// configurarHabito los usa al confirmar.

export function validarDisciplina(
  disciplina: Disciplina | null,
): Validacion<Disciplina> {
  if (disciplina === null) {
    return fallo('DISCIPLINA_NO_ELEGIDA');
  }
  return { ok: true, valor: disciplina };
}

export function validarAncla(ancla: AnclaElegida | null): Validacion<string> {
  if (ancla === null) {
    return fallo('ANCLA_NO_ELEGIDA');
  }
  const texto = ancla.tipo === 'lista' ? ancla.valor : ancla.texto.trim();
  if (texto === '') {
    return fallo('ANCLA_OTRO_VACIA');
  }
  return { ok: true, valor: texto };
}

export function validarHora(hora: string): Validacion<string> {
  if (!FORMATO_HORA.test(hora)) {
    return fallo('HORA_INVALIDA');
  }
  return { ok: true, valor: hora };
}

export async function configurarHabito(
  entrada: EntradaConfiguracion,
  contexto: { repositorio: RepositorioHabito; hoy: string },
): Promise<ResultadoConfiguracion> {
  const disciplina = validarDisciplina(entrada.disciplina);
  if (!disciplina.ok) {
    return disciplina;
  }
  const ancla = validarAncla(entrada.ancla);
  if (!ancla.ok) {
    return ancla;
  }
  const hora = validarHora(entrada.hora);
  if (!hora.ok) {
    return hora;
  }

  const habito: Habito = {
    disciplina: disciplina.valor,
    ancla: ancla.valor,
    hora: hora.valor,
    fechaOnboarding: contexto.hoy,
  };

  try {
    await contexto.repositorio.guardar(habito);
  } catch {
    return fallo('NO_SE_PUDO_GUARDAR');
  }

  return {
    ok: true,
    onboardingCompletado: true,
    habito,
    progreso: { diasCumplidos: 0, total: TOTAL_DIAS_CICLO, porcentaje: 0 },
  };
}
