// Carga de fuentes del tema: useFuentes le pasa a expo-font las cuatro familias que usa la
// tipografía y devuelve su resultado tal cual.
// (Esta prueba se escribió después del código de fuentes.ts, como protección contra regresiones.)

import * as ExpoFont from 'expo-font';

import { FUENTES, useFuentes } from './fuentes';
import { familias } from './tipografia';

jest.mock('expo-font', () => ({ useFonts: jest.fn() }));

const useFonts = ExpoFont.useFonts as jest.Mock;

describe('useFuentes', () => {
  test('pide a expo-font exactamente las cuatro familias del tema', () => {
    useFonts.mockReturnValue([true, null]);

    useFuentes();

    expect(useFonts).toHaveBeenCalledWith(FUENTES);
    expect(Object.keys(FUENTES).sort()).toEqual(Object.values(familias).sort());
  });

  test('devuelve si están listas y el error, sin cambiarlos', () => {
    useFonts.mockReturnValue([false, null]);
    expect(useFuentes()).toEqual([false, null]);

    const error = new Error('no se pudo cargar');
    useFonts.mockReturnValue([false, error]);
    expect(useFuentes()).toEqual([false, error]);
  });

  test('cada familia apunta a un archivo de fuente', () => {
    for (const archivo of Object.values(FUENTES)) {
      expect(archivo).toBeTruthy();
    }
  });
});
