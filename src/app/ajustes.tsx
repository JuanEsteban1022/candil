// Ruta de Ajustes (HU-006): cambiar la hora del recordatorio. Conecta la pantalla con el
// almacenamiento real y el programador de avisos. Sin lógica propia: las reglas viven en el dominio.

import * as Clipboard from 'expo-clipboard';
import { useCanGoBack, useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Ajustes } from '../componentes/ajustes/Ajustes';
import { useHabitoVigente } from '../componentes/inicio/useHabitoVigente';
import { useUsoAnonimo } from '../componentes/uso/useUsoAnonimo';
import type { Consentimiento } from '../dominio/compartir-uso';
import { fechaLocal } from '../infraestructura/fecha';
import { programadorDeAvisos } from '../infraestructura/programador-compartido';
import { RepositorioDiasCumplidosAsyncStorage } from '../infraestructura/repositorio-dias-cumplidos-asyncstorage';
import { RepositorioHabitoAsyncStorage } from '../infraestructura/repositorio-habito-asyncstorage';
import {
  almacenDeUso,
  responderConsentimientoActual,
} from '../infraestructura/uso-anonimo-app';
import { colores } from '../tema';

const repositorioHabito = new RepositorioHabitoAsyncStorage();
const repositorioDias = new RepositorioDiasCumplidosAsyncStorage();

export default function RutaAjustes() {
  const router = useRouter();
  const puedeVolver = useCanGoBack();
  const { cargando, habito } = useHabitoVigente(repositorioHabito);

  // RT-01 R11: cambiar el consentimiento guarda la respuesta y, si se enciende, envía la foto.
  const alResponderUso = useCallback(
    async (respuesta: Consentimiento) => {
      if (!habito) {
        return;
      }
      const dias = await repositorioDias.obtenerTodos().catch(() => []);
      await responderConsentimientoActual(respuesta, habito, dias);
    },
    [habito],
  );
  const uso = useUsoAnonimo(almacenDeUso, alResponderUso);

  useEffect(() => {
    // Sin hábito configurado no hay nada que ajustar: se vuelve al inicio (onboarding).
    if (!cargando && !habito) {
      router.replace('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargando, habito]);

  if (cargando || !habito) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.background }}>
      <Ajustes
        habito={habito}
        repositorioHabito={repositorioHabito}
        repositorioDias={repositorioDias}
        programador={programadorDeAvisos}
        hoy={fechaLocal}
        alVolver={() => (puedeVolver ? router.back() : router.replace('/'))}
        usoAnonimo={
          uso.cargando
            ? undefined
            : {
                consentimiento: uso.consentimiento,
                id: uso.id,
                alCambiar: uso.cambiar,
                alCopiarId: (id) => Clipboard.setStringAsync(id),
              }
        }
      />
    </SafeAreaView>
  );
}
