// Ruta de inicio. Si ya hay un hábito guardado muestra el inicio con el anillo y el mensaje de
// gracia; si no, el onboarding. Los componentes viven en src/componentes: en Expo Router cada
// archivo de src/app es una ruta.

import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContenedorInicio } from '../componentes/inicio/ContenedorInicio';
import { useAlVolverAlPrimerPlano } from '../componentes/inicio/useAlVolverAlPrimerPlano';
import { Onboarding } from '../componentes/onboarding/Onboarding';
import type { Habito } from '../dominio/configurar-habito';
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
  const [cargando, setCargando] = useState(true);
  const [habito, setHabito] = useState<Habito | null>(null);
  // Cada vez que el inicio recupera el foco (p. ej. al volver de la sesión, o con la app abierta
  // pasada la medianoche) sube la versión y el contenedor recalcula con la fecha de hoy (R10).
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;
    repositorio
      .obtener()
      .catch(() => null) // si no se puede leer, se vuelve a mostrar el onboarding
      .then((guardado) => {
        if (activo) {
          setHabito(guardado);
          setCargando(false);
        }
      });
    return () => {
      activo = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      setVersion((v) => v + 1);
    }, []),
  );

  // Al volver a Candil desde los ajustes del teléfono (por ejemplo, tras conceder el permiso de
  // notificaciones) la pantalla no cambia, así que se resincroniza al volver al primer plano.
  useAlVolverAlPrimerPlano(() => setVersion((v) => v + 1));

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
