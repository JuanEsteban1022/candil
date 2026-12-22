// Tarjeta de las maquetas: superficie clara con borde fino y esquinas de 20 px.

import { StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';

import { colores, espaciado, radios } from '../../tema';

type Props = ViewProps & {
  relleno?: 'md' | 'lg';
};

export function Tarjeta({ relleno = 'md', style, ...resto }: Props) {
  return <View {...resto} style={[estilos.base, { padding: espaciado[relleno] }, style]} />;
}

const estilos = StyleSheet.create({
  base: {
    backgroundColor: colores.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colores.outlineVariant,
    borderRadius: radios.lg,
  },
});
