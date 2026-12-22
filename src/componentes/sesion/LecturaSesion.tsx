// Paso 2 de la sesión: leer el texto del nivel y tocar "Terminé" (R10, R11, R13).
// Cabecera con flecha para salir sin registrar nada (R14), tarjeta con el texto en serif.

import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AREA_TACTIL_MINIMA, colores, espaciado, radios } from '../../tema';
import { Boton } from '../ui/Boton';
import { Icono } from '../ui/Icono';
import { Tarjeta } from '../ui/Tarjeta';
import { Texto } from '../ui/Texto';

type Props = {
  cabecera: string; // por ejemplo "Oración guiada · 15 segundos"
  etiqueta: string; // por ejemplo "Día 13 · Después de preparar el café"
  texto: string;
  guardando: boolean;
  error: string | null;
  alTerminar: () => void;
  alCambiarNivel: () => void;
  alVolver: () => void;
};

export function LecturaSesion({
  cabecera,
  etiqueta,
  texto,
  guardando,
  error,
  alTerminar,
  alCambiarNivel,
  alVolver,
}: Props) {
  return (
    <View style={estilos.contenedor}>
      <View style={estilos.cabecera}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={alVolver}
          style={estilos.volver}
        >
          <Icono nombre="atras" />
        </Pressable>
        <Texto variante="mono" color="onSurfaceVariant" style={estilos.titulo}>
          {cabecera}
        </Texto>
      </View>
      <ScrollView contentContainerStyle={estilos.lectura}>
        <Tarjeta relleno="lg" style={estilos.tarjeta}>
          <Texto variante="etiquetaMedia" color="secondary">
            {etiqueta}
          </Texto>
          <Texto variante="titularMedio">{texto}</Texto>
        </Tarjeta>
      </ScrollView>
      <View style={estilos.pie}>
        {error && (
          <Texto accessibilityRole="alert" color="error">
            {error}
          </Texto>
        )}
        <Boton texto="Terminé" desactivado={guardando} alPresionar={alTerminar} />
        <Boton texto="Cambiar nivel" variante="texto" alPresionar={alCambiarNivel} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.md },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espaciado.md },
  volver: {
    width: AREA_TACTIL_MINIMA,
    height: AREA_TACTIL_MINIMA,
    borderRadius: radios.completo,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colores.outlineVariant,
    backgroundColor: colores.surfaceContainerLowest,
  },
  titulo: { flex: 1 },
  lectura: { flexGrow: 1, justifyContent: 'center' },
  tarjeta: { gap: espaciado.md },
  pie: { gap: espaciado.sm },
});
