// Los versículos de cada versión bíblica incluida en la app (specs/version-biblica, parte b).
// Cada versión es un archivo en `versiculos/<id>.json`, descargado antes con API.Bible y preparado
// con `scripts/preparar-versiculos.mjs` (ADR-0004): la app no consulta ninguna API al leer.

import { VERSIONES_BIBLICAS } from '../dominio/version-biblica';
import type { VersionBiblica, VersionConTexto, Versiculo } from '../dominio/version-biblica';
import rvr09 from './versiculos/rvr09.json';

export type { Versiculo };

export type ArchivoDeVersion = {
  version: string;
  // La cita ("Salmo 23:1-3") → sus versículos, en orden.
  pasajes: Record<string, Versiculo[]>;
};

// Para sumar una versión: preparar su archivo y añadirlo aquí (y en el catálogo del dominio).
export const VERSIONES_INCLUIDAS: readonly ArchivoDeVersion[] = [rvr09 as ArchivoDeVersion];

// Las versiones del catálogo que además están incluidas, en el orden del catálogo (R3 y R4).
export function versionesDisponibles(): VersionBiblica[] {
  return VERSIONES_BIBLICAS.filter((version) =>
    VERSIONES_INCLUIDAS.some((incluida) => incluida.version === version.id),
  );
}

// Las versiones incluidas con su nombre y su texto: lo que necesita el contenido real para validar
// que cada cita existe en todas y para componer el texto del Salmo (specs/contenido-real, R20 y R21).
export function versionesConTexto(): VersionConTexto[] {
  return VERSIONES_INCLUIDAS.flatMap((incluida) => {
    const conocida = VERSIONES_BIBLICAS.find((v) => v.id === incluida.version);
    return conocida ? [{ id: conocida.id, nombre: conocida.nombre, pasajes: incluida.pasajes }] : [];
  });
}

// Los versículos de una cita en una versión; undefined si la versión o la cita no existen.
export function pasajeDe(version: string, referencia: string): Versiculo[] | undefined {
  const pasajes = VERSIONES_INCLUIDAS.find((v) => v.version === version)?.pasajes;
  return pasajes && Object.prototype.hasOwnProperty.call(pasajes, referencia)
    ? pasajes[referencia]
    : undefined;
}
