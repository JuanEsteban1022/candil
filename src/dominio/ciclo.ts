// Ciclo de 66 días cumplidos (HU-002 parte b). Dominio puro.
// Reglas: specs/HU-002/spec.md (R9 y R17).

export const TOTAL_DIAS_CICLO = 66;

// Día del ciclo que lee el contenido: días cumplidos + 1, no el calendario. Quien falta una
// semana retoma donde se quedó. Se queda en 66; qué ocurre al completar el ciclo es el Should #9.
export function diaDelCiclo(diasCumplidos: number): number {
  return Math.min(diasCumplidos + 1, TOTAL_DIAS_CICLO);
}

// Días cumplidos sobre 66, en porcentaje entero (el anillo real es de HU-005).
export function porcentajeDelCiclo(diasCumplidos: number): number {
  const porcentaje = Math.round((diasCumplidos / TOTAL_DIAS_CICLO) * 100);
  return Math.min(porcentaje, 100);
}
