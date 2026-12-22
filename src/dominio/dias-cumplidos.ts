// Días cumplidos de HU-002 (parte a). Dominio puro: no depende de React, React Native ni Expo.
// Reglas: specs/HU-002/spec.md. Términos: docs/dominio.md.

import type { Disciplina } from './configurar-habito';

export type Nivel = '15 segundos' | '1 minuto' | '5 minutos';

// Micro-cierre emocional de HU-003. Vive solo en el dispositivo y nunca se envía en RT-01.
export type Emocion = 'En paz' | 'Agradecido' | 'Fortalecido';

export type DiaCumplido = {
  fecha: string; // AAAA-MM-DD, fecha local del momento de "Terminé"
  nivel: Nivel;
  // HU-007: la disciplina con la que se hizo el día. Opcional: los días guardados antes de HU-007
  // no la tienen y se leen como la habitual. Nunca se envía en RT-01.
  disciplina?: Disciplina;
  emocion?: Emocion; // opcional: los días guardados antes de HU-003 no la tienen
};

export type ResultadoGuardado = {
  dia: DiaCumplido; // el que quedó registrado (el del primer registro si ya existía)
  creado: boolean; // verdadero si esta llamada creó el día
  total: number; // total de días cumplidos tras guardar
};

export interface RepositorioDiasCumplidos {
  obtenerTodos(): Promise<DiaCumplido[]>;
  // Guarda el día solo si esa fecha no existe. Debe ser atómico: dos llamadas
  // simultáneas para la misma fecha crean un solo día (R5).
  guardarSiNoExiste(dia: DiaCumplido): Promise<ResultadoGuardado>;
  // HU-003: guarda la emoción solo si ese día existe y todavía no tiene una. Atómico y con la
  // misma cola que `guardarSiNoExiste`. Devuelve null si el día no existe.
  guardarEmocionSiNoHay(
    fecha: string,
    emocion: Emocion,
  ): Promise<ResultadoEmocion | null>;
}

export type ResultadoEmocion = {
  dia: DiaCumplido; // el día tal como quedó (con la emoción del primer registro)
  aplicada: boolean; // verdadero si esta llamada guardó la emoción
};

export type ErrorRegistro = 'NO_SE_PUDO_GUARDAR';

export type ResultadoRegistro =
  | { ok: true; dia: DiaCumplido; nuevo: boolean; diasCumplidos: number }
  | { ok: false; error: ErrorRegistro; mensaje: string };

export const MENSAJES_REGISTRO: Record<ErrorRegistro, string> = {
  NO_SE_PUDO_GUARDAR: 'No pudimos guardar tu día. Inténtalo de nuevo',
};

// `hoy` es la fecha local del momento en que se toca "Terminé" (R3): lo calcula quien llama.
export async function registrarDiaCumplido(
  entrada: { nivel: Nivel; disciplina?: Disciplina },
  contexto: { repositorio: RepositorioDiasCumplidos; hoy: string },
): Promise<ResultadoRegistro> {
  try {
    const guardado = await contexto.repositorio.guardarSiNoExiste({
      fecha: contexto.hoy,
      nivel: entrada.nivel,
      ...(entrada.disciplina ? { disciplina: entrada.disciplina } : {}),
    });
    return {
      ok: true,
      dia: guardado.dia,
      nuevo: guardado.creado,
      diasCumplidos: guardado.total,
    };
  } catch {
    return {
      ok: false,
      error: 'NO_SE_PUDO_GUARDAR',
      mensaje: MENSAJES_REGISTRO.NO_SE_PUDO_GUARDAR,
    };
  }
}

// ───────────── HU-003 · Micro-cierre emocional ─────────────

export type ErrorEmocion = 'DIA_NO_CUMPLIDO' | 'NO_SE_PUDO_GUARDAR_EMOCION';

export type ResultadoRegistroEmocion =
  | { ok: true; dia: DiaCumplido; aplicada: boolean }
  | { ok: false; error: ErrorEmocion; mensaje: string };

const MENSAJE_EMOCION = 'No pudimos guardar cómo te sientes. Inténtalo de nuevo';

export const MENSAJES_EMOCION: Record<ErrorEmocion, string> = {
  DIA_NO_CUMPLIDO: MENSAJE_EMOCION,
  NO_SE_PUDO_GUARDAR_EMOCION: MENSAJE_EMOCION,
};

// `fecha` es la del día que se cumplió (la que devolvió `registrarDiaCumplido`), no la de ahora:
// una emoción tocada pasada la medianoche cae en el día de "Terminé" (R4). Un error aquí
// nunca deshace el día cumplido (R5).
export async function registrarEmocion(
  entrada: { fecha: string; emocion: Emocion },
  contexto: { repositorio: RepositorioDiasCumplidos },
): Promise<ResultadoRegistroEmocion> {
  const fallo = (error: ErrorEmocion): ResultadoRegistroEmocion => ({
    ok: false,
    error,
    mensaje: MENSAJES_EMOCION[error],
  });

  try {
    const resultado = await contexto.repositorio.guardarEmocionSiNoHay(
      entrada.fecha,
      entrada.emocion,
    );
    if (resultado === null) {
      return fallo('DIA_NO_CUMPLIDO');
    }
    return { ok: true, dia: resultado.dia, aplicada: resultado.aplicada };
  } catch {
    return fallo('NO_SE_PUDO_GUARDAR_EMOCION');
  }
}
