// Paso 1 de la sesión: elegir el nivel del día (R10).

import { Pressable, Text, View } from 'react-native';

import type { Nivel } from '../../dominio/dias-cumplidos';
import { estilos } from '../estilos';

const NIVELES: Nivel[] = ['15 segundos', '1 minuto', '5 minutos'];

export function SelectorNivel({ alElegir }: { alElegir: (nivel: Nivel) => void }) {
  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>¿Cómo está tu día?</Text>
      {NIVELES.map((nivel) => (
        <Pressable
          key={nivel}
          accessibilityRole="button"
          style={estilos.opcion}
          onPress={() => alElegir(nivel)}
        >
          <Text style={estilos.textoOpcion}>{nivel}</Text>
        </Pressable>
      ))}
    </View>
  );
}
