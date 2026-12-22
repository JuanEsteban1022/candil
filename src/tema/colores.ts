// Paleta de Candil, trasladada de las maquetas de design/ (sistema de colores por roles).
// Los pares "on…" son el color del texto o ícono que va sobre su fondo; los contrastes se
// comprueban automáticamente en contraste.test.ts.

export const colores = {
  primary: '#120084',
  onPrimary: '#FFFFFF',
  primaryContainer: '#281EA8',
  onPrimaryContainer: '#E2DFFF',

  secondary: '#006B5A',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#90F5DC',
  onSecondaryContainer: '#00382E',

  tertiary: '#AE3200',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FFDBD0',
  onTertiaryContainer: '#3A0B00',

  // El color de la llama de la vela (marca). Decorativo: no se usa para texto.
  flame: '#F2541B',

  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',

  background: '#FAF8FF',
  onBackground: '#111B33',
  surface: '#FAF8FF',
  surfaceDim: '#D0D9FA',
  surfaceBright: '#FAF8FF',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F2F3FF',
  surfaceContainer: '#EAEDFF',
  surfaceContainerHigh: '#E2E7FF',
  surfaceContainerHighest: '#DAE2FF',
  onSurface: '#111B33',
  surfaceVariant: '#E3E0F3',
  onSurfaceVariant: '#464554',
  outline: '#777585',
  outlineVariant: '#C7C4D6',
  inverseSurface: '#263049',
  inverseOnSurface: '#EEF0FF',
  inversePrimary: '#C2C1FF',
} as const;

export type NombreDeColor = keyof typeof colores;
