// Ruta de inicio. Si ya hay un hábito guardado muestra la pantalla inicial; si no, el onboarding.
// Los componentes viven en src/componentes: en Expo Router cada archivo de src/app es una ruta.

import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PantallaInicio } from '../componentes/inicio/PantallaInicio';
import { Onboarding } from '../componentes/onboarding/Onboarding';
import type { Habito } from '../dominio/configurar-habito';
import { fechaLocal } from '../infraestructura/fecha';
import { solicitarPermisoNotificaciones } from '../infraestructura/permiso-notificaciones';
import { RepositorioHabitoAsyncStorage } from '../infraestructura/repositorio-habito-asyncstorage';

const repositorio = new RepositorioHabitoAsyncStorage();

export default function Inicio() {
  const [cargando, setCargando] = useState(true);
  const [habito, setHabito] = useState<Habito | null>(null);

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

  if (cargando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
      {habito ? (
        <PantallaInicio habito={habito} />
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
