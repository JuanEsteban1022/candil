// Geometría del arco del anillo de constancia (HU-005 R7). Funciones puras: se prueban sin dibujar.

import { desplazamientoDelArco, geometriaDelAnillo } from './geometria-anillo';

describe('geometriaDelAnillo', () => {
  test('el círculo queda centrado y el trazo cabe dentro del tamaño', () => {
    const g = geometriaDelAnillo(160, 12);

    expect(g.centro).toBe(80);
    expect(g.radio).toBe(74); // (160 - 12) / 2
    expect(g.radio + 12 / 2).toBeLessThanOrEqual(160 / 2);
  });

  test('la circunferencia es 2 · π · radio', () => {
    const g = geometriaDelAnillo(160, 12);

    expect(g.circunferencia).toBeCloseTo(2 * Math.PI * 74, 10);
  });

  test('un anillo más grande tiene una circunferencia mayor', () => {
    expect(geometriaDelAnillo(200, 12).circunferencia).toBeGreaterThan(
      geometriaDelAnillo(160, 12).circunferencia,
    );
  });
});

describe('desplazamientoDelArco', () => {
  const circunferencia = 100;

  test('con fracción 0 el arco está vacío: el desplazamiento es toda la circunferencia', () => {
    expect(desplazamientoDelArco(circunferencia, 0)).toBe(100);
  });

  test('con fracción 0,5 el desplazamiento es la mitad', () => {
    expect(desplazamientoDelArco(circunferencia, 0.5)).toBe(50);
  });

  test('con fracción 1 el arco está completo: desplazamiento 0', () => {
    expect(desplazamientoDelArco(circunferencia, 1)).toBe(0);
  });

  test('nunca se sale del rango aunque la fracción lo haga', () => {
    expect(desplazamientoDelArco(circunferencia, 1.5)).toBe(0);
    expect(desplazamientoDelArco(circunferencia, -0.5)).toBe(100);
  });
});
