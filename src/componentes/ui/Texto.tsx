// Texto con la tipografía del tema: una variante (familia, tamaño e interlineado) y un color
// por rol. Un estilo propio tiene prioridad sobre la variante.

import { Text } from 'react-native';
import type { TextProps } from 'react-native';

import { colores, variantes } from '../../tema';
import type { NombreDeColor, VarianteDeTexto } from '../../tema';

type Props = TextProps & {
  variante?: VarianteDeTexto;
  color?: NombreDeColor;
};

export function Texto({ variante = 'cuerpo', color = 'onSurface', style, ...resto }: Props) {
  return <Text {...resto} style={[variantes[variante], { color: colores[color] }, style]} />;
}
