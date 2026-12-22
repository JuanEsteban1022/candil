// Pantalla inicial tras el onboarding (R10 de HU-001 y R17 de HU-002).
// Provisional: el anillo real y el mensaje de gracia llegan con HU-005. Aquí solo se muestran
// los días cumplidos, su porcentaje y el acceso a la sesión del día.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TOTAL_DIAS_CICLO, porcentajeDelCiclo } from '../../dominio/ciclo';
import type { Habito } from '../../dominio/configurar-habito';
import { estilos as estilosComunes } from '../estilos';

type Props = {
  habito: Habito;
  diasCumplidos: number;
  alEmpezarSesion: () => void;
};

export function PantallaInicio({ habito, diasCumplidos, alEmpezarSesion }: Props) {
  return (
    <View style={estilos.contenedor}>
      <View style={estilos.anillo}>
        <Text style={estilos.porcentaje}>{`${porcentajeDelCiclo(diasCumplidos)} %`}</Text>
      </View>
      <Text style={estilos.dia}>
        {diasCumplidos === 0
          ? `Día 1 de ${TOTAL_DIAS_CICLO}`
          : `${diasCumplidos} de ${TOTAL_DIAS_CICLO} días cumplidos`}
      </Text>
      <Text style={estilos.disciplina}>{habito.disciplina}</Text>
      <Text style={estilos.ancla}>{`${habito.ancla} · ${habito.hora}`}</Text>
      <Pressable
        accessibilityRole="button"
        style={[estilosComunes.boton, estilos.boton]}
        onPress={alEmpezarSesion}
      >
        <Text style={estilosComunes.textoBoton}>Hacer mi sesión de hoy</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  anillo: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 10,
    borderColor: '#d2e3fc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  porcentaje: { fontSize: 32, fontWeight: '600' },
  dia: { fontSize: 20, fontWeight: '600' },
  disciplina: { fontSize: 18 },
  ancla: { fontSize: 15, color: '#5f6368', textAlign: 'center' },
  boton: { alignSelf: 'stretch', marginTop: 12 },
});
