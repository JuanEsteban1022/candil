// Recordatorios de HU-004. Dominio puro: decide qué avisos programar y cuándo cancelarlos; no
// conoce expo-notifications (eso es el adaptador de infraestructura que implementa
// `ProgramadorDeAvisos`). Reglas: specs/HU-004/spec.md y docs/adr/0002-recordatorios-locales.md.

import type { Habito } from './configurar-habito';
import type { DiaCumplido } from './dias-cumplidos';
import { sumarDias } from './fechas';
import { idRecordatorio, planificarRecordatorios } from './ventana-recordatorios';

export const TITULO_DE_LOS_AVISOS = 'Candil';
export const DIAS_DE_VENTANA = 30;
export const TEXTO_DE_REACTIVACION =
  'Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera.';

export type TipoDeAviso = 'diario' | 'reactivacion';

export type AvisoPlanificado = {
  id: string; // determinista: recordatorio-AAAA-MM-DD o reactivacion-AAAA-MM-DD
  fecha: string; // AAAA-MM-DD, fecha local
  hora: string; // HH:MM, hora local del ancla
  titulo: string;
  texto: string;
  tipo: TipoDeAviso;
};

export type EstadoDelPermiso = 'concedido' | 'sin-preguntar' | 'denegado';

// Lo que el dominio necesita del sistema de notificaciones. Lo implementa la infraestructura.
export interface ProgramadorDeAvisos {
  estadoDelPermiso(): Promise<EstadoDelPermiso>;
  cancelarTodos(): Promise<void>;
  cancelar(id: string): Promise<void>;
  programar(aviso: AvisoPlanificado): Promise<void>;
}

// R2: la frase del ancla seguida de ", abre Candil".
export function textoDelRecordatorio(ancla: string): string {
  return `${ancla}, abre Candil`;
}

// R1, R3 y R4: un aviso por día en la ventana (sin los días cumplidos ni el de hoy si la hora ya
// pasó) y, al final, un aviso de reactivación el día hoy + `dias`, a la hora del ancla.
export function planDeAvisos(entrada: {
  hoy: string;
  horaActual: string;
  habito: Habito;
  fechasCumplidas: readonly string[];
  dias?: number;
}): AvisoPlanificado[] {
  const dias = entrada.dias ?? DIAS_DE_VENTANA;
  const { habito } = entrada;
  const texto = textoDelRecordatorio(habito.ancla);

  const diarios = planificarRecordatorios({
    hoy: entrada.hoy,
    horaActual: entrada.horaActual,
    hora: habito.hora,
    diasCumplidos: entrada.fechasCumplidas,
    dias,
  }).map(
    (r): AvisoPlanificado => ({
      id: r.id,
      fecha: r.fecha,
      hora: r.hora,
      titulo: TITULO_DE_LOS_AVISOS,
      texto,
      tipo: 'diario',
    }),
  );

  const fechaDeReactivacion = sumarDias(entrada.hoy, dias);
  const reactivacion: AvisoPlanificado = {
    id: `reactivacion-${fechaDeReactivacion}`,
    fecha: fechaDeReactivacion,
    hora: habito.hora,
    titulo: TITULO_DE_LOS_AVISOS,
    texto: TEXTO_DE_REACTIVACION,
    tipo: 'reactivacion',
  };

  return [...diarios, reactivacion];
}

export type ResultadoDeSincronizacion =
  | { ok: true; programados: number; permiso: EstadoDelPermiso }
  | { ok: false };

// R5, R8 y R11: cancela los avisos pendientes y, si hay permiso, programa de nuevo los de la
// ventana. Es idempotente. Sin permiso no se programa nada (y se cancelan los pendientes).
// Nunca lanza: un fallo devuelve { ok: false } y se reintenta la próxima vez que se abre la app.
export async function sincronizarRecordatorios(
  entrada: {
    habito: Habito;
    dias: readonly DiaCumplido[];
    ahora: { fecha: string; hora: string };
  },
  contexto: { programador: ProgramadorDeAvisos },
): Promise<ResultadoDeSincronizacion> {
  const { programador } = contexto;
  try {
    const permiso = await programador.estadoDelPermiso();
    await programador.cancelarTodos();
    if (permiso !== 'concedido') {
      return { ok: true, programados: 0, permiso };
    }
    const plan = planDeAvisos({
      hoy: entrada.ahora.fecha,
      horaActual: entrada.ahora.hora,
      habito: entrada.habito,
      fechasCumplidas: entrada.dias.map((d) => d.fecha),
    });
    for (const aviso of plan) {
      await programador.programar(aviso);
    }
    return { ok: true, programados: plan.length, permiso };
  } catch {
    return { ok: false };
  }
}

// R6: al tocar "Terminé" se cancela el aviso de ese día, de inmediato y solo ese. Los de los días
// siguientes y el de reactivación no se tocan. Nunca lanza.
export async function cancelarRecordatorioDelDia(
  fecha: string,
  contexto: { programador: ProgramadorDeAvisos },
): Promise<{ ok: boolean }> {
  try {
    await contexto.programador.cancelar(idRecordatorio(fecha));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
