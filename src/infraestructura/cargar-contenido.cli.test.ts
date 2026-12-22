// Prueba de humo de `node scripts/cargar-contenido-desde-propuesta.mjs`: pasa los días de un
// documento de propuesta al JSON del contenido real, en borrador y sin pisar nada ya escrito.

// El proyecto no declara los tipos de Node: se tipa a mano lo mínimo de fs, os, path y child_process.
const { mkdtempSync, readFileSync, writeFileSync } = jest.requireActual<{
  mkdtempSync: (prefijo: string) => string;
  readFileSync: (ruta: string, codificacion: 'utf8') => string;
  writeFileSync: (ruta: string, datos: string, codificacion: 'utf8') => void;
}>('fs');
const { tmpdir } = jest.requireActual<{ tmpdir: () => string }>('os');
const { join } = jest.requireActual<{ join: (...partes: string[]) => string }>('path');
const { spawnSync } = jest.requireActual<{
  spawnSync: (
    comando: string,
    argumentos: string[],
    opciones: { cwd: string; encoding: 'utf8' },
  ) => { status: number | null; stdout: string; stderr: string };
}>('child_process');

const RAIZ = process.cwd();

type DiaJson = {
  dia: number;
  tema: string;
  estado: string;
  referencia?: string;
  textos: Record<string, string>;
};

function diaVacio(dia: number, conReferencia = false): DiaJson {
  return {
    dia,
    tema: '',
    estado: 'borrador',
    ...(conReferencia ? { referencia: '' } : {}),
    textos: { '15 segundos': '', '1 minuto': '', '5 minutos': '' },
  };
}

function preparar(propuesta: string, dias: DiaJson[], extra: Record<string, unknown> = {}) {
  const carpeta = mkdtempSync(join(tmpdir(), 'candil-carga-'));
  const md = join(carpeta, 'propuesta.md');
  const json = join(carpeta, 'contenido.json');
  writeFileSync(md, propuesta, 'utf8');
  writeFileSync(
    json,
    `${JSON.stringify({ disciplina: 'Oración guiada', ...extra, dias }, null, 2)}\n`,
    'utf8',
  );
  return { md, json };
}

function cargar(md: string, json: string) {
  return spawnSync(process.execPath, ['scripts/cargar-contenido-desde-propuesta.mjs', md, json], {
    cwd: RAIZ,
    encoding: 'utf8',
  });
}

const leer = (json: string) => JSON.parse(readFileSync(json, 'utf8')) as { dias: DiaJson[] };

const PROPUESTA = `# Propuesta de prueba

## Textos

### Día 2 · "Gratitud por lo pequeño"

**15 segundos** (6 palabras)
> Señor, gracias por hoy.

**1 minuto** (20 palabras)
> Respira hondo una vez.
>
> Señor, gracias por la mañana.
>
> Amén.

**5 minutos** (30 palabras)
> Busca un lugar.
>
> 1. Respira.
> 2. Da gracias.
>
> Amén.

### Día 3 · "Calma en lo urgente"

**15 segundos** (5 palabras)
> Señor, dame calma.

**1 minuto** (9 palabras)
> Respira hondo una vez.

**5 minutos** (4 palabras)
> Un paso a la vez.

## Cierre
Texto fuera de los días.
`;

