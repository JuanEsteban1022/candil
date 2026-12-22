// Orden aleatorio del contenido de HU-002 (b). Dominio puro y determinista: sin Math.random.
// Reglas: specs/HU-002/spec.md (R16 y escenario 11).
//
// Cada persona tiene un orden propio y fijo del banco de textos, calculado a partir de una
// semilla. El orden se arma por rondas de `total` textos: dentro de una ronda ningún texto se
// repite, y el último de una ronda tampoco coincide con el primero de la siguiente. No se
// guarda nada: el orden es una función pura de (semilla, ronda), así que volver a entrar el
// mismo día da el mismo texto y no se puede adivinar el del día siguiente.

import type { Habito } from './configurar-habito';

// Hash FNV-1a de 32 bits: convierte un texto en una semilla entera sin signo.
export function semillaDe(texto: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

// La semilla de una persona sale de su hábito (HU-002 R16): no hace falta guardar nada más.
// Solo usa la fecha de onboarding y la disciplina: editar la hora o el ancla no reordena los
// textos ni repite uno ya leído (HU-006 R11).
export function semillaDeHabito(habito: Habito): number {
  return semillaDe([habito.fechaOnboarding, habito.disciplina].join('|'));
}

// Generador pseudoaleatorio determinista (mulberry32): devuelve números en [0, 1).
function generador(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Mezcla de Fisher-Yates de 0..total-1 para una ronda, sin ajustar el límite con la anterior.
function permutacionCruda(total: number, semilla: number, ronda: number): number[] {
  const orden = Array.from({ length: total }, (_, i) => i);
  const azar = generador((semilla ^ Math.imul(ronda + 1, 0x9e3779b1)) >>> 0);
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  return orden;
}

// Orden de los `total` textos en la ronda `ronda` (empieza en 0).
export function ordenDeRonda(total: number, semilla: number, ronda: number): number[] {
  if (!Number.isInteger(total) || total < 3) {
    // Con menos de 3 textos no se puede evitar repetir el de ayer.
    throw new RangeError('El banco necesita al menos 3 textos');
  }
  if (!Number.isInteger(ronda) || ronda < 0) {
    throw new RangeError('La ronda debe ser un entero mayor o igual que 0');
  }
  const orden = permutacionCruda(total, semilla, ronda);
  if (ronda > 0) {
    // El último de la ronda anterior no se toca al ajustar (solo se intercambian las posiciones
    // 0 y 1 y total >= 3), así que no hay recursión entre rondas.
    const ultimoAnterior = permutacionCruda(total, semilla, ronda - 1)[total - 1];
    if (orden[0] === ultimoAnterior) {
      [orden[0], orden[1]] = [orden[1], orden[0]];
    }
  }
  return orden;
}

// Índice (0 a total-1) del texto que corresponde a la posición del ciclo (1, 2, 3…).
export function indiceDelTexto(posicion: number, total: number, semilla: number): number {
  if (!Number.isInteger(posicion) || posicion < 1) {
    throw new RangeError('La posición debe ser un entero mayor o igual que 1');
  }
  const ronda = Math.floor((posicion - 1) / total);
  return ordenDeRonda(total, semilla, ronda)[(posicion - 1) % total];
}
