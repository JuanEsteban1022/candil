// Botón redondo con un solo ícono (volver, ajustes). Siempre lleva una etiqueta para el lector de
// pantalla, porque el ícono solo no dice nada.

import { Pressable, StyleSheet } from 'react-native';

import { AREA_TACTIL_MINIMA, colores, radios } from '../../tema';
import { Icono } from './Icono';
import type { NombreDeIcono } from './Icono';

type Props = {
  icono: NombreDeIcono;
  etiqueta: string;
  alPresionar: () => void;
};

export function BotonDeIcono({ icono, etiqueta, alPresionar }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      onPress={alPresionar}
      style={({ pressed }) => [estilos.base, pressed && { opacity: 0.7 }]}
    >
      <Icono nombre={icono} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    width: AREA_TACTIL_MINIMA,
    height: AREA_TACTIL_MINIMA,
    borderRadius: radios.completo,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colores.outlineVariant,
    backgroundColor: colores.surfaceContainerLowest,
  },
});
