// Lee el hábito guardado y lo vuelve a leer al recuperar el foco (HU-006 R9). El hábito se
// actualiza en el mismo renderizado en que sube la versión: así el inicio recalcula los avisos
// una sola vez y con la hora nueva, sin una pasada intermedia con la hora vieja.

import { useCallback, useEffect, useState } from 'react';

import type { Habito } from '../../dominio/configurar-habito';

export interface LectorDeHabito {
  obtener(): Promise<Habito | null>;
}

export function useHabitoVigente(lector: LectorDeHabito) {
  const [cargando, setCargando] = useState(true);
  const [estado, setEstado] = useState<{ habito: Habito | null; version: number }>({
    habito: null,
    version: 0,
  });

  useEffect(() => {
    let activo = true;
    lector
      .obtener()
      .catch(() => null) // si no se puede leer, se vuelve a mostrar el onboarding
      .then((guardado) => {
        if (activo) {
          setEstado((previo) => ({ ...previo, habito: guardado }));
          setCargando(false);
        }
      });
    return () => {
      activo = false;
    };
  }, [lector]);

  // Si no se puede leer (o ya no hay nada guardado) se conserva el hábito actual; la versión
  // sube siempre, para que el inicio vuelva a calcular con la fecha de hoy.
  const recargar = useCallback(async () => {
    const guardado = await lector.obtener().catch(() => null);
    setEstado((previo) => ({
      habito: guardado ?? previo.habito,
      version: previo.version + 1,
    }));
  }, [lector]);

  const setHabito = useCallback((habito: Habito | null) => {
    setEstado((previo) => ({ ...previo, habito }));
  }, []);

  return { cargando, habito: estado.habito, version: estado.version, recargar, setHabito };
}
