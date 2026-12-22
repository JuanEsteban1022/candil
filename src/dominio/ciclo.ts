// Ciclo de 66 días cumplidos (HU-002 parte b). Dominio puro.
// Reglas: specs/HU-002/spec.md (R9 y R17).

export const TOTAL_DIAS_CICLO = 66;

// Día del ciclo que lee el contenido: días cumplidos + 1, no el calendario. Quien falta una
// semana retoma donde se quedó. Se queda en 66; qué ocurre al completar el ciclo es el Should #9.
export function diaDelCiclo(diasCumplidos: number): number {
  return Math.min(diasCumplidos + 1, TOTAL_DIAS_CICLO);
}

// Fracción del ciclo cumplida, entre 0 y 1 y sin redondear: la usa el arco continuo del anillo
// (HU-005), que no debe saltar de porcentaje en porcentaje.
export function fraccionDelCiclo(diasCumplidos: number): number {
  return Math.min(Math.max(diasCumplidos / TOTAL_DIAS_CICLO, 0), 1);
}

// Días cumplidos sobre 66, en porcentaje entero para mostrar en texto.
export function porcentajeDelCiclo(diasCumplidos: number): number {
  return Math.round(fraccionDelCiclo(diasCumplidos) * 100);
}
