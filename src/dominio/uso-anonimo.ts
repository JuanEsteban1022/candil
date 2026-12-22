// Foto de uso anónima de RT-01 (parte a). Dominio puro.
// Reglas: specs/RT-01/spec.md (R1 a R3). Decisión: docs/adr/0003-registro-anonimo-de-uso.md.
//
// Es lo único que Candil enviaría (y solo con consentimiento): el ID anónimo, la fecha de
// onboarding y los días cumplidos con su nivel. Nada sobre la disciplina, el ancla, la hora ni
// la emoción, que revelan creencias o rutinas personales.

import type { Habito } from './configurar-habito';
import type { DiaCumplido, Nivel } from './dias-cumplidos';

export type FotoDeUso = {
  id: string;
  onboarding: string; // AAAA-MM-DD
  dias: { fecha: string; nivel: Nivel }[];
  version: string;
};

// R1 y R2: se copian solo los campos permitidos, uno por uno, para que un campo nuevo del hábito
// o de los días nunca viaje por accidente.
export function construirFotoDeUso(entrada: {
  id: string;
  habito: Habito;
  dias: readonly DiaCumplido[];
  version: string;
}): FotoDeUso {
  const dias = entrada.dias
    .map((d) => ({ fecha: d.fecha, nivel: d.nivel }))
    .sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
  return {
    id: entrada.id,
    onboarding: entrada.habito.fechaOnboarding,
    dias,
    version: entrada.version,
  };
}

const FORMATO_UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function esIdAnonimo(id: unknown): boolean {
  return typeof id === 'string' && FORMATO_UUID_V4.test(id);
}

// R3: UUID v4 a partir de 16 bytes aleatorios (la infraestructura los pone). Fija los bits de
// versión (4) y de variante (10xx) del estándar.
export function uuidV4DesdeBytes(bytes: Uint8Array): string {
  if (bytes.length !== 16) {
    throw new RangeError(`Un UUID necesita 16 bytes y llegaron ${bytes.length}`);
  }
  const b = Array.from(bytes);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = b.map((x) => x.toString(16).padStart(2, '0'));
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10, 16).join(''),
  ].join('-');
}
