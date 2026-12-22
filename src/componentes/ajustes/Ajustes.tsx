// Pantalla de Ajustes de HU-006: cambiar la hora del recordatorio. Las reglas viven en el
// dominio (cambiarHoraDelRecordatorio); aquí solo se muestra la hora y sus mensajes.
// Tras guardar se queda en la pantalla, con la hora guardada y sin mensaje de éxito (R9).

import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { cambiarHoraDelRecordatorio } from '../../dominio/cambiar-hora';
import type { Habito, RepositorioHabito } from '../../dominio/configurar-habito';
import type { DiaCumplido, RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
import type { ProgramadorDeAvisos } from '../../dominio/recordatorios';
import { horaDeFecha } from '../../infraestructura/fecha';
import { espaciado } from '../../tema';
import { SelectorHora } from '../onboarding/SelectorHora';
import { Boton } from '../ui/Boton';
import { BotonDeIcono } from '../ui/BotonDeIcono';
import { Tarjeta } from '../ui/Tarjeta';
import { Texto } from '../ui/Texto';

type Props = {
  habito: Habito;
  repositorioHabito: RepositorioHabito;
  repositorioDias: RepositorioDiasCumplidos;
  programador: ProgramadorDeAvisos;
  hoy: () => string; // fecha local AAAA-MM-DD, evaluada al guardar
  horaActual?: () => string; // hora local HH:MM, evaluada al guardar (por defecto, la del reloj)
  alVolver: () => void;
};

const horaDelReloj = () => horaDeFecha(new Date());

export function Ajustes({
  habito,
  repositorioHabito,
  repositorioDias,
  programador,
  hoy,
  horaActual = horaDelReloj,
  alVolver,
}: Props) {
  const [guardado, setGuardado] = useState(habito);
  const [hora, setHora] = useState(habito.hora);
  const [error, setError] = useState<string | null>(null);
  const guardandoRef = useRef(false);
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (guardandoRef.current) {
      return; // un doble toque no vuelve a guardar
    }
    guardandoRef.current = true;
    setGuardando(true);
    setError(null);
    // Sin los días no se reprograma nada: podría avisarse de un día ya cumplido (R7).
    const dias: DiaCumplido[] | null = await repositorioDias.obtenerTodos().catch(() => null);
    const resultado = await cambiarHoraDelRecordatorio(
      { habito: guardado, hora, dias, ahora: { fecha: hoy(), hora: horaActual() } },
      { repositorio: repositorioHabito, programador },
    );
    guardandoRef.current = false;
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setGuardado(resultado.habito);
  }

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.cabecera}>
        <BotonDeIcono icono="atras" etiqueta="Volver" alPresionar={alVolver} />
        <Texto variante="titularGrande">Ajustes</Texto>
      </View>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Tarjeta relleno="lg" style={estilos.tarjeta}>
          <View style={estilos.fila}>
            <Texto variante="tituloMedio">Hora del recordatorio</Texto>
            <Texto variante="mono" color="secondary" style={estilos.hora}>
              {guardado.hora}
            </Texto>
          </View>
          <SelectorHora
            hora={hora}
            alCambiar={(nueva) => {
              setHora(nueva);
              setError(null);
            }}
          />
        </Tarjeta>
      </ScrollView>
      <View style={estilos.pie}>
        {error && (
          <Texto accessibilityRole="alert" color="error">
            {error}
          </Texto>
        )}
        <Boton texto="Guardar" desactivado={guardando} alPresionar={guardar} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: espaciado.margenPagina, gap: espaciado.md },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espaciado.md },
  contenido: { gap: espaciado.md },
  tarjeta: { gap: espaciado.md },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hora: { fontSize: 18, lineHeight: 24 },
  pie: { gap: espaciado.sm },
});
