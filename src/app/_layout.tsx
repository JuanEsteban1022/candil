import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { configurarManejadorDeAvisos } from '../infraestructura/configurar-notificaciones';
import { useFuentes } from '../tema';

// La pantalla de inicio de Expo se queda hasta que las fuentes estén cargadas, para que no se
// vea un parpadeo con la fuente del sistema.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

// Cómo se muestran los avisos con la app abierta (HU-004): una vez, al arrancar, antes de que
// pueda llegar alguno.
configurarManejadorDeAvisos();

export default function LayoutRaiz() {
  const [fuentesListas, errorDeFuentes] = useFuentes();
  // Si las fuentes fallan, la app sigue con la fuente del sistema en vez de quedarse en blanco.
  const listo = fuentesListas || errorDeFuentes !== null;

  useEffect(() => {
    if (listo) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [listo]);

  if (!listo) {
    return null;
  }

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
