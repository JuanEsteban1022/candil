// Calcula las métricas de RT-01 (constancia de 9 semanas y recuperación en 2 días) sobre las
// fotos de uso exportadas del servicio. Usa las mismas funciones del dominio que las pruebas.
//
// Uso: node scripts/calcular-metricas.mjs <fotos.json> [--hoy AAAA-MM-DD]
// Requiere Node 22.18 o superior (ejecuta TypeScript sin compilar).

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const argumentos = process.argv.slice(2);
const indiceHoy = argumentos.indexOf('--hoy');
const hoy =
  indiceHoy >= 0 ? argumentos[indiceHoy + 1] : new Date().toISOString().slice(0, 10);
const valorDeHoy = indiceHoy >= 0 ? indiceHoy + 1 : -1;
const archivo = argumentos.find((a, i) => !a.startsWith('--') && i !== valorDeHoy);

function terminar(mensaje) {
  console.error(mensaje);
  process.exit(2);
}

if (!archivo) {
  terminar('Uso: node scripts/calcular-metricas.mjs <fotos.json> [--hoy AAAA-MM-DD]');
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(hoy ?? '')) {
  terminar('La fecha de evaluación debe tener el formato AAAA-MM-DD.');
}

let entradas;
try {
  entradas = JSON.parse(readFileSync(resolve(archivo), 'utf8'));
  if (!Array.isArray(entradas)) {
    throw new Error('el archivo debe contener una lista de fotos');
  }
} catch (error) {
  terminar(`No se pudo leer ${archivo}: ${error instanceof Error ? error.message : error}`);
}

let metricas;
try {
  metricas = await import(new URL('../src/dominio/metricas-de-uso.ts', import.meta.url).href);
} catch (error) {
  terminar(`No se pudo cargar el cálculo. ¿Tienes Node 22.18 o superior? (node -v)\n${error}`);
}

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const esFoto = (f) =>
  typeof f === 'object' &&
  f !== null &&
  typeof f.id === 'string' &&
  FORMATO_FECHA.test(f.onboarding ?? '') &&
  Array.isArray(f.dias) &&
  f.dias.every((d) => d && FORMATO_FECHA.test(d.fecha ?? ''));

const fotos = entradas.filter(esFoto);
const porcentaje = (p) => (p === null ? 'sin datos' : `${(p * 100).toFixed(1)} %`);
const constancia = metricas.proporcionDeConstancia(fotos, hoy);
const recuperacion = metricas.proporcionDeRecuperacion(fotos, hoy);

console.log(`Métricas de RT-01 (fecha de evaluación: ${hoy})`);
console.log(`Fotos recibidas: ${entradas.length} (válidas: ${fotos.length})`);
console.log('');
console.log(
  `Constancia de 9 semanas: ${constancia.cumplen} de ${constancia.evaluables} personas evaluables cumplen (${porcentaje(constancia.proporcion)}). Meta del PRD: 45 %.`,
);
console.log(
  `Recuperación en 2 días: ${recuperacion.recuperados} de ${recuperacion.fallos} fallos recuperados (${porcentaje(recuperacion.proporcion)}). Meta del PRD: 70 %.`,
);
console.log('');
console.log(
  'Ojo: estas métricas cubren solo a quienes aceptaron compartir su uso, que suelen ser más constantes que el resto.',
);
