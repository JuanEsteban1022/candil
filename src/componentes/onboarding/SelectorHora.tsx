// Selector de hora del onboarding. Usa el selector nativo, que decide solo el
// formato 12 h o 24 h según el dispositivo (R3).

import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

import { fechaDeHora, horaDeFecha } from '../../infraestructura/fecha';
import { Boton } from '../ui/Boton';

type Props = {
  hora: string; // HH:MM
  alCambiar: (hora: string) => void;
};

export function SelectorHora({ hora, alCambiar }: Props) {
  const valor = fechaDeHora(hora);

  if (Platform.OS === 'android') {
    // En Android el selector es un diálogo que se abre con un botón.
    return (
      <Boton
        variante="secundario"
        texto={valor.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
        alPresionar={() =>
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
      />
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
