// Ayudantes de fecha y hora locales. El dominio recibe las fechas como texto,
// así que la conversión desde Date vive aquí, en infraestructura.

const dos = (n: number): string => String(n).padStart(2, '0');

// Fecha local como AAAA-MM-DD (nunca UTC).
export function fechaLocal(fecha: Date = new Date()): string {
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

// Hora local como HH:MM.
export function horaDeFecha(fecha: Date): string {
  return `${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;
}

// Fecha de hoy con la hora HH:MM, para alimentar el selector nativo.
export function fechaDeHora(hora: string): Date {
  const [horas, minutos] = hora.split(':').map(Number);
  const fecha = new Date();
  fecha.setHours(horas, minutos, 0, 0);
  return fecha;
}

// Fecha AAAA-MM-DD y hora HH:MM, ambas locales, convertidas en el instante exacto (para programar
// un aviso). Usa los componentes locales, no UTC.
export function fechaYHoraADate(fecha: string, hora: string): Date {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const [horas, minutos] = hora.split(':').map(Number);
  return new Date(anio, mes - 1, dia, horas, minutos, 0, 0);
}
