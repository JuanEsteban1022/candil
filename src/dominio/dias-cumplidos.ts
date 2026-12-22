// Días cumplidos de HU-002 (parte a). Dominio puro: no depende de React, React Native ni Expo.
// Reglas: specs/HU-002/spec.md. Términos: docs/dominio.md.

export type Nivel = '15 segundos' | '1 minuto' | '5 minutos';

export type DiaCumplido = {
  fecha: string; // AAAA-MM-DD, fecha local del momento de "Terminé"
  nivel: Nivel;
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
}

export type ErrorRegistro = 'NO_SE_PUDO_GUARDAR';

export type ResultadoRegistro =
  | { ok: true; dia: DiaCumplido; nuevo: boolean; diasCumplidos: number }
  | { ok: false; error: ErrorRegistro; mensaje: string };

export const MENSAJES_REGISTRO: Record<ErrorRegistro, string> = {
  NO_SE_PUDO_GUARDAR: 'No pudimos guardar tu día. Inténtalo de nuevo',
};

// `hoy` es la fecha local del momento en que se toca "Terminé" (R3): lo calcula quien llama.
export async function registrarDiaCumplido(
  entrada: { nivel: Nivel },
  contexto: { repositorio: RepositorioDiasCumplidos; hoy: string },
): Promise<ResultadoRegistro> {
  try {
    const guardado = await contexto.repositorio.guardarSiNoExiste({
      fecha: contexto.hoy,
      nivel: entrada.nivel,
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
