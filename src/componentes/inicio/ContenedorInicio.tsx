// Contenedor del inicio (HU-005 R3 a R5 y R10, y HU-004 R5 y R8 a R11): carga los días cumplidos,
// calcula el resumen y sincroniza los recordatorios con la fecha de hoy cada vez que cambia
// `version` (la ruta la incrementa al recuperar el foco), para no quedarse viejo si la app sigue
// abierta pasada la medianoche. El inicio se muestra sin esperar a los recordatorios.

import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { DiaCumplido, RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
import { sincronizarRecordatorios } from '../../dominio/recordatorios';
import type { ProgramadorDeAvisos } from '../../dominio/recordatorios';
import { resumenDelInicio } from '../../dominio/situacion-del-ciclo';
import type { ResumenDelInicio } from '../../dominio/situacion-del-ciclo';
import { horaDeFecha } from '../../infraestructura/fecha';
import { AvisoRecordatorios, estadoDelAviso } from './AvisoRecordatorios';
import type { EstadoDelAviso } from './AvisoRecordatorios';
import { PantallaInicio } from './PantallaInicio';

type Props = {
  habito: Habito;
  repositorioDias: RepositorioDiasCumplidos;
  hoy: () => string; // fecha local AAAA-MM-DD, evaluada al cargar
  horaActual?: () => string; // hora local HH:MM, evaluada al cargar (por defecto, la del reloj)
  version: number;
  alEmpezarSesion: () => void;
  alAbrirAjustes?: () => void;
  // RT-01 R9: se llama con los días cargados para actualizar la foto de uso. No se espera y un
  // fallo aquí se ignora.
  alActualizarUso?: (dias: readonly DiaCumplido[]) => void | Promise<unknown>;
  programador: ProgramadorDeAvisos;
  solicitarPermiso: () => Promise<boolean>;
  abrirAjustes: () => void;
};

// Si no se pueden leer los días no se sabe nada: no se inventa un mensaje de gracia.
const SIN_DATOS: ResumenDelInicio = { diasCumplidos: 0, mensajeDeGracia: null };

const horaDelReloj = () => horaDeFecha(new Date());

export function ContenedorInicio({
  habito,
  repositorioDias,
  hoy,
  horaActual = horaDelReloj,
  version,
  alEmpezarSesion,
  alAbrirAjustes,
  alActualizarUso,
  programador,
  solicitarPermiso,
  abrirAjustes,
}: Props) {
  const [resumen, setResumen] = useState<ResumenDelInicio | null>(null);
  const [aviso, setAviso] = useState<EstadoDelAviso>('ninguno');
  const diasCargados = useRef<readonly DiaCumplido[] | null>(null);
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  function avisarUso(dias: readonly DiaCumplido[]) {
    if (!alActualizarUso) {
      return;
    }
    try {
      Promise.resolve(alActualizarUso(dias)).catch(() => undefined);
    } catch {
      // Un fallo al actualizar el uso no afecta al inicio.
    }
  }

  // Cancela y reprograma los avisos y decide qué tarjeta mostrar según el permiso. Nunca lanza;
  // si falla, no se muestra ningún error ni tarjeta nueva (R11) y se reintenta al volver.
  async function sincronizar(dias: readonly DiaCumplido[], sigueVigente: () => boolean) {
    const resultado = await sincronizarRecordatorios(
      { habito, dias, ahora: { fecha: hoy(), hora: horaActual() } },
      { programador },
    );
    if (sigueVigente() && resultado.ok) {
      setAviso(estadoDelAviso(resultado.permiso));
    }
  }

  useEffect(() => {
    let activo = true;
    (async () => {
      let dias: DiaCumplido[];
      try {
        dias = await repositorioDias.obtenerTodos();
      } catch {
        // Conserva lo último que se mostró; si no había nada, muestra el inicio sin mensaje.
        // Sin los días no se programan avisos: podría avisarse de un día ya cumplido.
        if (activo) {
          setResumen((previo) => previo ?? SIN_DATOS);
        }
        return;
      }
      if (!activo) {
        return;
      }
      diasCargados.current = dias;
      setResumen(
        resumenDelInicio({ hoy: hoy(), fechaOnboarding: habito.fechaOnboarding, dias }),
      );
      avisarUso(dias);
      await sincronizar(dias, () => activo);
    })();
    return () => {
      activo = false;
    };
    // `hoy`, `horaActual` y `sincronizar` se leen al cargar; solo `version` provoca una recarga.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, repositorioDias, habito.fechaOnboarding]);

  // R10: lanza el permiso del sistema y vuelve a sincronizar con el permiso que haya quedado.
  async function activarRecordatorio() {
    try {
      await solicitarPermiso();
    } catch {
      // Si el sistema falla, se vuelve a consultar el permiso igualmente.
    }
    if (diasCargados.current !== null) {
      await sincronizar(diasCargados.current, () => montado.current);
    }
  }

  if (resumen === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <PantallaInicio
      habito={habito}
      diasCumplidos={resumen.diasCumplidos}
      mensajeDeGracia={resumen.mensajeDeGracia}
      alEmpezarSesion={alEmpezarSesion}
      alAbrirAjustes={alAbrirAjustes}
      avisoRecordatorios={
        <AvisoRecordatorios
          estado={aviso}
          hora={habito.hora}
          alActivar={activarRecordatorio}
          alAbrirAjustes={abrirAjustes}
        />
      }
    />
  );
}
