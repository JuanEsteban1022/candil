// Carga de las fuentes del tema. Se importa cada peso por separado para empaquetar solo las
// cuatro que se usan, no todas las variantes de cada familia.

import { Lato_400Regular } from '@expo-google-fonts/lato/400Regular';
import { Lato_700Bold } from '@expo-google-fonts/lato/700Bold';
import { SplineSansMono_500Medium } from '@expo-google-fonts/spline-sans-mono/500Medium';
import { Yrsa_600SemiBold } from '@expo-google-fonts/yrsa/600SemiBold';
import { useFonts } from 'expo-font';

import { familias } from './tipografia';

// Nombre de familia -> archivo. Las claves son las de `familias`, así cada variante del tema
// siempre tiene su fuente cargada.
export const FUENTES = {
  [familias.titulo]: Yrsa_600SemiBold,
  [familias.cuerpo]: Lato_400Regular,
  [familias.cuerpoNegrita]: Lato_700Bold,
  [familias.mono]: SplineSansMono_500Medium,
};

// Devuelve [listas, error]. Si hay un error al cargar, la app sigue con la fuente del sistema
// en lugar de quedarse bloqueada en la pantalla de inicio.
export function useFuentes(): [boolean, Error | null] {
  return useFonts(FUENTES);
}
