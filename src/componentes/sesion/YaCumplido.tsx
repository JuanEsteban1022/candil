// Estado cuando el día de hoy ya estaba cumplido (R12): cálido, sin "Terminé", y con el
// texto del nivel que hizo para poder releerlo.

import { ScrollView, StyleSheet, View } from 'react-native';

import { TOTAL_DIAS_CICLO } from '../../dominio/ciclo';
import { espaciado } from '../../tema';
import { Boton } from '../ui/Boton';
import { Icono } from '../ui/Icono';
import { Tarjeta } from '../ui/Tarjeta';
import { Texto } from '../ui/Texto';

type Props = {
  diasCumplidos: number;
  texto: string;
  alVolver: () => void;
};

export function YaCumplido({ diasCumplidos, texto, alVolver }: Props) {
  return (
    <View style={estilos.contenedor}>
      <View style={estilos.encabezado}>
        <Icono nombre="marcado" color="secondary" tamano={40} />
        <Texto variante="titularGrande">Ya cumpliste hoy</Texto>
        <Texto color="onSurfaceVariant">
          {`Llevas ${diasCumplidos} de ${TOTAL_DIAS_CICLO} días`}
        </Texto>
      </View>
      <ScrollView contentContainerStyle={estilos.lectura}>
        <Tarjeta relleno="lg">
          <Texto variante="titularMedio">{texto}</Texto>
        </Tarjeta>
      </ScrollView>
      <Boton texto="Volver al inicio" alPresionar={alVolver} />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.md },
  encabezado: { gap: espaciado.sm },
  lectura: { flexGrow: 1, justifyContent: 'center' },
});
