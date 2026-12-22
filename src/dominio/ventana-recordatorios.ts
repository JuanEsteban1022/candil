// Planificación de la ventana de recordatorios (HU-004). Dominio puro: fechas y horas como texto.
//
// Los sistemas operativos limitan los avisos pendientes (en iOS, 64) y un aviso diario repetido
// no se puede saltar cuando el día ya está cumplido. Por eso se programa una ventana de avisos
// individuales, uno por día, y se cancela el de hoy al cumplir. La ventana se recalcula al abrir
// la app y al cumplir un día.

export type RecordatorioPlanificado = {
  id: string; // determinista por fecha: permite cancelarlo sin guardar nada más
  fecha: string; // AAAA-MM-DD, fecha local
  hora: string; // HH:MM, hora local del ancla
};

export function idRecordatorio(fecha: string): string {
  return `recordatorio-${fecha}`;
}

// Suma días a una fecha AAAA-MM-DD sin depender de la zona horaria del dispositivo.
export function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const resultado = new Date(Date.UTC(anio, mes - 1, dia + dias));
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${resultado.getUTCFullYear()}-${dos(resultado.getUTCMonth() + 1)}-${dos(resultado.getUTCDate())}`;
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
