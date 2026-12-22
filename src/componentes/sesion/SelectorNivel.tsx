// Paso 1 de la sesión: elegir el nivel del día (R10). Cada nivel es una tarjeta con su insignia
// (15s, 1m, 5m), su subtítulo y una flecha.

import { Pressable, StyleSheet, View } from 'react-native';

import type { Disciplina } from '../../dominio/configurar-habito';
import type { Nivel } from '../../dominio/dias-cumplidos';
import { otraDisciplina } from '../../dominio/disciplina-de-hoy';
import { AREA_TACTIL_MINIMA, colores, espaciado, radios } from '../../tema';
import { Boton } from '../ui/Boton';
import { Icono } from '../ui/Icono';
import { Texto } from '../ui/Texto';

const NIVELES: { nivel: Nivel; insignia: string; subtitulo: string }[] = [
  { nivel: '15 segundos', insignia: '15s', subtitulo: 'Un respiro breve' },
  { nivel: '1 minuto', insignia: '1m', subtitulo: 'Pausa serena' },
  { nivel: '5 minutos', insignia: '5m', subtitulo: 'Tiempo profundo' },
];

// HU-007 R6: el texto del enlace nombra la disciplina que se ofrece, que es la otra de la de hoy.
const TEXTO_PARA_CAMBIAR: Record<Disciplina, string> = {
  'Lectura de un Salmo': 'Hoy prefiero leer un Salmo',
  'Oración guiada': 'Hoy prefiero orar',
};

type Props = {
  alElegir: (nivel: Nivel) => void;
  disciplinaDeHoy: Disciplina;
  habitual: Disciplina;
  alCambiarDisciplina: () => void;
};

export function SelectorNivel({ alElegir, disciplinaDeHoy, habitual, alCambiarDisciplina }: Props) {
  return (
    <View style={estilos.contenedor}>
      <Texto variante="titularGrande">¿Cómo está tu día?</Texto>
      {disciplinaDeHoy !== habitual && (
        <Texto variante="etiquetaGrande" color="secondary">
          {`Hoy: ${disciplinaDeHoy}`}
        </Texto>
      )}
      {NIVELES.map(({ nivel, insignia, subtitulo }) => (
        <Pressable
          key={nivel}
          accessibilityRole="button"
          onPress={() => alElegir(nivel)}
          style={({ pressed }) => [estilos.tarjeta, pressed && { opacity: 0.85 }]}
        >
          <View style={estilos.insignia}>
            <Texto variante="mono" color="onSecondaryContainer">
              {insignia}
            </Texto>
          </View>
          <View style={estilos.textos}>
            <Texto variante="tituloMedio">{nivel}</Texto>
            <Texto color="onSurfaceVariant">{subtitulo}</Texto>
          </View>
          <Icono nombre="flecha" color="primary" />
        </Pressable>
      ))}
      <Boton
        texto={TEXTO_PARA_CAMBIAR[otraDisciplina(disciplinaDeHoy)]}
        variante="texto"
        alPresionar={alCambiarDisciplina}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.md },
  tarjeta: {
    minHeight: AREA_TACTIL_MINIMA,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaciado.md,
    padding: espaciado.md,
    borderWidth: 1,
    borderColor: colores.outlineVariant,
    borderRadius: radios.lg,
    backgroundColor: colores.surfaceContainerLowest,
  },
  insignia: {
    width: 44,
    height: 44,
    borderRadius: radios.completo,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.secondaryContainer,
  },
  textos: { flex: 1 },
});
