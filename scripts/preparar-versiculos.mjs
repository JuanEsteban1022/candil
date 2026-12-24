// Prepara los versículos de una versión bíblica para la app (specs/version-biblica, parte b).
//
// Lee el texto crudo que baja API.Bible (docs/contenido/versiculos-<crudo>.json), lo parte en
// versículos y líneas, le aplica las correcciones de ortografía de esa versión (si tiene) y escribe:
//   - src/infraestructura/versiculos/<version>.json   → lo que lee la app
//   - docs/contenido/cambios-ortografia-<version>.md  → cada cambio, para revisarlo (si hubo)
//
// Protegido: cada regla de ortografía declara cuántas veces debe aplicarse. Si el número real no
// coincide, no se escribe nada y termina con error: así no se cambia un texto bíblico por accidente.
//
// Uso: node scripts/preparar-versiculos.mjs <crudo> <version>
//   Por ejemplo: node scripts/preparar-versiculos.mjs rv1909 rvr09

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// Solo ortografía: se conserva el vocabulario y la sintaxis de la edición (por ejemplo, los
// pronombres pegados al verbo como "Acordaréme"). Cada regla: [de, a, veces que debe aplicarse].
const ORTOGRAFIA = {
  rvr09: [
    ['preposición "á" sin tilde', /(?<![\p{L}])á(?![\p{L}])/gu, 'a', 62],
    ['"oir" lleva tilde', /(?<![\p{L}])oir(?![\p{L}])/gu, 'oír', 1],
    ['monosílabo "fué"', /(?<![\p{L}])fué(?![\p{L}])/gu, 'fue', 1],
    ['monosílabo "fuí"', /(?<![\p{L}])fuí(?![\p{L}])/gu, 'fui', 1],
    ['demostrativo "aquéllos"', /(?<![\p{L}])aquéllos(?![\p{L}])/gu, 'aquellos', 2],
    ['demostrativo "éstos"', /(?<![\p{L}])éstos(?![\p{L}])/gu, 'estos', 1],
    ['primera palabra en mayúsculas "ALZARÉ"', /(?<![\p{L}])ALZARÉ(?![\p{L}])/gu, 'Alzaré', 1],
    ['primera palabra en mayúsculas "BENDECIRÉ"', /(?<![\p{L}])BENDECIRÉ(?![\p{L}])/gu, 'Bendeciré', 1],
    ['primera palabra en mayúsculas "JEHOVÁ"', /(?<![\p{L}])JEHOVÁ(?![\p{L}])/gu, 'Jehová', 2],
    // La edición pone en mayúsculas la primera palabra de algunos Salmos. "JAH" no se toca: es el
    // nombre divino y así se imprime.
    ['primera palabra en mayúsculas "AMO"', /(?<![\p{L}])AMO(?![\p{L}])/gu, 'Amo', 1],
    ['primera palabra en mayúsculas "BIENAVENTURADO"', /(?<![\p{L}])BIENAVENTURADO(?![\p{L}])/gu, 'Bienaventurado', 1],
    ['primera palabra en mayúsculas "CANTAD"', /(?<![\p{L}])CANTAD(?![\p{L}])/gu, 'Cantad', 1],
    ['primera palabra en mayúsculas "CUANDO"', /(?<![\p{L}])CUANDO(?![\p{L}])/gu, 'Cuando', 1],
    ['primera palabra en mayúsculas "DIOS"', /(?<![\p{L}])DIOS(?![\p{L}])/gu, 'Dios', 1],
    ['primera palabra en mayúsculas "EL"', /(?<![\p{L}])EL(?![\p{L}])/gu, 'El', 1],
    ['primera palabra en mayúsculas "HASTA"', /(?<![\p{L}])HASTA(?![\p{L}])/gu, 'Hasta', 1],
    ['primera palabra en mayúsculas "LAS"', /(?<![\p{L}])LAS(?![\p{L}])/gu, 'Las', 1],
    ['primera palabra en mayúsculas "MIRAD"', /(?<![\p{L}])MIRAD(?![\p{L}])/gu, 'Mirad', 1],
    ['primera palabra en mayúsculas "MISERICORDIA"', /(?<![\p{L}])MISERICORDIA(?![\p{L}])/gu, 'Misericordia', 1],
    ['primera palabra en mayúsculas "RESIGNADAMENTE"', /(?<![\p{L}])RESIGNADAMENTE(?![\p{L}])/gu, 'Resignadamente', 1],
    ['primera palabra en mayúsculas "SI"', /(?<![\p{L}])SI(?![\p{L}])/gu, 'Si', 1],
    ['primeras palabras en mayúsculas "A TI"', /(?<![\p{L}])A TI(?![\p{L}])/gu, 'A ti', 1],
    // Imperativo de "oír" y pronombre "Él" (Dios), que la edición escribe sin tilde.
    ['imperativo "oid" lleva tilde', /(?<![\p{L}])oid(?![\p{L}])/gu, 'oíd', 1],
    ['pronombre "El sana" (Dios) lleva tilde', /(?<![\p{L}])El sana(?![\p{L}])/gu, 'Él sana', 1],
    ['pronombre "El nos hizo" (Dios) lleva tilde', /(?<![\p{L}])El nos hizo(?![\p{L}])/gu, 'Él nos hizo', 1],
  ],
};

// Errores de la fuente (API.Bible) que NO son de ortografía: una palabra distinta de la edición.
// Solo se corrigen con la edición a la vista y aprobadas por la persona dueña. Mismo formato.
const CORRECCIONES = {
  rvr09: [
    // La edición dice "misericordias" en plural; la fuente trae "misericordia" (confirmado 2026-12-24).
    ['Salmo 145:9 "misericordia" → "misericordias"', /Y sus misericordia sobre/gu, 'Y sus misericordias sobre', 1],
  ],
};

