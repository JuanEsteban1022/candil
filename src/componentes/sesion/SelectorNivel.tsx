// Paso 1 de la sesión: elegir el nivel del día (R10). Cada nivel es una tarjeta con su insignia
// (15s, 1m, 5m), su subtítulo y una flecha.

import { Pressable, StyleSheet, View } from 'react-native';

import type { Nivel } from '../../dominio/dias-cumplidos';
import { AREA_TACTIL_MINIMA, colores, espaciado, radios } from '../../tema';
import { Icono } from '../ui/Icono';
import { Texto } from '../ui/Texto';

const NIVELES: { nivel: Nivel; insignia: string; subtitulo: string }[] = [
  { nivel: '15 segundos', insignia: '15s', subtitulo: 'Un respiro breve' },
  { nivel: '1 minuto', insignia: '1m', subtitulo: 'Pausa serena' },
  { nivel: '5 minutos', insignia: '5m', subtitulo: 'Tiempo profundo' },
];

export function SelectorNivel({ alElegir }: { alElegir: (nivel: Nivel) => void }) {
  return (
    <View style={estilos.contenedor}>
      <Texto variante="titularGrande">¿Cómo está tu día?</Texto>
      {NIVELES.map(({ nivel, insignia, subtitulo }) => (
        <Pressable
          key={nivel}
          accessibilityRole="button"
          onPress={() => alElegir(nivel)}
          style={({ pressed }) => [estilos.tarjeta, pressed && { opacity: 0.85 }]}
        >
          <View style={estilos.insignia}>
            <Texto variante="mono" color="onSecondaryContainer">
              {insignia}
            </Texto>
          </View>
          <View style={estilos.textos}>
            <Texto variante="tituloMedio">{nivel}</Texto>
            <Texto color="onSurfaceVariant">{subtitulo}</Texto>
          </View>
          <Icono nombre="flecha" color="primary" />
        </Pressable>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.md },
  tarjeta: {
    minHeight: AREA_TACTIL_MINIMA,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaciado.md,
    padding: espaciado.md,
    borderWidth: 1,
    borderColor: colores.outlineVariant,
    borderRadius: radios.lg,
    backgroundColor: colores.surfaceContainerLowest,
  },
  insignia: {
    width: 44,
    height: 44,
    borderRadius: radios.completo,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.secondaryContainer,
  },
  textos: { flex: 1 },
});
