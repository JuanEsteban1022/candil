// Paso 2 de la sesión: leer el texto del nivel y tocar "Terminé" (R10, R11, R13).
// Cabecera con flecha para salir sin registrar nada (R14), tarjeta con el texto en serif.

import { ScrollView, StyleSheet, View } from 'react-native';

import { espaciado } from '../../tema';
import { Boton } from '../ui/Boton';
import { BotonDeIcono } from '../ui/BotonDeIcono';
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
        <BotonDeIcono icono="atras" etiqueta="Volver" alPresionar={alVolver} />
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
  titulo: { flex: 1 },
  lectura: { flexGrow: 1, justifyContent: 'center' },
  tarjeta: { gap: espaciado.md },
  pie: { gap: espaciado.sm },
});
