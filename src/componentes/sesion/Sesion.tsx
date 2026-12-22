// Sesión diaria de HU-002 (b): elegir nivel → leer → "Terminé", con el estado "ya cumplido".
// Las reglas viven en el dominio; aquí solo se orquesta la pantalla.
// R11: la fecha se calcula al tocar "Terminé" (`hoy()` se llama en ese momento), no al abrir.
// R14: nada se registra hasta tocar "Terminé"; salir de la sesión no deja rastro.

import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { diaDelCiclo } from '../../dominio/ciclo';
import type { Disciplina, Habito } from '../../dominio/configurar-habito';
import type { ContenidoDelDia } from '../../dominio/contenido';
import { disciplinaDelDia, otraDisciplina } from '../../dominio/disciplina-de-hoy';
import {
  registrarDiaCumplido,
  registrarEmocion,
} from '../../dominio/dias-cumplidos';
import type {
  DiaCumplido,
  Emocion,
  Nivel,
  RepositorioDiasCumplidos,
} from '../../dominio/dias-cumplidos';
import { DiaCompletado } from './DiaCompletado';
import { LecturaSesion } from './LecturaSesion';
import { SelectorNivel } from './SelectorNivel';
import { YaCumplido } from './YaCumplido';

type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'eligiendo' }
  | { tipo: 'leyendo'; nivel: Nivel }
  | {
      tipo: 'completado';
      diasCumplidos: number;
      fecha: string; // día que se cumplió: ahí se guarda la emoción, no en la fecha de ahora (HU-003 R4)
      emocionElegida: boolean;
    }
  | { tipo: 'yaCumplido'; dia: DiaCumplido; diasCumplidos: number };

type Props = {
  habito: Habito;
  repositorio: RepositorioDiasCumplidos;
  contenido: ContenidoDelDia;
  hoy: () => string; // fecha local AAAA-MM-DD, evaluada en el momento de llamarla
  alVolver: () => void;
  // HU-004 R6: se llama en cuanto el día queda registrado, con su fecha, para cancelar el aviso de
  // ese día. No se espera ni puede romper la pantalla: un fallo aquí se ignora.
  alCumplirDia?: (fecha: string) => void | Promise<void>;
};

