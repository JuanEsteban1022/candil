// Planificación de la ventana de recordatorios (HU-004). Dominio puro: fechas y horas como texto.
//
// Los sistemas operativos limitan los avisos pendientes (en iOS, 64) y un aviso diario repetido
// no se puede saltar cuando el día ya está cumplido. Por eso se programa una ventana de avisos
// individuales, uno por día, y se cancela el de hoy al cumplir. La ventana se recalcula al abrir
// la app y al cumplir un día.

import { sumarDias } from './fechas';

export type RecordatorioPlanificado = {
  id: string; // determinista por fecha: permite cancelarlo sin guardar nada más
  fecha: string; // AAAA-MM-DD, fecha local
  hora: string; // HH:MM, hora local del ancla
};

export function idRecordatorio(fecha: string): string {
  return `recordatorio-${fecha}`;
}

export function planificarRecordatorios(entrada: {
  hoy: string; // AAAA-MM-DD
  horaActual: string; // HH:MM
  hora: string; // HH:MM del ancla
  diasCumplidos: readonly string[];
  dias: number; // tamaño de la ventana, contando hoy
}): RecordatorioPlanificado[] {
  const cumplidos = new Set(entrada.diasCumplidos);
  const plan: RecordatorioPlanificado[] = [];

  for (let i = 0; i < entrada.dias; i++) {
    const fecha = sumarDias(entrada.hoy, i);
    if (cumplidos.has(fecha)) {
      continue;
    }
    // Hoy solo se programa si la hora del ancla todavía no llegó.
    if (i === 0 && entrada.horaActual >= entrada.hora) {
      continue;
    }
    plan.push({ id: idRecordatorio(fecha), fecha, hora: entrada.hora });
  }

  return plan;
}
