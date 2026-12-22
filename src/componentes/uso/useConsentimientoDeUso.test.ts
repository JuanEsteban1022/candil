// Hook del consentimiento de RT-01 en el arranque (R8 y R8c): lee la respuesta guardada, decide si
// hay que preguntar y deja seguir a la app sin esperar a que se guarde o se envíe.

import { act, renderHook, waitFor } from '@testing-library/react-native';

import { AlmacenDeUsoEnMemoria } from '../../pruebas/almacen-de-uso-en-memoria';
import { useConsentimientoDeUso } from './useConsentimientoDeUso';

describe('useConsentimientoDeUso', () => {
  test('empieza cargando y sin respuesta guardada deja el consentimiento en null (hay que preguntar)', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    const primeros: boolean[] = [];

    const { result } = await renderHook(() => {
      const r = useConsentimientoDeUso(almacen, jest.fn());
      primeros.push(r.cargando);
      return r;
    });

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(primeros[0]).toBe(true);
    expect(result.current.consentimiento).toBeNull();
  });

  test.each(['aceptado', 'rechazado'] as const)(
    'con la respuesta "%s" guardada no hay que preguntar',
    async (c) => {
      const almacen = new AlmacenDeUsoEnMemoria();
      almacen.consentimiento = c;

      const { result } = await renderHook(() => useConsentimientoDeUso(almacen, jest.fn()));

      await waitFor(() => expect(result.current.cargando).toBe(false));
      expect(result.current.consentimiento).toBe(c);
    },
  );

  test('R8c: si no se puede leer, no se pregunta (se trata como rechazado en esa apertura)', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    almacen.falla.leerConsentimiento = true;

    const { result } = await renderHook(() => useConsentimientoDeUso(almacen, jest.fn()));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.consentimiento).toBe('rechazado');
  });

  test('responder fija la respuesta de inmediato y avisa una sola vez', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    const alResponder = jest.fn(() => new Promise<void>(() => undefined)); // nunca termina
    const { result } = await renderHook(() => useConsentimientoDeUso(almacen, alResponder));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    await act(async () => {
      void result.current.responder('aceptado');
      void result.current.responder('aceptado');
    });

    expect(result.current.consentimiento).toBe('aceptado');
    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith('aceptado');
  });

  test('R8c: un fallo al guardar o enviar no lanza y la app sigue', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    const alResponder = jest.fn().mockRejectedValue(new Error('no se pudo guardar'));
    const { result } = await renderHook(() => useConsentimientoDeUso(almacen, alResponder));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    await act(async () => {
      await result.current.responder('rechazado');
    });

    expect(result.current.consentimiento).toBe('rechazado');
  });
});
