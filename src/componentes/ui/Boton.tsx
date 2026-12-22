// Botón del rediseño, con las tres variantes de las maquetas: primario (píldora índigo),
// secundario (borde y fondo de tarjeta) y de texto (sin fondo).

import { Pressable, StyleSheet } from 'react-native';

import { AREA_TACTIL_MINIMA, colores, espaciado, radios } from '../../tema';
import type { NombreDeColor } from '../../tema';
import { Icono } from './Icono';
import type { NombreDeIcono } from './Icono';
import { Texto } from './Texto';

type Variante = 'primario' | 'secundario' | 'texto';

type Props = {
  texto: string;
  alPresionar: () => void;
  variante?: Variante;
  desactivado?: boolean;
  icono?: NombreDeIcono;
};

const COLOR_DEL_TEXTO: Record<Variante, NombreDeColor> = {
  primario: 'onPrimary',
  secundario: 'onSurface',
  texto: 'primary',
};

function fondo(variante: Variante, presionado: boolean) {
  switch (variante) {
    case 'primario':
      return { backgroundColor: presionado ? colores.primaryContainer : colores.primary };
    case 'secundario':
      return {
        backgroundColor: presionado ? colores.surfaceContainerLow : colores.surfaceContainerLowest,
        borderWidth: 1,
        borderColor: colores.outlineVariant,
      };
    case 'texto':
      return { backgroundColor: 'transparent', opacity: presionado ? 0.6 : 1 };
  }
}

export function Boton({
  texto,
  alPresionar,
  variante = 'primario',
  desactivado = false,
  icono,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desactivado }}
      disabled={desactivado}
      onPress={alPresionar}
      style={({ pressed }) => [
        estilos.base,
        fondo(variante, pressed),
        desactivado && estilos.desactivado,
      ]}
    >
      {icono && <Icono nombre={icono} tamano={20} color={COLOR_DEL_TEXTO[variante]} />}
      <Texto variante="etiquetaGrande" color={COLOR_DEL_TEXTO[variante]}>
        {texto}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    alignSelf: 'stretch',
    minHeight: Math.max(52, AREA_TACTIL_MINIMA),
    paddingHorizontal: espaciado.lg,
    paddingVertical: espaciado.md,
    borderRadius: radios.completo,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaciado.sm,
  },
  desactivado: { opacity: 0.5 },
});
