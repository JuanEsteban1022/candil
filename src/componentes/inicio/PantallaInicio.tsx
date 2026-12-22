// Pantalla inicial (R10 de HU-001, R17 de HU-002 y R4 a R8 de HU-005).
// Recibe ya resuelto el texto del mensaje de gracia: nunca sabe cuántos días faltaron, así
// que no puede mostrarlo (sin culpa por construcción, R5).

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TOTAL_DIAS_CICLO } from '../../dominio/ciclo';
import type { Habito } from '../../dominio/configurar-habito';
import { estilos as estilosComunes } from '../estilos';
import { AnilloConstancia } from './AnilloConstancia';

type Props = {
  habito: Habito;
  diasCumplidos: number;
  mensajeDeGracia: string | null;
  alEmpezarSesion: () => void;
  avisoRecordatorios?: ReactNode; // tarjeta de HU-004 (oferta o ajustes), si corresponde
};

export function PantallaInicio({
  habito,
  diasCumplidos,
  mensajeDeGracia,
  alEmpezarSesion,
  avisoRecordatorios,
}: Props) {
  return (
    <View style={estilos.contenedor}>
      <AnilloConstancia diasCumplidos={diasCumplidos} />
      <Text style={estilos.dia}>
        {diasCumplidos === 0
          ? `Día 1 de ${TOTAL_DIAS_CICLO}`
          : `${diasCumplidos} de ${TOTAL_DIAS_CICLO} días cumplidos`}
      </Text>
      <Text style={estilos.disciplina}>{habito.disciplina}</Text>
      <Text style={estilos.ancla}>{`${habito.ancla} · ${habito.hora}`}</Text>
      {mensajeDeGracia !== null && <Text style={estilos.gracia}>{mensajeDeGracia}</Text>}
      {avisoRecordatorios}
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
  dia: { fontSize: 20, fontWeight: '600' },
  disciplina: { fontSize: 18 },
  ancla: { fontSize: 15, color: '#5f6368', textAlign: 'center' },
  gracia: { fontSize: 17, textAlign: 'center', color: '#1a5fb4', paddingHorizontal: 8 },
  boton: { alignSelf: 'stretch', marginTop: 12 },
});
