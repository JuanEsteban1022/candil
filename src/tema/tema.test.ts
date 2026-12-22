// Coherencia de los tokens del tema, trasladados de las maquetas de design/.

import { colores } from './colores';
import { espaciado, radios } from './espaciado';
import { FUENTES } from './fuentes';
import { familias, variantes } from './tipografia';

describe('colores', () => {
  test('todos son hexadecimales de 6 dígitos', () => {
    for (const [nombre, valor] of Object.entries(colores)) {
      expect({ nombre, valor }).toEqual({ nombre, valor: expect.stringMatching(/^#[0-9A-F]{6}$/i) });
    }
  });

  test('coinciden con la paleta de la maqueta', () => {
    expect(colores.primary).toBe('#120084');
    expect(colores.secondary).toBe('#006B5A');
    expect(colores.secondaryContainer).toBe('#90F5DC');
    expect(colores.flame).toBe('#F2541B');
    expect(colores.background).toBe('#FAF8FF');
    expect(colores.onSurface).toBe('#111B33');
    expect(colores.outlineVariant).toBe('#C7C4D6');
  });

  test('cada color "on" tiene su par de fondo', () => {
    for (const nombre of ['primary', 'secondary', 'tertiary', 'error']) {
      expect(colores).toHaveProperty(nombre);
      expect(colores).toHaveProperty(`on${nombre[0].toUpperCase()}${nombre.slice(1)}`);
    }
  });
});

describe('espaciado y radios', () => {
  test('coinciden con la escala de la maqueta', () => {
    expect(espaciado).toMatchObject({ xs: 4, sm: 8, md: 16, lg: 24, xl: 32, seccion: 40, margenPagina: 24 });
    expect(radios).toMatchObject({ sm: 8, base: 12, md: 16, lg: 20, xl: 24, completo: 9999 });
  });

  test('la escala de espaciado crece', () => {
    const valores = [espaciado.xs, espaciado.sm, espaciado.md, espaciado.lg, espaciado.xl, espaciado.seccion];
    expect([...valores].sort((a, b) => a - b)).toEqual(valores);
  });
});

describe('tipografía', () => {
  test('usa las tres familias de la maqueta: Yrsa, Lato y Spline Sans Mono', () => {
    expect(familias.titulo).toContain('Yrsa');
    expect(familias.cuerpo).toContain('Lato');
    expect(familias.cuerpoNegrita).toContain('Lato');
    expect(familias.mono).toContain('SplineSansMono');
  });

  test('cada variante usa una familia que se carga, para no caer en la fuente del sistema', () => {
    for (const [nombre, estilo] of Object.entries(variantes)) {
      expect({ nombre, cargada: Object.keys(FUENTES).includes(estilo.fontFamily) }).toEqual({
        nombre,
        cargada: true,
      });
    }
  });

  test('el interlineado nunca es menor que el tamaño de la letra', () => {
    for (const [nombre, estilo] of Object.entries(variantes)) {
      expect({ nombre, ok: estilo.lineHeight >= estilo.fontSize }).toEqual({ nombre, ok: true });
    }
  });

  test('el texto de lectura no baja de 15 px', () => {
    expect(variantes.cuerpoGrande.fontSize).toBeGreaterThanOrEqual(15);
    expect(variantes.cuerpo.fontSize).toBeGreaterThanOrEqual(15);
  });

  test('los títulos van en serif y el cuerpo en Lato, como en la maqueta', () => {
    expect(variantes.titularGrande.fontFamily).toBe(familias.titulo);
    expect(variantes.titularMedio.fontFamily).toBe(familias.titulo);
    expect(variantes.cuerpo.fontFamily).toBe(familias.cuerpo);
    expect(variantes.etiquetaGrande.fontFamily).toBe(familias.cuerpoNegrita);
    expect(variantes.mono.fontFamily).toBe(familias.mono);
  });

  test('no define fontWeight: el peso ya viene en cada familia', () => {
    for (const estilo of Object.values(variantes)) {
      expect(estilo).not.toHaveProperty('fontWeight');
    }
  });
});
