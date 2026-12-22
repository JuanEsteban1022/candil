// Validación estricta de la foto de uso que recibe el servicio de RT-01 (specs/RT-01/spec.md,
// sección 4b). Código autocontenido: no importa nada, para poder usarse tal cual en la función
// de Supabase (Deno) y probarse con Jest. Nunca lanza y, al rechazar, devuelve solo un código:
// jamás repite datos de la persona.

export const TAMANO_MAXIMO_BYTES = 32 * 1024;

export type CodigoDeRechazo =
  | 'FORMA_INVALIDA'
  | 'CAMPO_NO_PERMITIDO'
  | 'ID_INVALIDO'
  | 'FECHA_INVALIDA'
  | 'FECHA_FUERA_DE_RANGO'
  | 'DIA_ANTERIOR_AL_ONBOARDING'
  | 'DIAS_INVALIDOS'
  | 'DIA_REPETIDO'
  | 'NIVEL_INVALIDO'
  | 'VERSION_INVALIDA';

export type FotoValidada = {
  id: string;
  onboarding: string;
  dias: { fecha: string; nivel: string }[];
  version: string;
};

export type ResultadoDeValidacion =
  { ok: true; foto: FotoValidada } | { ok: false; codigo: CodigoDeRechazo };

const CAMPOS_DE_LA_FOTO = ['id', 'onboarding', 'dias', 'version'];
const CAMPOS_DE_UN_DIA = ['fecha', 'nivel'];
const NIVELES = ['15 segundos', '1 minuto', '5 minutos'];
const MAXIMO_DE_DIAS = 1000;
const PRIMERA_FECHA = '2026-01-01';
const MS_POR_DIA = 24 * 60 * 60 * 1000;

const FORMATO_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_VERSION = /^[0-9A-Za-z.+_-]{1,32}$/;

const esRegistro = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor);

// Una fecha AAAA-MM-DD que existe de verdad (rechaza 2027-02-30). Un día que no existe desborda al
// mes o al año siguiente, así que basta comparar el año y el mes.
function esFechaReal(fecha: string): boolean {
  if (!FORMATO_FECHA.test(fecha)) {
    return false;
  }
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  return d.getUTCFullYear() === anio && d.getUTCMonth() === mes - 1;
}

function mananaEnUtc(hoy: string): string {
  const [anio, mes, dia] = hoy.split('-').map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia) + MS_POR_DIA).toISOString().slice(0, 10);
}

const rechazo = (codigo: CodigoDeRechazo): ResultadoDeValidacion => ({ ok: false, codigo });

// `hoy` es la fecha de hoy en UTC (AAAA-MM-DD). Se acepta hasta mañana por la zona horaria.
export function validarFotoDeUso(entrada: unknown, hoy: string): ResultadoDeValidacion {
  try {
    return validar(entrada, hoy);
  } catch {
    return rechazo('FORMA_INVALIDA');
  }
}

function validar(entrada: unknown, hoy: string): ResultadoDeValidacion {
  if (!esRegistro(entrada)) {
    return rechazo('FORMA_INVALIDA');
  }
  const claves = Object.keys(entrada);
  if (!CAMPOS_DE_LA_FOTO.every((campo) => claves.includes(campo))) {
    return rechazo('FORMA_INVALIDA');
  }
  if (claves.some((clave) => !CAMPOS_DE_LA_FOTO.includes(clave))) {
    return rechazo('CAMPO_NO_PERMITIDO');
  }

  const { id, onboarding, dias, version } = entrada;
  if (typeof id !== 'string' || typeof onboarding !== 'string' || typeof version !== 'string') {
    return rechazo('FORMA_INVALIDA');
  }
  if (!FORMATO_ID.test(id)) {
    return rechazo('ID_INVALIDO');
  }
  if (!FORMATO_VERSION.test(version)) {
    return rechazo('VERSION_INVALIDA');
  }
  if (!esFechaReal(onboarding)) {
    return rechazo('FECHA_INVALIDA');
  }
  const ultimaFecha = mananaEnUtc(hoy);
  if (onboarding < PRIMERA_FECHA || onboarding > ultimaFecha) {
    return rechazo('FECHA_FUERA_DE_RANGO');
  }
  if (!Array.isArray(dias) || dias.length > MAXIMO_DE_DIAS) {
    return rechazo('DIAS_INVALIDOS');
  }

  const vistas = new Set<string>();
  const limpios: { fecha: string; nivel: string }[] = [];
  for (const dia of dias as unknown[]) {
    if (!esRegistro(dia)) {
      return rechazo('DIAS_INVALIDOS');
    }
    const clavesDelDia = Object.keys(dia);
    if (!CAMPOS_DE_UN_DIA.every((campo) => clavesDelDia.includes(campo))) {
      return rechazo('DIAS_INVALIDOS');
    }
    if (clavesDelDia.some((clave) => !CAMPOS_DE_UN_DIA.includes(clave))) {
      return rechazo('CAMPO_NO_PERMITIDO');
    }
    const { fecha, nivel } = dia;
    if (typeof fecha !== 'string') {
      return rechazo('DIAS_INVALIDOS');
    }
    if (!esFechaReal(fecha)) {
      return rechazo('FECHA_INVALIDA');
    }
    if (fecha < PRIMERA_FECHA || fecha > ultimaFecha) {
      return rechazo('FECHA_FUERA_DE_RANGO');
    }
    if (fecha < onboarding) {
      return rechazo('DIA_ANTERIOR_AL_ONBOARDING');
    }
    if (typeof nivel !== 'string' || !NIVELES.includes(nivel)) {
      return rechazo('NIVEL_INVALIDO');
    }
    if (vistas.has(fecha)) {
      return rechazo('DIA_REPETIDO');
    }
    vistas.add(fecha);
    limpios.push({ fecha, nivel });
  }

  limpios.sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  return { ok: true, foto: { id, onboarding, dias: limpios, version } };
}
