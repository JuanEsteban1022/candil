// Tarjeta de recordatorio del inicio (HU-004, R8 a R10): ofrece activar el recordatorio si aún no
// se pidió el permiso, o lleva a los ajustes si se denegó. No se puede descartar: tiene un solo
// botón de acción y no añade estado que guardar.

import { StyleSheet } from 'react-native';

import type { EstadoDelPermiso } from '../../dominio/recordatorios';
import { espaciado } from '../../tema';
import { Boton } from '../ui/Boton';
import { Tarjeta } from '../ui/Tarjeta';
import { Texto } from '../ui/Texto';

export type EstadoDelAviso = 'ninguno' | 'oferta' | 'ajustes';

// Concedido: nada. Sin preguntar (o tras "Ahora no"): se ofrece activarlo. Denegado: ajustes.
export function estadoDelAviso(permiso: EstadoDelPermiso): EstadoDelAviso {
  switch (permiso) {
    case 'concedido':
      return 'ninguno';
    case 'sin-preguntar':
      return 'oferta';
    case 'denegado':
      return 'ajustes';
  }
}

type Props = {
  estado: EstadoDelAviso;
  hora: string; // HH:MM del ancla
  alActivar: () => void;
  alAbrirAjustes: () => void;
};

export function AvisoRecordatorios({ estado, hora, alActivar, alAbrirAjustes }: Props) {
  if (estado === 'ninguno') {
    return null;
  }

  return (
    <Tarjeta style={estilos.tarjeta}>
      {estado === 'oferta' ? (
        <>
          <Texto variante="tituloMedio">¿Quieres un recordatorio?</Texto>
          <Texto color="onSurfaceVariant">{`Te avisaremos a las ${hora}, sin insistir.`}</Texto>
          <Boton texto="Activar recordatorio" alPresionar={alActivar} />
        </>
      ) : (
        <>
          <Texto>Activa las notificaciones para recibir tu recordatorio</Texto>
          <Boton texto="Abrir ajustes" variante="secundario" alPresionar={alAbrirAjustes} />
        </>
      )}
    </Tarjeta>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { alignSelf: 'stretch', gap: espaciado.md },
});
