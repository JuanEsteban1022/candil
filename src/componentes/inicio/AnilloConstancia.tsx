// Anillo de constancia de HU-005: arco continuo con react-native-svg (R7).
// Muestra solo lo acumulado: sin marcas por día ni huecos que parezcan una racha rota.
// Dentro del anillo: el porcentaje (serif) y el conteo "N / 66 días" (monoespaciada). El lector
// de pantalla anuncia la barra como "N de 66 días cumplidos".

import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import {
  TOTAL_DIAS_CICLO,
  fraccionDelCiclo,
  porcentajeDelCiclo,
} from '../../dominio/ciclo';
import { colores } from '../../tema';
import { Texto } from '../ui/Texto';
import { desplazamientoDelArco, geometriaDelAnillo } from './geometria-anillo';

const GROSOR = 12;

type Props = {
  diasCumplidos: number;
  tamano?: number;
};

export function AnilloConstancia({ diasCumplidos, tamano = 160 }: Props) {
  const { centro, radio, circunferencia } = geometriaDelAnillo(tamano, GROSOR);
  const desplazamiento = desplazamientoDelArco(
    circunferencia,
    fraccionDelCiclo(diasCumplidos),
  );
  const valor = Math.min(Math.max(diasCumplidos, 0), TOTAL_DIAS_CICLO);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${valor} de ${TOTAL_DIAS_CICLO} días cumplidos`}
      accessibilityValue={{ min: 0, max: TOTAL_DIAS_CICLO, now: valor }}
      style={{ width: tamano, height: tamano }}
    >
      <Svg width={tamano} height={tamano}>
        <Circle
          testID="pista-anillo"
          cx={centro}
          cy={centro}
          r={radio}
          stroke={colores.surfaceContainerHighest}
          strokeWidth={GROSOR}
          fill="none"
        />
        <Circle
          testID="arco-progreso"
          cx={centro}
          cy={centro}
          r={radio}
          stroke={colores.secondary}
          strokeWidth={GROSOR}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circunferencia}
          strokeDashoffset={desplazamiento}
          rotation={-90}
          origin={`${centro}, ${centro}`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, estilos.centro]} pointerEvents="none">
        <Texto variante="displayGrande">{`${porcentajeDelCiclo(diasCumplidos)} %`}</Texto>
        <Texto variante="mono" color="onSurfaceVariant">
          {`${valor} / ${TOTAL_DIAS_CICLO} días`}
        </Texto>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
