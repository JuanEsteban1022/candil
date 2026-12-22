// Pantalla inicial (R10 de HU-001, R17 de HU-002 y R4 a R8 de HU-005), con el diseño del
// rediseño: cabecera con la vela, anillo, disciplina en serif y el ancla con su hora.
// Recibe ya resuelto el texto del mensaje de gracia: nunca sabe cuántos días faltaron, así
// que no puede mostrarlo (sin culpa por construcción, R5).

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { colores, espaciado, radios } from '../../tema';
import { Boton } from '../ui/Boton';
import { BotonDeIcono } from '../ui/BotonDeIcono';
import { Icono } from '../ui/Icono';
import { Texto } from '../ui/Texto';
import { AnilloConstancia } from './AnilloConstancia';

type Props = {
  habito: Habito;
  diasCumplidos: number;
  mensajeDeGracia: string | null;
  alEmpezarSesion: () => void;
  alAbrirAjustes?: () => void; // HU-006: botón de ajustes en la cabecera, si se ofrece
  avisoRecordatorios?: ReactNode; // tarjeta de HU-004 (oferta o ajustes), si corresponde
};

export function PantallaInicio({
  habito,
  diasCumplidos,
  mensajeDeGracia,
  alEmpezarSesion,
  alAbrirAjustes,
  avisoRecordatorios,
}: Props) {
  return (
    <View style={estilos.contenedor}>
      <View style={estilos.cabecera}>
        <Icono nombre="vela" color="flame" tamano={28} testID="icono-vela" />
        <Texto variante="tituloGrande" style={estilos.titulo}>
          Hoy
        </Texto>
        {alAbrirAjustes && (
          <BotonDeIcono icono="ajustes" etiqueta="Ajustes" alPresionar={alAbrirAjustes} />
        )}
      </View>

      <View style={estilos.centro}>
        <AnilloConstancia diasCumplidos={diasCumplidos} tamano={176} />
        <Texto variante="titularGrande" style={estilos.centrado}>
          {habito.disciplina}
        </Texto>
        <View style={estilos.pildora}>
          <Icono nombre="campana" tamano={16} color="onSecondaryContainer" />
          <Texto variante="etiquetaMedia" color="onSecondaryContainer">
            {`${habito.ancla} · ${habito.hora}`}
          </Texto>
        </View>
        {mensajeDeGracia !== null && (
          <Texto variante="cuerpoGrande" color="onSurfaceVariant" style={estilos.centrado}>
            {mensajeDeGracia}
          </Texto>
        )}
        {avisoRecordatorios}
      </View>

      <Boton texto="Hacer mi sesión de hoy" alPresionar={alEmpezarSesion} />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.md },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espaciado.sm },
  titulo: { flex: 1 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espaciado.md },
  centrado: { textAlign: 'center' },
  pildora: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaciado.sm,
    paddingHorizontal: espaciado.md,
    paddingVertical: espaciado.sm,
    borderRadius: radios.completo,
    backgroundColor: colores.secondaryContainer,
  },
});
