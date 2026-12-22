// Contraste de color según WCAG 2.1 y comprobación automática de los pares de colores del tema.
// Texto normal: al menos 4,5:1. Componentes de interfaz y elementos gráficos: al menos 3:1.

import { colores } from './colores';
import { razonDeContraste } from './contraste';

describe('razonDeContraste', () => {
  test('negro sobre blanco es 21:1', () => {
    expect(razonDeContraste('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  test('un color sobre sí mismo es 1:1', () => {
    expect(razonDeContraste('#777585', '#777585')).toBeCloseTo(1, 5);
  });

  test('es simétrico', () => {
    expect(razonDeContraste('#120084', '#FAF8FF')).toBeCloseTo(
      razonDeContraste('#FAF8FF', '#120084'),
      10,
    );
  });

  test('conoce un valor de referencia: gris #777777 sobre blanco ≈ 4,48:1', () => {
    expect(razonDeContraste('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });

  test('acepta hexadecimales en minúsculas', () => {
    expect(razonDeContraste('#ffffff', '#000000')).toBeCloseTo(21, 5);
  });
});

describe('pares de texto del tema (WCAG AA: 4,5:1)', () => {
  const textoSobreFondo: [string, string, string][] = [
    ['onSurface', 'surface', 'texto principal sobre el fondo'],
    ['onSurface', 'surfaceContainerLowest', 'texto principal sobre tarjetas'],
    ['onSurface', 'surfaceContainerLow', 'texto principal sobre superficies tenues'],
    ['onSurfaceVariant', 'surface', 'texto secundario sobre el fondo'],
    ['onSurfaceVariant', 'surfaceContainerLowest', 'texto secundario sobre tarjetas'],
    ['onPrimary', 'primary', 'texto del botón primario'],
    ['onPrimary', 'primaryContainer', 'texto del botón primario pulsado'],
    ['onPrimaryContainer', 'primaryContainer', 'texto sobre contenedor primario'],
    ['onSecondaryContainer', 'secondaryContainer', 'texto de una opción elegida'],
    ['onSecondary', 'secondary', 'texto sobre el color secundario'],
    ['onTertiaryContainer', 'tertiaryContainer', 'texto sobre contenedor terciario'],
    ['onErrorContainer', 'errorContainer', 'texto de un aviso de error'],
    ['primary', 'surface', 'enlaces y acciones de texto'],
    ['secondary', 'surface', 'cifras y etiquetas en el color secundario'],
    ['error', 'surface', 'mensajes de error sobre el fondo'],
  ];

  test.each(textoSobreFondo)('%s sobre %s (%s)', (texto, fondo) => {
    const razon = razonDeContraste(
      colores[texto as keyof typeof colores],
      colores[fondo as keyof typeof colores],
    );

    expect(razon).toBeGreaterThanOrEqual(4.5);
  });
});

describe('pares gráficos del tema (WCAG: 3:1 para componentes de interfaz)', () => {
  const graficos: [string, string, string][] = [
    ['outline', 'surface', 'borde de campos sobre el fondo'],
    ['secondary', 'surfaceContainerHigh', 'arco del anillo sobre su pista'],
    ['secondary', 'surface', 'arco del anillo sobre el fondo'],
    ['primary', 'surface', 'íconos y acentos primarios'],
    ['flame', 'surfaceContainerLowest', 'la llama de la vela sobre tarjetas'],
  ];

  test.each(graficos)('%s sobre %s (%s)', (a, b) => {
    const razon = razonDeContraste(
      colores[a as keyof typeof colores],
      colores[b as keyof typeof colores],
    );

    expect(razon).toBeGreaterThanOrEqual(3);
  });
});
