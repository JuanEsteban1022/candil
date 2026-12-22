// Prueba de humo de `node scripts/calcular-metricas.mjs` (RT-01): calcula las métricas de la beta
// sobre fotos exportadas y debe coincidir con las funciones del dominio.

import { proporcionDeConstancia, proporcionDeRecuperacion } from '../dominio/metricas-de-uso';
import type { FotoDeUso } from '../dominio/uso-anonimo';

// El proyecto no declara los tipos de Node: se tipa a mano lo mínimo de fs y child_process.
const { readFileSync } = jest.requireActual<{
  readFileSync: (ruta: string, codificacion: 'utf8') => string;
}>('fs');
const { spawnSync } = jest.requireActual<{
  spawnSync: (
    comando: string,
    argumentos: string[],
    opciones: { cwd: string; encoding: 'utf8' },
  ) => { status: number | null; stdout: string; stderr: string };
}>('child_process');

const RAIZ = process.cwd();
const EJEMPLO = 'docs/servicio/ejemplo-fotos.json';
const HOY = '2027-03-09';

function calcular(...argumentos: string[]) {
  return spawnSync(process.execPath, ['scripts/calcular-metricas.mjs', ...argumentos], {
    cwd: RAIZ,
    encoding: 'utf8',
  });
}

const fotosValidas = (JSON.parse(readFileSync(`${RAIZ}/${EJEMPLO}`, 'utf8')) as FotoDeUso[]).filter(
  (f) => Array.isArray(f.dias),
);

describe('npm run metricas', () => {
  test('imprime la constancia y la recuperación y coincide con el dominio', () => {
    const constancia = proporcionDeConstancia(fotosValidas, HOY);
    const recuperacion = proporcionDeRecuperacion(fotosValidas, HOY);

    const r = calcular(EJEMPLO, '--hoy', HOY);

    expect(r.status).toBe(0);
    expect(constancia.evaluables).toBeGreaterThan(0);
    expect(r.stdout).toContain(`${constancia.cumplen} de ${constancia.evaluables}`);
    expect(r.stdout).toContain(`${recuperacion.recuperados} de ${recuperacion.fallos}`);
    expect(r.stdout).toContain(`fecha de evaluación: ${HOY}`);
  });

  test('cuenta las entradas que no tienen la forma de una foto, sin romperse', () => {
    const r = calcular(EJEMPLO, '--hoy', HOY);

    expect(r.stdout).toMatch(/Fotos recibidas: 4 \(válidas: 3\)/);
  });

  test('recuerda que las métricas cubren solo a quienes aceptaron compartir', () => {
    const r = calcular(EJEMPLO, '--hoy', HOY);

    expect(r.stdout).toMatch(/solo a quienes aceptaron/i);
  });

  test('sin el archivo termina con error y lo explica', () => {
    const r = calcular('no-existe.json');

    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/no se pudo leer/i);
  });

  test('sin argumentos explica cómo usarlo', () => {
    const r = calcular();

    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/uso:/i);
  });

  test('una fecha de evaluación mal escrita se rechaza', () => {
    const r = calcular(EJEMPLO, '--hoy', 'mañana');

    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/AAAA-MM-DD/);
  });

  test('metricas-de-uso.ts no importa módulos en tiempo de ejecución (lo ejecuta Node directamente)', () => {
    const codigo = readFileSync(`${RAIZ}/src/dominio/metricas-de-uso.ts`, 'utf8');
    const importaciones = codigo.split('\n').filter((l) => /^import\s/.test(l));

    expect(importaciones.length).toBeGreaterThan(0);
    for (const linea of importaciones) {
      expect(linea).toMatch(/^import type /);
    }
  });
});
