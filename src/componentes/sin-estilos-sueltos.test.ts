// Las pantallas usan el tema: ni colores escritos a mano ni fontWeight (el peso ya viene en la
// familia de la fuente). Revisa el código de src/componentes y src/app, sin los tests.

import { readdirSync, readFileSync, statSync } from 'fs';
import { join, sep } from 'path';

function archivos(carpeta: string): string[] {
  return readdirSync(carpeta).flatMap((nombre) => {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) {
      return archivos(ruta);
    }
    return /\.(ts|tsx)$/.test(nombre) && !/\.test\.tsx?$/.test(nombre) ? [ruta] : [];
  });
}

const RAIZ = join(__dirname, '..');
const CODIGO = [...archivos(join(RAIZ, 'componentes')), ...archivos(join(RAIZ, 'app'))];

describe('estilos de las pantallas', () => {
  test('hay código que revisar', () => {
    expect(CODIGO.length).toBeGreaterThan(10);
  });

  test.each(CODIGO.map((ruta) => [ruta.slice(RAIZ.length + 1).split(sep).join('/'), ruta]))(
    '%s no usa colores sueltos ni fontWeight',
    (_nombre, ruta) => {
      const texto = readFileSync(ruta, 'utf8');

      expect(texto).not.toMatch(/['"`]#[0-9a-fA-F]{3,8}['"`]/);
      expect(texto).not.toMatch(/rgba?\(/);
      expect(texto).not.toMatch(/fontWeight/);
    },
  );

  test('no queda el archivo de estilos viejo', () => {
    const nombres = CODIGO.map((ruta) => ruta.split(sep).join('/'));
    expect(nombres.some((ruta) => ruta.endsWith('componentes/estilos.ts'))).toBe(false);
  });
});
