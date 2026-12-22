// Tipografía de las maquetas: Yrsa (serif) para títulos, Lato para el texto y Spline Sans Mono
// para las etiquetas numéricas. Los nombres de familia son los de expo-font (cada peso es una
// familia distinta), así que NO se usa fontWeight: el peso ya viene en la familia.

export const familias = {
  titulo: 'Yrsa_600SemiBold',
  cuerpo: 'Lato_400Regular',
  cuerpoNegrita: 'Lato_700Bold',
  mono: 'SplineSansMono_500Medium',
} as const;

export type Familia = (typeof familias)[keyof typeof familias];

export type EstiloDeTexto = {
  fontFamily: Familia;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
};

// Escala móvil de las maquetas.
export const variantes = {
  displayGrande: { fontFamily: familias.titulo, fontSize: 32, lineHeight: 36, letterSpacing: -0.25 },
  titularGrande: { fontFamily: familias.titulo, fontSize: 28, lineHeight: 34, letterSpacing: -0.2 },
  titularMedio: { fontFamily: familias.titulo, fontSize: 24, lineHeight: 30, letterSpacing: 0 },
  tituloGrande: { fontFamily: familias.cuerpoNegrita, fontSize: 20, lineHeight: 26, letterSpacing: 0 },
  tituloMedio: { fontFamily: familias.cuerpoNegrita, fontSize: 16, lineHeight: 22, letterSpacing: 0.1 },
  cuerpoGrande: { fontFamily: familias.cuerpo, fontSize: 17, lineHeight: 26, letterSpacing: 0 },
  cuerpo: { fontFamily: familias.cuerpo, fontSize: 15, lineHeight: 22, letterSpacing: 0.1 },
  etiquetaGrande: { fontFamily: familias.cuerpoNegrita, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  etiquetaMedia: { fontFamily: familias.cuerpoNegrita, fontSize: 12, lineHeight: 16, letterSpacing: 0.25 },
  etiquetaPequena: { fontFamily: familias.cuerpoNegrita, fontSize: 12, lineHeight: 14, letterSpacing: 0.3 },
  mono: { fontFamily: familias.mono, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
} as const satisfies Record<string, EstiloDeTexto>;

export type VarianteDeTexto = keyof typeof variantes;
