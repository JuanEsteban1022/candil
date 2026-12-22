// Sesión diaria de HU-002 (b): elegir nivel → leer → "Terminé", con el estado "ya cumplido".
// Las reglas viven en el dominio; aquí solo se orquesta la pantalla.
// R11: la fecha se calcula al tocar "Terminé" (`hoy()` se llama en ese momento), no al abrir.
// R14: nada se registra hasta tocar "Terminé"; salir de la sesión no deja rastro.

import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { diaDelCiclo } from '../../dominio/ciclo';
import type { Habito } from '../../dominio/configurar-habito';
import type { ContenidoDelDia } from '../../dominio/contenido';
import { registrarDiaCumplido } from '../../dominio/dias-cumplidos';
import type {
  DiaCumplido,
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
  | { tipo: 'completado'; diasCumplidos: number }
  | { tipo: 'yaCumplido'; dia: DiaCumplido; diasCumplidos: number };

type Props = {
  habito: Habito;
  repositorio: RepositorioDiasCumplidos;
  contenido: ContenidoDelDia;
  hoy: () => string; // fecha local AAAA-MM-DD, evaluada en el momento de llamarla
  alVolver: () => void;
};

export function Sesion({ habito, repositorio, contenido, hoy, alVolver }: Props) {
  const [estado, setEstado] = useState<Estado>({ tipo: 'cargando' });
  // Días cumplidos al abrir la sesión: de ahí sale el día del ciclo que lee el contenido (R9).
  const [diasAlAbrir, setDiasAlAbrir] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const guardandoRef = useRef(false);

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

  async function terminar(nivel: Nivel) {
    if (guardandoRef.current) {
      return; // un doble toque no vuelve a guardar
    }
    guardandoRef.current = true;
    setGuardando(true);
    setError(null);
    const resultado = await registrarDiaCumplido(
      { nivel },
      { repositorio, hoy: hoy() },
    );
    guardandoRef.current = false;
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setEstado(
      resultado.nuevo
        ? { tipo: 'completado', diasCumplidos: resultado.diasCumplidos }
        : {
            tipo: 'yaCumplido',
            dia: resultado.dia,
            diasCumplidos: resultado.diasCumplidos,
          },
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
          alElegir={(nivel) => {
            setError(null);
            setEstado({ tipo: 'leyendo', nivel });
          }}
        />
      );
    case 'leyendo':
      return (
        <LecturaSesion
          texto={
            contenido(habito.disciplina, estado.nivel, diaDelCiclo(diasAlAbrir)).texto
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
        <DiaCompletado diasCumplidos={estado.diasCumplidos} alVolver={alVolver} />
      );
    case 'yaCumplido':
      return (
        <YaCumplido
          diasCumplidos={estado.diasCumplidos}
          // El texto que leyó hoy es el del día del ciclo anterior a contar hoy.
          texto={
            contenido(
              habito.disciplina,
              estado.dia.nivel,
              diaDelCiclo(estado.diasCumplidos - 1),
            ).texto
          }
          alVolver={alVolver}
        />
      );
  }
}
