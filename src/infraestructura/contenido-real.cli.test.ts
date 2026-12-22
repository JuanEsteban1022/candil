// Prueba de humo de `npm run contenido:validar` (R14 de specs/contenido-real): ejecuta el comando
// real contra los archivos del repositorio y revisa el informe y el código de salida.

// El proyecto no declara los tipos de Node: se tipa a mano lo mínimo de child_process y path.
const { spawnSync } = jest.requireActual<{
  spawnSync: (
    comando: string,
    argumentos: string[],
    opciones: { cwd: string; encoding: 'utf8' },
  ) => { status: number | null; stdout: string; stderr: string };
}>('child_process');

const RAIZ = process.cwd();

function validar(...argumentos: string[]) {
  return spawnSync(process.execPath, ['scripts/validar-contenido.mjs', ...argumentos], {
    cwd: RAIZ,
    encoding: 'utf8',
  });
}

describe('npm run contenido:validar', () => {
  test('imprime el avance de cada disciplina y termina bien por defecto', () => {
    const r = validar();

    expect(r.status).toBe(0);
    expect(r.stdout).toContain('Contenido real de los 66 días');
    expect(r.stdout).toContain('Oración guiada');
    expect(r.stdout).toContain('Lectura de un Salmo');
    expect(r.stdout).toMatch(/15 segundos: \d+\/66/);
    expect(r.stdout).toMatch(/Revisados: \d+\/66/);
    expect(r.stdout).toMatch(/Pendiente: \d+ textos por escribir/);
  });

  test('con --estricto falla mientras haya errores (el contenido aún está incompleto)', () => {
    const r = validar('--estricto');

    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/todavía no se activa|se activa automáticamente/);
  });
});
