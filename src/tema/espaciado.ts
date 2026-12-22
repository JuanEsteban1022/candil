// Espaciado y radios de borde de las maquetas (en px lógicos).

export const espaciado = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  seccion: 40,
  margenPagina: 24,
} as const;

export const radios = {
  sm: 8,
  base: 12,
  md: 16,
  lg: 20,
  xl: 24,
  completo: 9999,
} as const;

// Tamaño mínimo recomendado de un elemento tocable (accesibilidad en iOS y Android).
export const AREA_TACTIL_MINIMA = 44;
