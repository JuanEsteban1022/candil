// Íconos de las maquetas (Material Symbols) con la familia MaterialCommunityIcons de Expo.
// Por defecto son decorativos: el lector de pantalla los ignora. Con `etiqueta` se anuncian.

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colores } from '../../tema';
import type { NombreDeColor } from '../../tema';

// Nombre propio de Candil -> glifo. Solo los que usan las maquetas.
export const ICONOS = {
  vela: 'candle',
  cafe: 'coffee',
  flecha: 'arrow-right',
  atras: 'arrow-left',
  amanecer: 'white-balance-sunny',
  casa: 'home',
  noche: 'weather-night',
  corazon: 'heart-outline',
  rayo: 'flash',
  libro: 'book-open-variant',
  meditacion: 'meditation',
  hoja: 'spa',
  marcado: 'check-circle',
  vacio: 'radiobox-blank',
  campana: 'bell-outline',
  diente: 'tooth-outline',
  lapiz: 'pencil-outline',
  ajustes: 'cog-outline',
} as const;

export type NombreDeIcono = keyof typeof ICONOS;

type Props = {
  nombre: NombreDeIcono;
  tamano?: number;
  color?: NombreDeColor;
  etiqueta?: string;
  testID?: string;
};

export function Icono({
  nombre,
  tamano = 24,
  color = 'onSurface',
  etiqueta,
  testID = `icono-${nombre}`,
}: Props) {
  const decorativo = etiqueta === undefined;
  return (
    <MaterialCommunityIcons
      name={ICONOS[nombre]}
      size={tamano}
      color={colores[color]}
      testID={testID}
      accessibilityLabel={etiqueta}
      accessibilityElementsHidden={decorativo}
      importantForAccessibility={decorativo ? 'no-hide-descendants' : 'auto'}
    />
  );
}
