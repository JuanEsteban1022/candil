// Contenedor del inicio (HU-005 R3 a R5 y R10): carga los días cumplidos y calcula el resumen
// con la fecha de hoy cada vez que cambia `version` (la ruta la incrementa al recuperar el foco),
// para no quedarse viejo si la app sigue abierta pasada la medianoche.

import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import type { Habito } from '../../dominio/configurar-habito';
import type { RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
import { resumenDelInicio } from '../../dominio/situacion-del-ciclo';
import type { ResumenDelInicio } from '../../dominio/situacion-del-ciclo';
import { PantallaInicio } from './PantallaInicio';

type Props = {
  habito: Habito;
  repositorioDias: RepositorioDiasCumplidos;
  hoy: () => string; // fecha local AAAA-MM-DD, evaluada al cargar
  version: number;
  alEmpezarSesion: () => void;
};

// Si no se pueden leer los días no se sabe nada: no se inventa un mensaje de gracia.
const SIN_DATOS: ResumenDelInicio = { diasCumplidos: 0, mensajeDeGracia: null };

export function ContenedorInicio({
  habito,
  repositorioDias,
  hoy,
  version,
  alEmpezarSesion,
}: Props) {
  const [resumen, setResumen] = useState<ResumenDelInicio | null>(null);

  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const dias = await repositorioDias.obtenerTodos();
        const nuevo = resumenDelInicio({
          hoy: hoy(),
          fechaOnboarding: habito.fechaOnboarding,
          dias,
        });
        if (activo) {
          setResumen(nuevo);
        }
      } catch {
        // Conserva lo último que se mostró; si no había nada, muestra el inicio sin mensaje.
        if (activo) {
          setResumen((previo) => previo ?? SIN_DATOS);
        }
      }
    })();
    return () => {
      activo = false;
    };
    // `hoy` se lee al cargar; solo `version` provoca una recarga.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, repositorioDias, habito.fechaOnboarding]);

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
    />
  );
}
