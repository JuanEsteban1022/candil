// Paso 2 de la sesión: leer el texto del nivel y tocar "Terminé" (R10, R11, R13).

import { Pressable, ScrollView, Text, View } from 'react-native';

import { estilos } from '../estilos';

type Props = {
  texto: string;
  guardando: boolean;
  error: string | null;
  alTerminar: () => void;
  alCambiarNivel: () => void;
};

export function LecturaSesion({
  texto,
  guardando,
  error,
  alTerminar,
  alCambiarNivel,
}: Props) {
  return (
    <View style={estilos.contenedor}>
      <ScrollView>
        <Text style={estilos.lectura}>{texto}</Text>
      </ScrollView>
      <View style={estilos.pie}>
        {error && (
          <Text accessibilityRole="alert" style={estilos.error}>
            {error}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: guardando }}
          disabled={guardando}
          style={[estilos.boton, guardando && { opacity: 0.6 }]}
          onPress={alTerminar}
        >
          <Text style={estilos.textoBoton}>Terminé</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={estilos.botonSecundario}
          onPress={alCambiarNivel}
        >
          <Text style={estilos.textoBotonSecundario}>Cambiar nivel</Text>
        </Pressable>
      </View>
    </View>
  );
}
