// Estado de RT-01 para Ajustes (R11 y R11b): consentimiento actual, ID visible y cambio de opinión.
// El cambio se refleja de inmediato en el interruptor y luego se vuelve a leer lo que quedó
// guardado, de modo que si algo falló se muestra la verdad.

import { useCallback, useEffect, useState } from 'react';

import type { AlmacenDeUso, Consentimiento } from '../../dominio/compartir-uso';

type Lector = Pick<AlmacenDeUso, 'obtenerConsentimiento' | 'obtenerId'>;

export function useUsoAnonimo(
  almacen: Lector,
  responder: (respuesta: Consentimiento) => Promise<unknown> | void,
) {
  const [cargando, setCargando] = useState(true);
  const [consentimiento, setConsentimiento] = useState<Consentimiento | null>(null);
  const [id, setId] = useState<string | null>(null);

  const leer = useCallback(async () => {
    const [guardado, idGuardado] = await Promise.all([
      almacen.obtenerConsentimiento().catch(() => null),
      almacen.obtenerId().catch(() => null),
    ]);
    return { guardado, idGuardado };
  }, [almacen]);

  useEffect(() => {
    let activo = true;
    leer().then(({ guardado, idGuardado }) => {
      if (activo) {
        setConsentimiento(guardado);
        setId(idGuardado);
        setCargando(false);
      }
    });
    return () => {
      activo = false;
    };
  }, [leer]);

  const cambiar = useCallback(
    async (respuesta: Consentimiento) => {
      setConsentimiento(respuesta);
      try {
        await responder(respuesta);
      } catch {
        // Un fallo al guardar o enviar no se muestra.
      }
      const { guardado, idGuardado } = await leer();
      setConsentimiento(guardado);
      setId(idGuardado);
    },
    [responder, leer],
  );

  return { cargando, consentimiento, id, cambiar };
}
