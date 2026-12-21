// Caso de uso de HU-001 · Configurar mi hábito al empezar.
// Dominio puro: no depende de React, React Native ni Expo.
// Reglas: specs/HU-001/spec.md. Términos: docs/dominio.md.

export type Disciplina = 'Oración guiada' | 'Lectura de un Salmo';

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
  | 'ANCLA_OTRO_VACIA';

export type ResultadoConfiguracion =
  | {
      ok: true;
      onboardingCompletado: true;
      habito: Habito;
      progreso: ProgresoCiclo;
    }
  | { ok: false; error: ErrorConfiguracion; mensaje: string };

export interface RepositorioHabito {
  guardar(habito: Habito): Promise<void>;
}

const MENSAJES: Record<ErrorConfiguracion, string> = {
  DISCIPLINA_NO_ELEGIDA: 'Elige una disciplina para empezar',
  ANCLA_NO_ELEGIDA: 'Elige después de qué rutina vas a abrir Candil',
  ANCLA_OTRO_VACIA: 'Escribe tu rutina o elige una de la lista',
};

const TOTAL_DIAS_CICLO = 66;

function fallo(error: ErrorConfiguracion): ResultadoConfiguracion {
  return { ok: false, error, mensaje: MENSAJES[error] };
}

export async function configurarHabito(
  entrada: EntradaConfiguracion,
  contexto: { repositorio: RepositorioHabito; hoy: string },
): Promise<ResultadoConfiguracion> {
  if (entrada.disciplina === null) {
    return fallo('DISCIPLINA_NO_ELEGIDA');
  }
  if (entrada.ancla === null) {
    return fallo('ANCLA_NO_ELEGIDA');
  }

  const ancla =
    entrada.ancla.tipo === 'lista'
      ? entrada.ancla.valor
      : entrada.ancla.texto.trim();
  if (ancla === '') {
    return fallo('ANCLA_OTRO_VACIA');
  }

  const habito: Habito = {
    disciplina: entrada.disciplina,
    ancla,
    hora: entrada.hora,
    fechaOnboarding: contexto.hoy,
  };
  await contexto.repositorio.guardar(habito);

  return {
    ok: true,
    onboardingCompletado: true,
    habito,
    progreso: { diasCumplidos: 0, total: TOTAL_DIAS_CICLO, porcentaje: 0 },
  };
}
