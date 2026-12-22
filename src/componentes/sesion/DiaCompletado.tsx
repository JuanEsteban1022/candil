// Estado final tras tocar "Terminé" con un día nuevo (R10).
// El micro-cierre emocional (HU-003) se añadirá aquí.

import { Pressable, Text, View } from 'react-native';

import { TOTAL_DIAS_CICLO } from '../../dominio/ciclo';
import { estilos } from '../estilos';

type Props = {
  diasCumplidos: number;
  alVolver: () => void;
};

export function DiaCompletado({ diasCumplidos, alVolver }: Props) {
  return (
    <View style={[estilos.contenedor, { justifyContent: 'center' }]}>
      <Text style={estilos.titulo}>Día cumplido</Text>
      <Text style={estilos.explicacion}>
        {`Llevas ${diasCumplidos} de ${TOTAL_DIAS_CICLO} días`}
      </Text>
      <Pressable accessibilityRole="button" style={estilos.boton} onPress={alVolver}>
        <Text style={estilos.textoBoton}>Volver al inicio</Text>
      </Pressable>
    </View>
  );
}
