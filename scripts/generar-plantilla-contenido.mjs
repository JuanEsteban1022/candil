// Genera la plantilla vacía del contenido real de los 66 días (specs/contenido-real, R3):
// un archivo JSON por disciplina, con 66 días en estado "borrador" y los textos en blanco.
// No sobrescribe archivos existentes (para no perder texto ya escrito) salvo con --forzar.
//
// Uso: node scripts/generar-plantilla-contenido.mjs [--forzar]

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CARPETA = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'infraestructura', 'contenido-real');
const DIAS = 66;
const forzar = process.argv.includes('--forzar');

const ARCHIVOS = [
  { nombre: 'oracion-guiada.json', disciplina: 'Oración guiada', conCita: false },
  { nombre: 'lectura-de-un-salmo.json', disciplina: 'Lectura de un Salmo', conCita: true },
];

mkdirSync(CARPETA, { recursive: true });
let escritos = 0;

for (const { nombre, disciplina, conCita } of ARCHIVOS) {
  const ruta = join(CARPETA, nombre);
  if (existsSync(ruta) && !forzar) {
    console.log(`Se conserva ${nombre} (ya existe). Usa --forzar para reemplazarlo.`);
    continue;
  }
  const contenido = {
    disciplina,
    ...(conCita ? { edicion: 'Reina-Valera 1909' } : {}),
    dias: Array.from({ length: DIAS }, (_, i) => ({
      dia: i + 1,
      tema: '',
      estado: 'borrador',
      ...(conCita ? { referencia: '', versiculoClave: null } : {}),
      textos: { '15 segundos': '', '1 minuto': '', '5 minutos': '' },
    })),
  };
  writeFileSync(ruta, `${JSON.stringify(contenido, null, 2)}\n`, 'utf8');
  escritos += 1;
  console.log(`Plantilla creada: ${nombre}`);
}
console.log(`${escritos} archivo(s) escrito(s).`);
