// Consentimiento de RT-01 al arrancar (R8 y R8c). Lee la respuesta guardada para decidir si hay
// que preguntar. Al responder, la app sigue de inmediato: guardar y enviar ocurren después y
// sus fallos no se muestran (si no se guardó, se vuelve a preguntar la próxima vez).

import { useCallback, useEffect, useRef, useState } from 'react';

import type { AlmacenDeUso, Consentimiento } from '../../dominio/compartir-uso';

export function useConsentimientoDeUso(
  almacen: Pick<AlmacenDeUso, 'obtenerConsentimiento'>,
  alResponder: (respuesta: Consentimiento) => Promise<unknown> | void,
) {
  const [cargando, setCargando] = useState(true);
  const [consentimiento, setConsentimiento] = useState<Consentimiento | null>(null);
  const respondiendo = useRef(false);

  useEffect(() => {
    let activo = true;
    almacen
      .obtenerConsentimiento()
      // Si no se puede leer no se pregunta ni se envía nada en esta apertura (R8c).
      .catch((): Consentimiento => 'rechazado')
      .then((guardado) => {
        if (activo) {
          setConsentimiento(guardado);
          setCargando(false);
        }
      });
    return () => {
      activo = false;
    };
  }, [almacen]);

  const responder = useCallback(
    async (respuesta: Consentimiento) => {
      if (respondiendo.current) {
        return; // un doble toque no responde dos veces
      }
      respondiendo.current = true;
      setConsentimiento(respuesta);
      try {
        await alResponder(respuesta);
      } catch {
        // Un fallo al guardar o enviar no se muestra.
      }
    },
    [alResponder],
  );

  return { cargando, consentimiento, responder };
}
