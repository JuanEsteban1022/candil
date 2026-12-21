// Pantalla inicial tras el onboarding (R10). Provisional: el anillo real llega con HU-005
// y la sesión diaria con HU-002. Aquí solo se muestra el progreso inicial del dominio.

import { StyleSheet, Text, View } from 'react-native';

import type { Habito } from '../../dominio/configurar-habito';

const TOTAL_DIAS = 66;

export function PantallaInicio({ habito }: { habito: Habito }) {
  return (
    <View style={estilos.contenedor}>
      <View style={estilos.anillo}>
        <Text style={estilos.porcentaje}>0 %</Text>
      </View>
      <Text style={estilos.dia}>{`Día 1 de ${TOTAL_DIAS}`}</Text>
      <Text style={estilos.disciplina}>{habito.disciplina}</Text>
      <Text style={estilos.ancla}>{`${habito.ancla} · ${habito.hora}`}</Text>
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
});
