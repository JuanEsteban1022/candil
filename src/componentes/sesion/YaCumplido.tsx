// Estado cuando el día de hoy ya estaba cumplido (R12): cálido, sin "Terminé", y con el
// texto del nivel que hizo para poder releerlo.

import { Pressable, ScrollView, Text, View } from 'react-native';

import { TOTAL_DIAS_CICLO } from '../../dominio/ciclo';
import { estilos } from '../estilos';

type Props = {
  diasCumplidos: number;
  texto: string;
  alVolver: () => void;
};

export function YaCumplido({ diasCumplidos, texto, alVolver }: Props) {
  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Ya cumpliste hoy</Text>
      <Text style={estilos.explicacion}>
        {`Llevas ${diasCumplidos} de ${TOTAL_DIAS_CICLO} días`}
      </Text>
      <ScrollView>
        <Text style={estilos.lectura}>{texto}</Text>
      </ScrollView>
      <Pressable accessibilityRole="button" style={estilos.boton} onPress={alVolver}>
        <Text style={estilos.textoBoton}>Volver al inicio</Text>
      </Pressable>
    </View>
  );
}
