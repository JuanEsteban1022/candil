// Elige el contenido de las sesiones (specs/contenido-real, R15 a R17): el real, en modo
// secuencial, solo cuando está completo, válido y revisado; si no, el de muestra, en modo
// aleatorio. Nunca mezcla los dos. La pantalla recibe siempre una función ContenidoDelDia.

import type { Habito } from '../dominio/configurar-habito';
import type { ContenidoDelDia } from '../dominio/contenido';
import { bancoDeContenidoReal } from '../dominio/contenido-real';
import { semillaDeHabito } from '../dominio/orden-del-contenido';
import { crearContenidoDelDia } from './contenido';
import { BANCO_DE_MUESTRA } from './contenido-de-muestra';
import { ARCHIVOS_DE_CONTENIDO_REAL } from './contenido-real';

export function crearContenidoActivo(
  habito: Habito,
  archivosReales: unknown = ARCHIVOS_DE_CONTENIDO_REAL,
): ContenidoDelDia {
  const real = bancoDeContenidoReal(archivosReales);
  if (real) {
    return crearContenidoDelDia(real, { modo: 'secuencial', semilla: 0 });
  }
  return crearContenidoDelDia(BANCO_DE_MUESTRA, {
    modo: 'aleatorio',
    semilla: semillaDeHabito(habito),
  });
}