export function Sesion({
  habito,
  repositorio,
  contenido,
  hoy,
  alVolver,
  alCumplirDia,
}: Props) {
  const [estado, setEstado] = useState<Estado>({ tipo: 'cargando' });
  // Días cumplidos al abrir la sesión: de ahí sale el día del ciclo que lee el contenido (R9).
  const [diasAlAbrir, setDiasAlAbrir] = useState(0);
  // HU-007: la disciplina de esta sesión. Empieza en la habitual y solo vive mientras la sesión
  // está abierta: no se guarda, y salir sin "Terminé" no deja rastro (R8).
  const [disciplinaDeHoy, setDisciplinaDeHoy] = useState<Disciplina>(habito.disciplina);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const guardandoRef = useRef(false);
  const guardandoEmocionRef = useRef(false);
  const [guardandoEmocion, setGuardandoEmocion] = useState(false);
  const [errorEmocion, setErrorEmocion] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    repositorio
      .obtenerTodos()
      .catch((): DiaCumplido[] => []) // si no se puede leer, se empieza como un día nuevo
      .then((dias) => {
        if (!activo) {
          return;
        }
        setDiasAlAbrir(dias.length);
        const deHoy = dias.find((d) => d.fecha === hoy());
        setEstado(
          deHoy
            ? { tipo: 'yaCumplido', dia: deHoy, diasCumplidos: dias.length }
            : { tipo: 'eligiendo' },
        );
      });
    return () => {
      activo = false;
    };
    // Solo al abrir: `hoy` y `repositorio` no cambian durante la sesión.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function avisarDiaCumplido(fecha: string) {
    if (!alCumplirDia) {
      return;
    }
    try {
      Promise.resolve(alCumplirDia(fecha)).catch(() => undefined);
    } catch {
      // Un fallo al cancelar el aviso no debe afectar al día ya registrado.
    }
  }

  async function terminar(nivel: Nivel) {
    if (guardandoRef.current) {
      return; // un doble toque no vuelve a guardar
    }
    guardandoRef.current = true;
    setGuardando(true);
    setError(null);
    const resultado = await registrarDiaCumplido(
      { nivel, disciplina: disciplinaDeHoy },
      { repositorio, hoy: hoy() },
    );
    guardandoRef.current = false;
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    avisarDiaCumplido(resultado.dia.fecha);
    setEstado(
      resultado.nuevo
        ? {
            tipo: 'completado',
            diasCumplidos: resultado.diasCumplidos,
            fecha: resultado.dia.fecha,
            emocionElegida: false,
          }
        : {
            tipo: 'yaCumplido',
            dia: resultado.dia,
            diasCumplidos: resultado.diasCumplidos,
          },
    );
  }

  // HU-003: la emoción es opcional. Un fallo aquí nunca deshace el día cumplido (R5) y se puede
  // reintentar; al guardarla, las opciones desaparecen (R3).
  async function elegirEmocion(fecha: string, emocion: Emocion) {
    if (guardandoEmocionRef.current) {
      return; // un doble toque no vuelve a guardar
    }
    guardandoEmocionRef.current = true;
    setGuardandoEmocion(true);
    setErrorEmocion(null);
    const resultado = await registrarEmocion({ fecha, emocion }, { repositorio });
    guardandoEmocionRef.current = false;
    setGuardandoEmocion(false);
    if (!resultado.ok) {
      setErrorEmocion(resultado.mensaje);
      return;
    }
    setEstado((actual) =>
      actual.tipo === 'completado' ? { ...actual, emocionElegida: true } : actual,
    );
  }

  switch (estado.tipo) {
    case 'cargando':
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator />
        </View>
      );
    case 'eligiendo':
      return (
        <SelectorNivel
          disciplinaDeHoy={disciplinaDeHoy}
          habitual={habito.disciplina}
          alCambiarDisciplina={() => setDisciplinaDeHoy(otraDisciplina(disciplinaDeHoy))}
          alElegir={(nivel) => {
            setError(null);
            setEstado({ tipo: 'leyendo', nivel });
          }}
        />
      );
    case 'leyendo':
      return (
        <LecturaSesion
          cabecera={`${disciplinaDeHoy} · ${estado.nivel}`}
          etiqueta={`Día ${diaDelCiclo(diasAlAbrir)} · ${habito.ancla}`}
          alVolver={alVolver}
          texto={
            contenido(disciplinaDeHoy, estado.nivel, diaDelCiclo(diasAlAbrir)).texto
          }
          guardando={guardando}
          error={error}
          alTerminar={() => terminar(estado.nivel)}
          alCambiarNivel={() => {
            setError(null);
            setEstado({ tipo: 'eligiendo' });
          }}
        />
      );
    case 'completado':
      return (
        <DiaCompletado
          diasCumplidos={estado.diasCumplidos}
          emocionElegida={estado.emocionElegida}
          guardandoEmocion={guardandoEmocion}
          errorEmocion={errorEmocion}
          alElegirEmocion={(emocion) => elegirEmocion(estado.fecha, emocion)}
          alVolver={alVolver}
        />
      );
    case 'yaCumplido':
      return (
        <YaCumplido
          diasCumplidos={estado.diasCumplidos}
          // El texto que leyó hoy es el del día del ciclo anterior a contar hoy.
          texto={
            contenido(
              disciplinaDelDia(estado.dia, habito),
              estado.dia.nivel,
              diaDelCiclo(estado.diasCumplidos - 1),
            ).texto
          }
          alVolver={alVolver}
        />
      );
  }
}
