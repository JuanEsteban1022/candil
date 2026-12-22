// Avisa cuando la app vuelve al primer plano (HU-004, paso E). El inicio lo usa para resincronizar
// los recordatorios si la persona concedió el permiso en los ajustes del teléfono y regresó a
// Candil: ese regreso no cambia de pantalla, así que el foco de la ruta no se entera.
// Se asume que el hook se monta con la app en primer plano, que es lo que ocurre con el inicio.

import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import type { AppStateStatus } from 'react-native';

export function useAlVolverAlPrimerPlano(alVolver: () => void): void {
  // Siempre se llama a la función más reciente, sin volver a suscribirse en cada renderizado.
  const alVolverActual = useRef(alVolver);
  useEffect(() => {
    alVolverActual.current = alVolver;
  });

  useEffect(() => {
    let anterior: AppStateStatus = 'active';
    const suscripcion = AppState.addEventListener('change', (estado) => {
      if (anterior !== 'active' && estado === 'active') {
        alVolverActual.current();
      }
      anterior = estado;
    });
    return () => suscripcion.remove();
  }, []);
}
