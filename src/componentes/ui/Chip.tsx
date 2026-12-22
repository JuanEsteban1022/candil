// Chip de las maquetas (por ejemplo, el ancla): píldora que, elegida, va en el verde secundario.

import { Pressable, StyleSheet } from 'react-native';

import { AREA_TACTIL_MINIMA, colores, espaciado, radios } from '../../tema';
import { Icono } from './Icono';
import type { NombreDeIcono } from './Icono';
import { Texto } from './Texto';

type Props = {
  texto: string;
  icono?: NombreDeIcono;
  elegida: boolean;
  alPresionar: () => void;
};

export function Chip({ texto, icono, elegida, alPresionar }: Props) {
  const color = elegida ? 'onSecondaryContainer' : 'onSurface';
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: elegida }}
      onPress={alPresionar}
      style={({ pressed }) => [
        estilos.base,
        elegida ? estilos.elegida : estilos.sinElegir,
        pressed && { opacity: 0.85 },
      ]}
    >
      {icono && <Icono nombre={icono} tamano={18} color={color} />}
      <Texto variante="etiquetaMedia" color={color}>
        {texto}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    minHeight: AREA_TACTIL_MINIMA,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaciado.sm,
    paddingHorizontal: espaciado.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: radios.completo,
  },
  elegida: {
    backgroundColor: colores.secondaryContainer,
    borderColor: colores.secondary,
  },
  sinElegir: {
    backgroundColor: colores.surfaceContainerLowest,
    borderColor: colores.outlineVariant,
  },
});
