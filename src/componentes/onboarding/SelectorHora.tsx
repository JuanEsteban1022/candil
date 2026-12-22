// Selector de hora del onboarding. Usa el selector nativo, que decide solo el
// formato 12 h o 24 h según el dispositivo (R3).

import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { fechaDeHora, horaDeFecha } from '../../infraestructura/fecha';
import { estilos } from '../estilos';

type Props = {
  hora: string; // HH:MM
  alCambiar: (hora: string) => void;
};

export function SelectorHora({ hora, alCambiar }: Props) {
  const valor = fechaDeHora(hora);

  if (Platform.OS === 'android') {
    // En Android el selector es un diálogo que se abre con un botón.
    return (
      <Pressable
        accessibilityRole="button"
        style={[estilos.opcion, local.boton]}
        onPress={() =>
          DateTimePickerAndroid.open({
            value: valor,
            mode: 'time',
            onChange: (_evento, fecha) => {
              if (fecha) {
                alCambiar(horaDeFecha(fecha));
              }
            },
          })
        }
      >
        <Text style={estilos.textoOpcion}>
          {valor.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
        </Text>
      </Pressable>
    );
  }

  return (
    <DateTimePicker
      value={valor}
      mode="time"
      display="spinner"
      onChange={(_evento, fecha) => {
        if (fecha) {
          alCambiar(horaDeFecha(fecha));
        }
      }}
    />
  );
}

const local = StyleSheet.create({
  boton: { alignItems: 'center' },
});
