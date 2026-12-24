// Elige el contenido de las sesiones (specs/contenido-real, R15 a R17): el real, en modo
// secuencial, solo cuando está completo, válido y revisado; si no, el de muestra, en modo
// aleatorio. Nunca mezcla los dos. La pantalla recibe siempre una función ContenidoDelDia.
//
// Los Salmos llevan un marcador donde va el versículo (R18): aquí se compone con la versión bíblica
// elegida (R21), así que la pantalla nunca ve un marcador. Si alguna versión incluida no trae una
// cita, el contenido real no se activa (R20).

import type { Habito } from '../dominio/configurar-habito';
import type { ContenidoDelDia } from '../dominio/contenido';
import { bancoDeContenidoReal } from '../dominio/contenido-real';
import { semillaDeHabito } from '../dominio/orden-del-contenido';
import { versionElegida } from '../dominio/version-biblica';
import type { VersionConTexto } from '../dominio/version-biblica';
import { crearContenidoDelDia } from './contenido';
import { BANCO_DE_MUESTRA } from './contenido-de-muestra';
import { ARCHIVOS_DE_CONTENIDO_REAL } from './contenido-real';
import { versionesConTexto } from './versiculos';

export type OpcionesDeContenidoActivo = {
  // Lo que haya guardado la persona (puede ser cualquier cosa o nada): ver `versionElegida`.
  versionBiblica?: unknown;
  // Las versiones incluidas en la app. Por defecto, las del repositorio.
  versiones?: readonly VersionConTexto[];
};

export function crearContenidoActivo(
  habito: Habito,
  archivosReales: unknown = ARCHIVOS_DE_CONTENIDO_REAL,
  opciones: OpcionesDeContenidoActivo = {},
): ContenidoDelDia {
  const versiones = opciones.versiones ?? versionesConTexto();
  const version = versionElegida(opciones.versionBiblica, versiones);
  const real = bancoDeContenidoReal(archivosReales, { versiones, version });
  if (real) {
    return crearContenidoDelDia(real, { modo: 'secuencial', semilla: 0 });
  }
  return crearContenidoDelDia(BANCO_DE_MUESTRA, {
    modo: 'aleatorio',
    semilla: semillaDeHabito(habito),
  });
}
