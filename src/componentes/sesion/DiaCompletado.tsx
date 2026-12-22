// Estado final tras tocar "Terminé" con un día nuevo (R10 de HU-002) y micro-cierre emocional
// de HU-003: un toque opcional para marcar cómo se siente. Al elegir una, desaparecen las
// opciones (solo una emoción por sesión, R3) y se agradece. "Volver al inicio" siempre está.

import { Pressable, StyleSheet, View } from 'react-native';

import { TOTAL_DIAS_CICLO } from '../../dominio/ciclo';
import type { Emocion } from '../../dominio/dias-cumplidos';
import { AREA_TACTIL_MINIMA, colores, espaciado, radios } from '../../tema';
import { Boton } from '../ui/Boton';
import { Icono } from '../ui/Icono';
import type { NombreDeIcono } from '../ui/Icono';
import { Texto } from '../ui/Texto';
import type { NombreDeColor } from '../../tema';

const EMOCIONES: { emocion: Emocion; icono: NombreDeIcono; color: NombreDeColor }[] = [
  { emocion: 'En paz', icono: 'hoja', color: 'secondary' },
  { emocion: 'Agradecido', icono: 'corazon', color: 'primary' },
  { emocion: 'Fortalecido', icono: 'rayo', color: 'tertiary' },
];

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
    <View style={estilos.contenedor}>
      <View style={estilos.centro}>
        <Icono nombre="marcado" color="secondary" tamano={48} />
        <Texto variante="displayGrande">Día cumplido</Texto>
        <Texto variante="cuerpoGrande" color="onSurfaceVariant">
          {`Llevas ${diasCumplidos} de ${TOTAL_DIAS_CICLO} días`}
        </Texto>
      </View>
      {emocionElegida ? (
        <Texto variante="tituloGrande">Gracias por este momento.</Texto>
      ) : (
        <View style={estilos.cierre}>
          <Texto variante="tituloGrande">¿Cómo te sientes?</Texto>
          <View style={estilos.emociones}>
            {EMOCIONES.map(({ emocion, icono, color }) => (
              <Pressable
                key={emocion}
                accessibilityRole="button"
                accessibilityState={{ disabled: guardandoEmocion }}
                disabled={guardandoEmocion}
                onPress={() => alElegirEmocion(emocion)}
                style={({ pressed }) => [
                  estilos.emocion,
                  (guardandoEmocion || pressed) && { opacity: 0.6 },
                ]}
              >
                <Icono nombre={icono} color={color} />
                <Texto variante="etiquetaMedia">{emocion}</Texto>
              </Pressable>
            ))}
          </View>
          {errorEmocion && (
            <Texto accessibilityRole="alert" color="error">
              {errorEmocion}
            </Texto>
          )}
        </View>
      )}
      <Boton texto="Volver al inicio" alPresionar={alVolver} />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.lg },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espaciado.sm },
  cierre: { gap: espaciado.md },
  emociones: { flexDirection: 'row', gap: espaciado.sm },
  emocion: {
    flex: 1,
    minHeight: AREA_TACTIL_MINIMA + 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaciado.sm,
    padding: espaciado.sm,
    borderWidth: 1,
    borderColor: colores.outlineVariant,
    borderRadius: radios.lg,
    backgroundColor: colores.surfaceContainerLowest,
  },
});
