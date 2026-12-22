// Pantalla de Ajustes de HU-006: cambiar la hora del recordatorio. Las reglas viven en el
// dominio (cambiarHoraDelRecordatorio); aquí solo se muestra la hora y sus mensajes.
// Tras guardar se queda en la pantalla, con la hora guardada y sin mensaje de éxito (R9).

import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';

import { cambiarDisciplinaHabitual } from '../../dominio/cambiar-disciplina';
import { cambiarHoraDelRecordatorio } from '../../dominio/cambiar-hora';
import type { Consentimiento } from '../../dominio/compartir-uso';
import type { Disciplina, Habito, RepositorioHabito } from '../../dominio/configurar-habito';
import type { DiaCumplido, RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
import type { ProgramadorDeAvisos } from '../../dominio/recordatorios';
import { horaDeFecha } from '../../infraestructura/fecha';
import { colores, espaciado } from '../../tema';
import { DETALLE_DE_DISCIPLINA, DISCIPLINAS } from '../onboarding/opciones';
import { SelectorHora } from '../onboarding/SelectorHora';
import { Boton } from '../ui/Boton';
import { Opcion } from '../ui/Opcion';
import { BotonDeIcono } from '../ui/BotonDeIcono';
import { Tarjeta } from '../ui/Tarjeta';
import { Texto } from '../ui/Texto';

// RT-01 R11 y R11b: la sección "Compartir uso anónimo" y el ID anónimo, si se ofrecen.
export type UsoAnonimoEnAjustes = {
  consentimiento: Consentimiento | null;
  id: string | null;
  alCambiar: (respuesta: Consentimiento) => void | Promise<unknown>;
  alCopiarId: (id: string) => void | Promise<unknown>;
};

type Props = {
  habito: Habito;
  repositorioHabito: RepositorioHabito;
  repositorioDias: RepositorioDiasCumplidos;
  programador: ProgramadorDeAvisos;
  hoy: () => string; // fecha local AAAA-MM-DD, evaluada al guardar
  horaActual?: () => string; // hora local HH:MM, evaluada al guardar (por defecto, la del reloj)
  alVolver: () => void;
  usoAnonimo?: UsoAnonimoEnAjustes;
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
  usoAnonimo,
}: Props) {
  const [guardado, setGuardado] = useState(habito);
  const [hora, setHora] = useState(habito.hora);
  const [error, setError] = useState<string | null>(null);
  // Un solo guardado a la vez (hora o disciplina): dos seguidos se pisarían, porque cada uno
  // escribe el hábito completo (HU-007 R5).
  const ocupadoRef = useRef(false);
  const [guardando, setGuardando] = useState(false);
  const [idCopiado, setIdCopiado] = useState<string | null>(null);

  async function guardar() {
    if (ocupadoRef.current) {
      return; // un doble toque no vuelve a guardar
    }
    ocupadoRef.current = true;
    setGuardando(true);
    setError(null);
    // Sin los días no se reprograma nada: podría avisarse de un día ya cumplido (R7).
    const dias: DiaCumplido[] | null = await repositorioDias.obtenerTodos().catch(() => null);
    const resultado = await cambiarHoraDelRecordatorio(
      { habito: guardado, hora, dias, ahora: { fecha: hoy(), hora: horaActual() } },
      { repositorio: repositorioHabito, programador },
    );
    ocupadoRef.current = false;
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setGuardado(resultado.habito);
  }

  // HU-007 R2 a R5: la disciplina habitual se guarda al instante al tocar una opción.
  async function elegirDisciplina(disciplina: Disciplina) {
    if (ocupadoRef.current) {
      return;
    }
    ocupadoRef.current = true;
    setError(null);
    const resultado = await cambiarDisciplinaHabitual(
      { habito: guardado, disciplina },
      { repositorio: repositorioHabito },
    );
    ocupadoRef.current = false;
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setGuardado(resultado.habito);
  }

  async function copiarId(id: string) {
    try {
      await usoAnonimo?.alCopiarId(id);
      setIdCopiado(id);
    } catch {
      // Si no se pudo copiar, no se dice "ID copiado" ni se muestra ningún error.
    }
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
        <Tarjeta relleno="lg" style={estilos.tarjeta}>
          <Texto variante="tituloMedio">Disciplina habitual</Texto>
          {DISCIPLINAS.map((d) => (
            <Opcion
              key={d}
              titulo={d}
              icono={DETALLE_DE_DISCIPLINA[d].icono}
              elegida={guardado.disciplina === d}
              alPresionar={() => void elegirDisciplina(d)}
            />
          ))}
        </Tarjeta>
        {usoAnonimo && (
          <Tarjeta relleno="lg" style={estilos.tarjeta}>
            <View style={estilos.fila}>
              <Texto variante="tituloMedio" style={estilos.etiqueta}>
                Compartir uso anónimo
              </Texto>
              <Switch
                accessibilityLabel="Compartir uso anónimo"
                value={usoAnonimo.consentimiento === 'aceptado'}
                onValueChange={(encendido) =>
                  void usoAnonimo.alCambiar(encendido ? 'aceptado' : 'rechazado')
                }
                trackColor={{ false: colores.outlineVariant, true: colores.secondary }}
                thumbColor={colores.surfaceContainerLowest}
              />
            </View>
            {usoAnonimo.id !== null && (
              <View style={estilos.tarjeta}>
                <Texto variante="etiquetaMedia" color="onSurfaceVariant">
                  Tu ID anónimo
                </Texto>
                <Texto variante="mono" selectable>
                  {usoAnonimo.id}
                </Texto>
                <Boton
                  texto="Copiar ID"
                  variante="secundario"
                  alPresionar={() => void copiarId(usoAnonimo.id as string)}
                />
                {idCopiado === usoAnonimo.id && (
                  <Texto variante="etiquetaMedia" color="secondary">
                    ID copiado
                  </Texto>
                )}
              </View>
            )}
          </Tarjeta>
        )}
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
  etiqueta: { flex: 1 },
  pie: { gap: espaciado.sm },
});
