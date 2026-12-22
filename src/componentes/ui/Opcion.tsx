// Tarjeta seleccionable de las maquetas (por ejemplo, la disciplina): elegida va en el verde
// secundario y muestra una marca; sin elegir, el estilo de tarjeta con un círculo vacío.

import { Pressable, StyleSheet, View } from 'react-native';

import { AREA_TACTIL_MINIMA, colores, espaciado, radios } from '../../tema';
import { Icono } from './Icono';
import type { NombreDeIcono } from './Icono';
import { Texto } from './Texto';

type Props = {
  titulo: string;
  descripcion?: string;
  icono?: NombreDeIcono;
  elegida: boolean;
  alPresionar: () => void;
};

export function Opcion({ titulo, descripcion, icono, elegida, alPresionar }: Props) {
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
      {icono && (
        <Icono nombre={icono} color={elegida ? 'onSecondaryContainer' : 'onSurfaceVariant'} />
      )}
      <View style={estilos.textos}>
        <Texto variante="tituloMedio" color={elegida ? 'onSecondaryContainer' : 'onSurface'}>
          {titulo}
        </Texto>
        {descripcion !== undefined && (
          <Texto color={elegida ? 'onSecondaryContainer' : 'onSurfaceVariant'}>
            {descripcion}
          </Texto>
        )}
      </View>
      <Icono
        nombre={elegida ? 'marcado' : 'vacio'}
        color={elegida ? 'secondary' : 'outline'}
      />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    minHeight: AREA_TACTIL_MINIMA,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaciado.md,
    padding: espaciado.md,
    borderWidth: 1,
    borderRadius: radios.lg,
  },
  elegida: {
    backgroundColor: colores.secondaryContainer,
    borderColor: colores.secondary,
  },
  sinElegir: {
    backgroundColor: colores.surfaceContainerLowest,
    borderColor: colores.outlineVariant,
  },
  textos: { flex: 1, gap: espaciado.xs },
});
