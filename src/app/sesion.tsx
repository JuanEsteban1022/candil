// Ruta de la sesión diaria (HU-002 parte b). Conecta la pantalla con el almacenamiento real
// y con el contenido de muestra en modo aleatorio. Sin lógica propia: las reglas viven en el dominio.

import { useCanGoBack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Sesion } from '../componentes/sesion/Sesion';
import type { Habito } from '../dominio/configurar-habito';
import type { ContenidoDelDia } from '../dominio/contenido';
import { semillaDeHabito } from '../dominio/orden-del-contenido';
import { cancelarRecordatorioDelDia } from '../dominio/recordatorios';
import { crearContenidoDelDia } from '../infraestructura/contenido';
import { BANCO_DE_MUESTRA } from '../infraestructura/contenido-de-muestra';
import { fechaLocal } from '../infraestructura/fecha';
import { programadorDeAvisos } from '../infraestructura/programador-compartido';
import { RepositorioDiasCumplidosAsyncStorage } from '../infraestructura/repositorio-dias-cumplidos-asyncstorage';
import { RepositorioHabitoAsyncStorage } from '../infraestructura/repositorio-habito-asyncstorage';
import { colores } from '../tema';

const repositorioHabito = new RepositorioHabitoAsyncStorage();
const repositorioDias = new RepositorioDiasCumplidosAsyncStorage();

// Contenido de muestra en orden propio de cada persona. Con el contenido real de 66 días
// se cambia a `modo: 'secuencial'`; la pantalla no se entera (spec R16).
function contenidoDe(habito: Habito): ContenidoDelDia {
  return crearContenidoDelDia(BANCO_DE_MUESTRA, {
    modo: 'aleatorio',
    semilla: semillaDeHabito(habito),
  });
}

export default function RutaSesion() {
  const router = useRouter();
  const puedeVolver = useCanGoBack();
  const [habito, setHabito] = useState<Habito | null>(null);
  const [contenido, setContenido] = useState<ContenidoDelDia | null>(null);

  useEffect(() => {
    let activo = true;
    repositorioHabito
      .obtener()
      .catch(() => null)
      .then((guardado) => {
        if (!activo) {
          return;
        }
        if (!guardado) {
          // Sin hábito configurado no hay sesión: se vuelve al inicio, que muestra el onboarding.
          router.replace('/');
          return;
        }
        setHabito(guardado);
        setContenido(() => contenidoDe(guardado));
      });
    return () => {
      activo = false;
    };
    // Solo al abrir la ruta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!habito || !contenido) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.background }}>
      <Sesion
        habito={habito}
        repositorio={repositorioDias}
        contenido={contenido}
        hoy={fechaLocal}
        alVolver={() => (puedeVolver ? router.back() : router.replace('/'))}
        // HU-004 R6: el aviso de ese día se cancela en cuanto el día queda registrado.
        alCumplirDia={(fecha) =>
          cancelarRecordatorioDelDia(fecha, { programador: programadorDeAvisos }).then(() => undefined)
        }
      />
    </SafeAreaView>
  );
}
