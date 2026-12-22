// Ruta de inicio. Si ya hay un hábito guardado muestra el inicio con el anillo y el mensaje de
// gracia; si no, el onboarding. Los componentes viven en src/componentes: en Expo Router cada
// archivo de src/app es una ruta.

import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContenedorInicio } from '../componentes/inicio/ContenedorInicio';
import { useAlVolverAlPrimerPlano } from '../componentes/inicio/useAlVolverAlPrimerPlano';
import { useHabitoVigente } from '../componentes/inicio/useHabitoVigente';
import { Onboarding } from '../componentes/onboarding/Onboarding';
import { fechaLocal } from '../infraestructura/fecha';
import { solicitarPermisoNotificaciones } from '../infraestructura/permiso-notificaciones';
import { programadorDeAvisos } from '../infraestructura/programador-compartido';
import { RepositorioDiasCumplidosAsyncStorage } from '../infraestructura/repositorio-dias-cumplidos-asyncstorage';
import { RepositorioHabitoAsyncStorage } from '../infraestructura/repositorio-habito-asyncstorage';
import { colores } from '../tema';

const repositorio = new RepositorioHabitoAsyncStorage();
const repositorioDias = new RepositorioDiasCumplidosAsyncStorage();

export default function Inicio() {
  const router = useRouter();
  // Cada vez que el inicio recupera el foco (p. ej. al volver de la sesión o de Ajustes, o con la
  // app abierta pasada la medianoche) se vuelve a leer el hábito y sube la versión: el contenedor
  // recalcula con la fecha de hoy y la hora vigente (HU-005 R10, HU-006 R9).
  const { cargando, habito, version, recargar, setHabito } = useHabitoVigente(repositorio);

  useFocusEffect(
    useCallback(() => {
      void recargar();
    }, [recargar]),
  );

  // Al volver a Candil desde los ajustes del teléfono (por ejemplo, tras conceder el permiso de
  // notificaciones) la pantalla no cambia, así que se resincroniza al volver al primer plano.
  useAlVolverAlPrimerPlano(() => {
    void recargar();
  });

  if (cargando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.background }}>
      {habito ? (
        <ContenedorInicio
          habito={habito}
          repositorioDias={repositorioDias}
          hoy={fechaLocal}
          version={version}
          alEmpezarSesion={() => router.push('/sesion')}
          alAbrirAjustes={() => router.push('/ajustes')}
          programador={programadorDeAvisos}
          solicitarPermiso={solicitarPermisoNotificaciones}
          abrirAjustes={() => {
            Linking.openSettings().catch(() => undefined);
          }}
        />
      ) : (
        <Onboarding
          repositorio={repositorio}
          hoy={fechaLocal()}
          solicitarPermiso={solicitarPermisoNotificaciones}
          alCompletar={setHabito}
        />
      )}
    </SafeAreaView>
  );
}
