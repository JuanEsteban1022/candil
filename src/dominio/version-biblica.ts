// La versión bíblica en la que se lee el Salmo del día. Dominio puro.
// Reglas: specs/version-biblica/spec.md (R1 a R4). Decisión: docs/adr/0004-version-biblica-del-salmo.md.

export type VersionBiblica = {
  id: string;
  nombre: string;
  descripcion: string;
};

// Un versículo con sus líneas (la poesía conserva sus cortes de línea).
export type Versiculo = { n: number; lineas: string[] };

// Una versión con su texto: la cita ("Salmo 23:1-3") → sus versículos, en orden.
export type VersionConTexto = {
  id: string;
  nombre: string;
  pasajes: Record<string, Versiculo[]>;
};

// R2: la Reina-Valera 1909 es la versión por defecto.
export const VERSION_POR_DEFECTO = 'rvr09';

// R1: el catálogo. Solo versiones de dominio público (R9). Cuáles están además incluidas en la app
// lo decide la infraestructura, que pasa esa lista como `disponibles`.
export const VERSIONES_BIBLICAS: readonly VersionBiblica[] = [
  {
    id: VERSION_POR_DEFECTO,
    nombre: 'Reina-Valera 1909',
    descripcion: 'La edición clásica, en el español de siempre.',
  },
];

// R6: dónde se guarda la elección. La implementa la infraestructura.
export interface RepositorioVersionBiblica {
  guardar(id: string): Promise<void>;
  obtener(): Promise<string | null>;
}

// R3: la guardada si existe y está incluida; en cualquier otro caso (sin guardar, desconocida, de
// otro tipo o ya no incluida) la por defecto, sin error.
export function versionElegida(
  guardada: unknown,
  disponibles: readonly Pick<VersionBiblica, 'id'>[] = VERSIONES_BIBLICAS,
): string {
  if (typeof guardada === 'string' && disponibles.some((version) => version.id === guardada)) {
    return guardada;
  }
  return VERSION_POR_DEFECTO;
}

// R4: elegir solo tiene sentido con dos o más versiones incluidas.
export function seOfreceElegirVersion(disponibles: readonly Pick<VersionBiblica, 'id'>[]): boolean {
  return disponibles.length >= 2;
}
