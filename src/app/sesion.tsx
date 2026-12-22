// Ruta de la sesión diaria (HU-002 parte b). Conecta la pantalla con el almacenamiento real
// y con el contenido de muestra en modo aleatorio. Sin lógica propia: las reglas viven en el dominio.

import { useCanGoBack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Sesion } from '../componentes/sesion/Sesion';
import type { Habito } from '../dominio/configurar-habito';
import type { ContenidoDelDia } from '../dominio/contenido';
import { cancelarRecordatorioDelDia } from '../dominio/recordatorios';
import { crearContenidoActivo } from '../infraestructura/contenido-activo';
import { fechaLocal } from '../infraestructura/fecha';
import { programadorDeAvisos } from '../infraestructura/programador-compartido';
import { RepositorioDiasCumplidosAsyncStorage } from '../infraestructura/repositorio-dias-cumplidos-asyncstorage';
import { RepositorioHabitoAsyncStorage } from '../infraestructura/repositorio-habito-asyncstorage';
import { enviarUsoActual } from '../infraestructura/uso-anonimo-app';
import { colores } from '../tema';

const repositorioHabito = new RepositorioHabitoAsyncStorage();
const repositorioDias = new RepositorioDiasCumplidosAsyncStorage();

// Contenido de las sesiones (specs/contenido-real): el real de 66 días, en modo secuencial, cuando
// está completo y revisado; mientras tanto, el de muestra en orden propio de cada persona. La
// pantalla no se entera (HU-002 R15).
function contenidoDe(habito: Habito): ContenidoDelDia {
  return crearContenidoActivo(habito);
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
        // RT-01 R9: después se actualiza la foto de uso con el día recién cumplido (si hay
        // consentimiento). Sesion no espera esto ni se rompe si falla.
        alCumplirDia={async (fecha) => {
          await cancelarRecordatorioDelDia(fecha, { programador: programadorDeAvisos });
          const dias = await repositorioDias.obtenerTodos().catch(() => null);
          if (dias) {
            await enviarUsoActual(habito, dias);
          }
        }}
      />
    </SafeAreaView>
  );
}
