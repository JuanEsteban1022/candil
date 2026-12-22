// Pasa los días de un documento de propuesta (docs/contenido/propuesta-dias-*.md) al JSON del
// contenido real, en estado "borrador". Es el procedimiento para cargar un bloque aprobado sin
// copiar a mano: lee los textos tal cual de las citas del documento.
//
// Protegido: si CUALQUIER día del documento ya tiene contenido en el JSON (tema, algún texto o un
// estado distinto de "borrador"), o falta alguno de los tres niveles, no se carga nada y termina
// con error. Así no pisa lo que se haya editado a mano.
//
// Uso: node scripts/cargar-contenido-desde-propuesta.mjs <propuesta.md> <contenido.json>
//   Por ejemplo: node scripts/cargar-contenido-desde-propuesta.mjs \
//     docs/contenido/propuesta-dias-6-a-10.md src/infraestructura/contenido-real/oracion-guiada.json
//
// El documento debe usar el formato de las propuestas:
//   ### Día N · "tema"
//   **15 segundos** (N palabras)
//   > texto…        (y lo mismo con **1 minuto** y **5 minutos**)

import { readFileSync, writeFileSync } from 'node:fs';

const NIVELES = ['15 segundos', '1 minuto', '5 minutos'];

function terminar(codigo, ...lineas) {
  console.error(lineas.join('\n'));
  process.exit(codigo);
}

const [rutaPropuesta, rutaJson] = process.argv.slice(2);
if (!rutaPropuesta || !rutaJson) {
  terminar(
    2,
    'Uso: node scripts/cargar-contenido-desde-propuesta.mjs <propuesta.md> <contenido.json>',
  );
}

function leerArchivo(ruta) {
  try {
    return readFileSync(ruta, 'utf8').replace(/\r\n/g, '\n');
  } catch (error) {
    return terminar(2, `No se pudo leer ${ruta}: ${error instanceof Error ? error.message : error}`);
  }
}

const documento = leerArchivo(rutaPropuesta);
let contenido;
try {
  contenido = JSON.parse(leerArchivo(rutaJson));
} catch (error) {
  terminar(2, `No se pudo leer ${rutaJson} como JSON: ${error instanceof Error ? error.message : error}`);
}
if (!contenido || !Array.isArray(contenido.dias)) {
  terminar(2, `${rutaJson} no tiene una lista "dias".`);
}

// ── Leer los días del documento ──
const lineas = documento.split('\n');
const propuestos = []; // { dia, tema, textos }
let actual = null;
let nivel = null;
for (const linea of lineas) {
  const dia = /^### Día (\d+) · "(.+)"\s*$/.exec(linea);
  if (dia) {
    actual = { dia: Number(dia[1]), tema: dia[2], citas: {} };
    propuestos.push(actual);
    nivel = null;
    continue;
  }
  if (/^#{1,3} /.test(linea)) {
    actual = null; // otra sección: deja de leer
    nivel = null;
    continue;
  }
  if (!actual) {
    continue;
  }
  const encabezado = /^\*\*(15 segundos|1 minuto|5 minutos)\*\*/.exec(linea);
  if (encabezado) {
    nivel = encabezado[1];
    actual.citas[nivel] = [];
    continue;
  }
  if (nivel && linea.startsWith('>')) {
    actual.citas[nivel].push(linea.replace(/^>\s?/, ''));
  } else if (nivel && actual.citas[nivel].length > 0 && linea.trim() !== '') {
    nivel = null; // terminó la cita de ese nivel
  }
}

if (propuestos.length === 0) {
  terminar(2, `No se encontró ningún día ("### Día N · \\"tema\\"") en ${rutaPropuesta}.`);
}

// ── Validar todo antes de escribir nada ──
const problemas = [];
for (const p of propuestos) {
  for (const n of NIVELES) {
    const texto = (p.citas[n] ?? []).join('\n').trim();
    if (texto === '') {
      problemas.push(`El día ${p.dia} no tiene el texto de ${n} en el documento.`);
    }
    p.citas[n] = texto;
  }
  const entrada = contenido.dias.find((d) => d.dia === p.dia);
  if (!entrada) {
    problemas.push(`El día ${p.dia} no existe en ${rutaJson}.`);
    continue;
  }
  const conTexto = NIVELES.some((n) => (entrada.textos?.[n] ?? '').trim() !== '');
  if ((entrada.tema ?? '') !== '' || conTexto || entrada.estado !== 'borrador') {
    problemas.push(`El día ${p.dia} ya tiene contenido: no se sobrescribe.`);
  }
}
const repetidos = propuestos.map((p) => p.dia).filter((d, i, todos) => todos.indexOf(d) !== i);
for (const d of new Set(repetidos)) {
  problemas.push(`El día ${d} aparece más de una vez en el documento.`);
}
if (problemas.length > 0) {
  terminar(1, ...problemas, 'No se cargó nada.');
}

// ── Cargar ──
for (const p of propuestos) {
  const entrada = contenido.dias.find((d) => d.dia === p.dia);
  entrada.tema = p.tema;
  entrada.estado = 'borrador';
  entrada.textos = Object.fromEntries(NIVELES.map((n) => [n, p.citas[n]]));
}
writeFileSync(rutaJson, `${JSON.stringify(contenido, null, 2)}\n`, 'utf8');
console.log(
  `${propuestos.length} días cargados en ${rutaJson}: ${propuestos.map((p) => p.dia).join(', ')} (borrador).`,
);