describe('cargar-contenido-desde-propuesta', () => {
  test('carga los días del documento con su tema, en borrador, y deja los demás intactos', () => {
    const { md, json } = preparar(PROPUESTA, [1, 2, 3, 4].map((n) => diaVacio(n)));

    const r = cargar(md, json);

    expect(r.status).toBe(0);
    const { dias } = leer(json);
    expect(dias[1].tema).toBe('Gratitud por lo pequeño');
    expect(dias[2].tema).toBe('Calma en lo urgente');
    expect(dias[1].estado).toBe('borrador');
    expect(dias[2].estado).toBe('borrador');
    expect(dias[0]).toEqual(diaVacio(1));
    expect(dias[3]).toEqual(diaVacio(4));
    expect(r.stdout).toMatch(/2 días cargados/);
  });

  test('los textos quedan exactamente como en la cita, con sus párrafos y su lista', () => {
    const { md, json } = preparar(PROPUESTA, [diaVacio(2), diaVacio(3)]);

    cargar(md, json);

    const { dias } = leer(json);
    expect(dias[0].textos['15 segundos']).toBe('Señor, gracias por hoy.');
    expect(dias[0].textos['1 minuto']).toBe(
      'Respira hondo una vez.\n\nSeñor, gracias por la mañana.\n\nAmén.',
    );
    expect(dias[0].textos['5 minutos']).toBe(
      'Busca un lugar.\n\n1. Respira.\n2. Da gracias.\n\nAmén.',
    );
    expect(dias[1].textos['5 minutos']).toBe('Un paso a la vez.');
  });

  test('conserva la edición y las referencias vacías de los Salmos', () => {
    const { md, json } = preparar(
      PROPUESTA,
      [diaVacio(2, true), diaVacio(3, true)],
      { edicion: 'Reina-Valera 1909' },
    );

    cargar(md, json);

    const contenido = JSON.parse(readFileSync(json, 'utf8')) as { edicion: string; dias: DiaJson[] };
    expect(contenido.edicion).toBe('Reina-Valera 1909');
    expect(contenido.dias[0].referencia).toBe('');
  });

  test('se niega a pisar un día que ya tiene texto: no cambia nada y lo dice', () => {
    const escrito = { ...diaVacio(3), tema: 'Mi propio tema', textos: { '15 segundos': 'Texto mío', '1 minuto': '', '5 minutos': '' } };
    const { md, json } = preparar(PROPUESTA, [diaVacio(2), escrito]);
    const antes = readFileSync(json, 'utf8');

    const r = cargar(md, json);

    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/día 3/);
    expect(r.stderr).toMatch(/ya tiene contenido/i);
    expect(readFileSync(json, 'utf8')).toBe(antes); // ni siquiera el día 2, que estaba vacío
  });

  test('un día con solo tema escrito también se considera con contenido', () => {
    const conTema = { ...diaVacio(2), tema: 'Algo' };
    const { md, json } = preparar(PROPUESTA, [conTema, diaVacio(3)]);
    const antes = readFileSync(json, 'utf8');

    const r = cargar(md, json);

    expect(r.status).toBe(1);
    expect(readFileSync(json, 'utf8')).toBe(antes);
  });

  test('un día marcado como revisado tampoco se toca', () => {
    const revisado = { ...diaVacio(2), estado: 'revisado' };
    const { md, json } = preparar(PROPUESTA, [revisado, diaVacio(3)]);
    const antes = readFileSync(json, 'utf8');

    const r = cargar(md, json);

    expect(r.status).toBe(1);
    expect(readFileSync(json, 'utf8')).toBe(antes);
  });

  test('si el documento tiene un día que no existe en el JSON, no carga nada', () => {
    const { md, json } = preparar(PROPUESTA, [diaVacio(2)]); // falta el día 3
    const antes = readFileSync(json, 'utf8');

    const r = cargar(md, json);

    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/día 3/);
    expect(readFileSync(json, 'utf8')).toBe(antes);
  });

  test('si a un día le falta un nivel, no carga nada', () => {
    const incompleta = PROPUESTA.replace(/\*\*5 minutos\*\* \(4 palabras\)\n> Un paso a la vez\.\n/, '');
    const { md, json } = preparar(incompleta, [diaVacio(2), diaVacio(3)]);
    const antes = readFileSync(json, 'utf8');

    const r = cargar(md, json);

    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/5 minutos/);
    expect(readFileSync(json, 'utf8')).toBe(antes);
  });

  test('un documento sin ningún día termina con error', () => {
    const { md, json } = preparar('# Nada que cargar\n', [diaVacio(2)]);

    const r = cargar(md, json);

    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/no se encontró ningún día/i);
  });

  test('sin argumentos o con un archivo que no existe, explica cómo usarlo', () => {
    const sinArgumentos = spawnSync(process.execPath, ['scripts/cargar-contenido-desde-propuesta.mjs'], {
      cwd: RAIZ,
      encoding: 'utf8',
    });
    const inexistente = cargar('no-existe.md', 'tampoco.json');

    expect(sinArgumentos.status).toBe(2);
    expect(sinArgumentos.stderr).toMatch(/uso:/i);
    expect(inexistente.status).toBe(2);
    expect(inexistente.stderr).toMatch(/no se pudo leer/i);
  });

  test('cargar dos veces el mismo documento falla la segunda (no pisa lo cargado)', () => {
    const { md, json } = preparar(PROPUESTA, [diaVacio(2), diaVacio(3)]);
    expect(cargar(md, json).status).toBe(0);
    const despues = readFileSync(json, 'utf8');

    const segunda = cargar(md, json);

    expect(segunda.status).toBe(1);
    expect(readFileSync(json, 'utf8')).toBe(despues);
  });
});
