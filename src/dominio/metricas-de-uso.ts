// Métricas de constancia y recuperación sobre fotos de uso (RT-01, R4 a R7). Dominio puro.
// Reglas: specs/RT-01/spec.md. Son la definición ejecutable de las dos métricas del PRD: las usa
// el análisis de la beta (consultas o un script sobre las fotos recibidas); la app no las importa.

import type { FotoDeUso } from './uso-anonimo';

// Suma días a una fecha AAAA-MM-DD en UTC. Es la misma cuenta que `sumarDias` de fechas.ts, copiada
// aquí para que este archivo no importe nada en tiempo de ejecución y Node lo pueda ejecutar
// directamente desde scripts/calcular-metricas.mjs.
function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia + dias)).toISOString().slice(0, 10);
}

const SEMANAS = 9;
const DIAS_POR_SEMANA = 7;
const DIAS_MINIMOS_POR_SEMANA = 4;
const VENTANA_DE_RECUPERACION = 2;

export type Constancia = { evaluable: boolean; cumple: boolean };

export function evaluarConstancia(foto: FotoDeUso, hoy: string): Constancia {
  const ultimoDia = sumarDias(foto.onboarding, SEMANAS * DIAS_POR_SEMANA);
  if (hoy <= ultimoDia) {
    return { evaluable: false, cumple: false };
  }
  const cumplidos = new Set(foto.dias.map((d) => d.fecha));
  for (let k = 0; k < SEMANAS; k++) {
    let dias = 0;
    for (let i = 1; i <= DIAS_POR_SEMANA; i++) {
      if (cumplidos.has(sumarDias(foto.onboarding, k * DIAS_POR_SEMANA + i))) {
        dias += 1;
      }
    }
    if (dias < DIAS_MINIMOS_POR_SEMANA) {
      return { evaluable: true, cumple: false };
    }
  }
  return { evaluable: true, cumple: true };
}

export function proporcionDeConstancia(fotos: readonly FotoDeUso[], hoy: string) {
  const resultados = fotos.map((f) => evaluarConstancia(f, hoy)).filter((r) => r.evaluable);
  const cumplen = resultados.filter((r) => r.cumple).length;
  return {
    evaluables: resultados.length,
    cumplen,
    proporcion: resultados.length === 0 ? null : cumplen / resultados.length,
  };
}

export type Fallo = { inicio: string; recuperado: boolean };

// Un fallo empieza en un día sin cumplir que es el primero tras el onboarding o va después de un
// día cumplido (una racha de días sin cumplir es un solo fallo). Solo se devuelven los fallos cuya
// ventana de recuperación (los 2 días siguientes) ya cerró antes de `hoy`.
export function fallosDeLaFoto(foto: FotoDeUso, hoy: string): Fallo[] {
  const cumplidos = new Set(foto.dias.map((d) => d.fecha));
  const fallos: Fallo[] = [];
  for (let dia = sumarDias(foto.onboarding, 1); ; dia = sumarDias(dia, 1)) {
    if (sumarDias(dia, VENTANA_DE_RECUPERACION) >= hoy) {
      break;
    }
    const esElPrimero = dia === sumarDias(foto.onboarding, 1);
    if (!cumplidos.has(dia) && (esElPrimero || cumplidos.has(sumarDias(dia, -1)))) {
      fallos.push({
        inicio: dia,
        recuperado: cumplidos.has(sumarDias(dia, 1)) || cumplidos.has(sumarDias(dia, 2)),
      });
    }
  }
  return fallos;
}

export function proporcionDeRecuperacion(fotos: readonly FotoDeUso[], hoy: string) {
  const fallos = fotos.flatMap((f) => fallosDeLaFoto(f, hoy));
  const recuperados = fallos.filter((f) => f.recuperado).length;
  return {
    fallos: fallos.length,
    recuperados,
    proporcion: fallos.length === 0 ? null : recuperados / fallos.length,
  };
}
