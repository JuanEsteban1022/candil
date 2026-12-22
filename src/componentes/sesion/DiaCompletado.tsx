// Estado final tras tocar "Terminé" con un día nuevo (R10 de HU-002) y micro-cierre emocional
// de HU-003: un toque opcional para marcar cómo se siente. Al elegir una, desaparecen las
// opciones (solo una emoción por sesión, R3) y se agradece. "Volver al inicio" siempre está.

import { Pressable, Text, View } from 'react-native';

import { TOTAL_DIAS_CICLO } from '../../dominio/ciclo';
import type { Emocion } from '../../dominio/dias-cumplidos';
import { estilos } from '../estilos';

const EMOCIONES: Emocion[] = ['En paz', 'Agradecido', 'Fortalecido'];

type Props = {
  diasCumplidos: number;
  emocionElegida: boolean;
  guardandoEmocion: boolean;
  errorEmocion: string | null;
  alElegirEmocion: (emocion: Emocion) => void;
  alVolver: () => void;
};

export function DiaCompletado({
  diasCumplidos,
  emocionElegida,
  guardandoEmocion,
  errorEmocion,
  alElegirEmocion,
  alVolver,
}: Props) {
  return (
    <View style={[estilos.contenedor, { justifyContent: 'center' }]}>
      <Text style={estilos.titulo}>Día cumplido</Text>
      <Text style={estilos.explicacion}>
        {`Llevas ${diasCumplidos} de ${TOTAL_DIAS_CICLO} días`}
      </Text>

      {emocionElegida ? (
        <Text style={estilos.explicacion}>Gracias por este momento.</Text>
      ) : (
        <>
          <Text style={estilos.explicacion}>¿Cómo te sientes?</Text>
          {EMOCIONES.map((emocion) => (
            <Pressable
              key={emocion}
              accessibilityRole="button"
              accessibilityState={{ disabled: guardandoEmocion }}
              disabled={guardandoEmocion}
              style={[estilos.opcion, guardandoEmocion && { opacity: 0.6 }]}
              onPress={() => alElegirEmocion(emocion)}
            >
              <Text style={estilos.textoOpcion}>{emocion}</Text>
            </Pressable>
          ))}
          {errorEmocion && (
            <Text accessibilityRole="alert" style={estilos.error}>
              {errorEmocion}
            </Text>
          )}
        </>
      )}

      <Pressable accessibilityRole="button" style={estilos.boton} onPress={alVolver}>
        <Text style={estilos.textoBoton}>Volver al inicio</Text>
      </Pressable>
    </View>
  );
}
