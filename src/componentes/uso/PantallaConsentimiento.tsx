// Pantalla de consentimiento de RT-01 (R8 y R8b): se pregunta una sola vez, tras el onboarding.
// Los dos botones pesan lo mismo a propósito: decir que no es tan fácil como decir que sí.

import { StyleSheet, View } from 'react-native';

import type { Consentimiento } from '../../dominio/compartir-uso';
import { espaciado } from '../../tema';
import { Boton } from '../ui/Boton';
import { Icono } from '../ui/Icono';
import { Tarjeta } from '../ui/Tarjeta';
import { Texto } from '../ui/Texto';

type Props = {
  alResponder: (respuesta: Consentimiento) => void;
};

export function PantallaConsentimiento({ alResponder }: Props) {
  return (
    <View style={estilos.contenedor}>
      <View style={estilos.cabecera}>
        <Icono nombre="vela" color="flame" tamano={28} />
      </View>
      <View style={estilos.centro}>
        <Texto variante="displayGrande">Ayúdanos a mejorar Candil</Texto>
        <Tarjeta relleno="lg">
          <Texto variante="cuerpoGrande">
            Si aceptas, Candil enviará de forma anónima cuántos días cumples y en qué nivel, para
            saber si la app ayuda a mantener el hábito. No enviamos tu nombre, lo que eliges
            practicar, tu rutina, tu hora ni cómo te sientes. Puedes cambiarlo cuando quieras en
            Ajustes.
          </Texto>
        </Tarjeta>
      </View>
      <View style={estilos.pie}>
        <Boton texto="Sí, ayudar" alPresionar={() => alResponder('aceptado')} />
        <Boton
          texto="No, gracias"
          variante="secundario"
          alPresionar={() => alResponder('rechazado')}
        />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.md },
  cabecera: { flexDirection: 'row', alignItems: 'center' },
  centro: { flex: 1, justifyContent: 'center', gap: espaciado.lg },
  pie: { gap: espaciado.sm },
});
