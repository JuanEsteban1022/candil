// Fechas del dominio como texto AAAA-MM-DD. Se calculan en UTC para no depender de la zona
// horaria ni del horario de verano del dispositivo (HU-005).

const MS_POR_DIA = 24 * 60 * 60 * 1000;

function aUTC(fecha: string): number {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return Date.UTC(anio, mes - 1, dia);
}

// Días de `desde` a `hasta` (negativo si `hasta` es anterior).
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aUTC(hasta) - aUTC(desde)) / MS_POR_DIA);
}

export function sumarDias(fecha: string, dias: number): string {
  const resultado = new Date(aUTC(fecha) + dias * MS_POR_DIA);
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${resultado.getUTCFullYear()}-${dos(resultado.getUTCMonth() + 1)}-${dos(resultado.getUTCDate())}`;
}