function terminar(codigo, ...lineas) {
  console.error(lineas.join('\n'));
  process.exit(codigo);
}

const [crudo, version] = process.argv.slice(2);
if (!crudo || !version) {
  terminar(2, 'Uso: node scripts/preparar-versiculos.mjs <crudo> <version>');
}

let pasajes;
try {
  pasajes = JSON.parse(readFileSync(`docs/contenido/versiculos-${crudo}.json`, 'utf8'));
} catch (error) {
  terminar(2, `No se pudo leer docs/contenido/versiculos-${crudo}.json: ${error.message}`);
}
if (!Array.isArray(pasajes) || pasajes.length === 0) {
  terminar(2, 'El archivo crudo no es una lista de pasajes.');
}

// "[8] primera línea\n   segunda línea\n [9] ..." → [{ n: 8, lineas: [...] }, ...]
function partirEnVersiculos(texto) {
  const trozos = texto.split(/\[(\d+)\]/);
  const versiculos = [];
  for (let i = 1; i < trozos.length; i += 2) {
    const lineas = trozos[i + 1]
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l !== '');
    versiculos.push({ n: Number(trozos[i]), lineas });
  }
  return versiculos;
}

const reglasDeOrtografia = ORTOGRAFIA[version] ?? [];
const reglasDeCorreccion = CORRECCIONES[version] ?? [];
const reglas = [...reglasDeOrtografia, ...reglasDeCorreccion];
const aplicaciones = reglas.map(() => 0);
const cambios = []; // { referencia, n, antes, despues }
const salida = {};

for (const pasaje of pasajes) {
  const versiculos = partirEnVersiculos(pasaje.texto);
  const [, desde, hasta] = /:(\d+)(?:-(\d+))?$/.exec(pasaje.referencia) ?? [];
  const esperados = [];
  for (let n = Number(desde); n <= Number(hasta ?? desde); n += 1) esperados.push(n);
  if (JSON.stringify(versiculos.map((v) => v.n)) !== JSON.stringify(esperados)) {
    terminar(1, `${pasaje.referencia}: los versículos devueltos no son los pedidos (${versiculos.map((v) => v.n)}).`);
  }
  if (versiculos.some((v) => v.lineas.length === 0)) {
    terminar(1, `${pasaje.referencia}: hay un versículo sin texto.`);
  }
  for (const versiculo of versiculos) {
    versiculo.lineas = versiculo.lineas.map((linea) => {
      let nueva = linea;
      let esCorreccion = false;
      reglas.forEach(([, patron, reemplazo], i) => {
        nueva = nueva.replace(patron, () => {
          aplicaciones[i] += 1;
          if (i >= reglasDeOrtografia.length) esCorreccion = true;
          return reemplazo;
        });
      });
      if (nueva !== linea) {
        cambios.push({ referencia: pasaje.referencia, n: versiculo.n, antes: linea, despues: nueva, esCorreccion });
      }
      return nueva;
    });
  }
  if (salida[pasaje.referencia]) {
    terminar(1, `${pasaje.referencia}: la cita está repetida.`);
  }
  salida[pasaje.referencia] = versiculos;
}

const fallos = reglas
  .map(([nombre, , , esperadas], i) => ({ nombre, esperadas, reales: aplicaciones[i] }))
  .filter((r) => r.esperadas !== r.reales);
if (fallos.length > 0) {
  terminar(
    1,
    'No se escribió nada: alguna regla de ortografía no se aplicó el número de veces esperado.',
    ...fallos.map((r) => `  ${r.nombre}: esperadas ${r.esperadas}, reales ${r.reales}`),
  );
}

mkdirSync('src/infraestructura/versiculos', { recursive: true });
writeFileSync(
  `src/infraestructura/versiculos/${version}.json`,
  JSON.stringify({ version, pasajes: salida }, null, 2) + '\n',
);

if (reglas.length > 0) {
  const md = [
    `# Cambios de ortografía · ${version}`,
    '',
    `Generado por \`scripts/preparar-versiculos.mjs\` a partir de \`docs/contenido/versiculos-${crudo}.json\`. Las reglas de **ortografía** no cambian ninguna palabra, el orden ni la sintaxis de la edición (por ejemplo, se conservan formas como "Acordaréme" o "Guiárame"). Las **correcciones de la fuente** sí cambian una palabra, y solo se hacen con la edición a la vista.`,
    '',
    '## Reglas de ortografía',
    '| Regla | Veces |',
    '|---|---|',
    ...reglasDeOrtografia.map(([nombre, , , esperadas]) => `| ${nombre} | ${esperadas} |`),
    '',
    ...(reglasDeCorreccion.length > 0
      ? [
          '## Correcciones de la fuente',
          '| Corrección | Veces |',
          '|---|---|',
          ...reglasDeCorreccion.map(([nombre, , , esperadas]) => `| ${nombre} | ${esperadas} |`),
          '',
        ]
      : []),
    `## Cada cambio (${cambios.length} líneas; las correcciones de la fuente van marcadas)`,
    ...cambios.flatMap((c) => [
      `- **${c.referencia}, v. ${c.n}**${c.esCorreccion ? ' · corrección de la fuente' : ''}`,
      `  - antes: ${c.antes}`,
      `  - ahora: ${c.despues}`,
    ]),
    '',
  ].join('\n');
  writeFileSync(`docs/contenido/cambios-ortografia-${version}.md`, md);
}

console.log(
  `${pasajes.length} pasajes preparados para ${version}` +
    (reglas.length > 0 ? `; ${cambios.length} líneas modificadas.` : '.'),
);
