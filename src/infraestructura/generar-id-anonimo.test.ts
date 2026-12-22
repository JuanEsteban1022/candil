// El ID anónimo sale de bytes aleatorios seguros del sistema (RT-01, R3).

import { getRandomBytes } from 'expo-crypto';

import { esIdAnonimo } from '../dominio/uso-anonimo';
import { generarIdAnonimo } from './generar-id-anonimo';

jest.mock('expo-crypto', () => ({ getRandomBytes: jest.fn() }));

const bytesAleatorios = jest.mocked(getRandomBytes);

describe('generarIdAnonimo', () => {
  test('pide 16 bytes aleatorios y devuelve un UUID v4 válido', () => {
    bytesAleatorios.mockReturnValue(new Uint8Array(16).fill(0xab));

    const id = generarIdAnonimo();

    expect(bytesAleatorios).toHaveBeenCalledWith(16);
    expect(esIdAnonimo(id)).toBe(true);
  });

  test('bytes distintos dan IDs distintos', () => {
    bytesAleatorios.mockReturnValueOnce(new Uint8Array(16).map((_, i) => i));
    bytesAleatorios.mockReturnValueOnce(new Uint8Array(16).map((_, i) => 255 - i));

    expect(generarIdAnonimo()).not.toBe(generarIdAnonimo());
  });
});
