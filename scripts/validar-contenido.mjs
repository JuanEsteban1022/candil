// Valida el contenido real de los 66 días (specs/contenido-real) e imprime el avance.
// Termina con error (código 1) solo con --estricto y si hay errores.
//
// Uso: npm run contenido:validar [-- --estricto]
// Requiere Node 22.18 o superior (ejecuta TypeScript sin compilar).

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA = join(RAIZ, 'src', 'infraestructura', 'contenido-real');
const ARCHIVOS = ['oracion-guiada.json', 'lectura-de-un-salmo.json'];
const estricto = process.argv.includes('--estricto');

let dominio;
try {
  dominio = await import(new URL('../src/dominio/contenido-real.ts', import.meta.url).href);
} catch (error) {
  console.error('No se pudo cargar el validador. ¿Tienes Node 22.18 o superior? (node -v)');
  console.error(String(error));
  process.exit(2);
}

const entrada = [];
for (const nombre of ARCHIVOS) {
  try {
    entrada.push(JSON.parse(readFileSync(join(CARPETA, nombre), 'utf8')));
  } catch (error) {
    console.error(`No se pudo leer ${nombre}: ${error instanceof Error ? error.message : error}`);
    process.exit(2);
  }
}

// R20: las citas que trae cada versión bíblica incluida en la app.
const CARPETA_VERSICULOS = join(RAIZ, 'src', 'infraestructura', 'versiculos');
const versiones = readdirSync(CARPETA_VERSICULOS)
  .filter((nombre) => nombre.endsWith('.json'))
  .map((nombre) => {
    const archivo = JSON.parse(readFileSync(join(CARPETA_VERSICULOS, nombre), 'utf8'));
    return { id: archivo.version, citas: Object.keys(archivo.pasajes) };
  });

const resultado = dominio.validarContenidoReal(entrada, { versiones });
console.log(dominio.informeDeContenido(resultado));
process.exit(estricto && resultado.errores.length > 0 ? 1 : 0);
