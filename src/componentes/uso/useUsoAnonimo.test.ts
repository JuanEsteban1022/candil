// Hook de Ajustes para RT-01 (R11 y R11b): consentimiento actual, ID visible y cambio de opinión.

import { act, renderHook, waitFor } from '@testing-library/react-native';

import { AlmacenDeUsoEnMemoria } from '../../pruebas/almacen-de-uso-en-memoria';
import { useUsoAnonimo } from './useUsoAnonimo';

const ID = '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c';

describe('useUsoAnonimo', () => {
  test('lee el consentimiento y el ID guardados', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    almacen.consentimiento = 'aceptado';
    almacen.id = ID;

    const { result } = await renderHook(() => useUsoAnonimo(almacen, jest.fn()));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.consentimiento).toBe('aceptado');
    expect(result.current.id).toBe(ID);
  });

  test('sin nada guardado no hay consentimiento ni ID', async () => {
    const { result } = await renderHook(() =>
      useUsoAnonimo(new AlmacenDeUsoEnMemoria(), jest.fn()),
    );

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.consentimiento).toBeNull();
    expect(result.current.id).toBeNull();
  });

  test('si no se puede leer el consentimiento, queda sin respuesta y sin lanzar', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    almacen.falla.leerConsentimiento = true;

    const { result } = await renderHook(() => useUsoAnonimo(almacen, jest.fn()));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.consentimiento).toBeNull();
  });

  test('Escenario: encender el interruptor guarda "aceptado" y muestra el ID que se creó', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    const responder = jest.fn(async (c: 'aceptado' | 'rechazado') => {
      await almacen.guardarConsentimiento(c);
      await almacen.guardarId(ID); // el dominio crea el ID al aceptar por primera vez
    });
    const { result } = await renderHook(() => useUsoAnonimo(almacen, responder));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    await act(async () => {
      await result.current.cambiar('aceptado');
    });

    expect(responder).toHaveBeenCalledWith('aceptado');
    expect(result.current.consentimiento).toBe('aceptado');
    expect(result.current.id).toBe(ID);
  });

  test('Escenario: apagarlo guarda "rechazado" y conserva el ID (R13)', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    almacen.consentimiento = 'aceptado';
    almacen.id = ID;
    const responder = async (c: 'aceptado' | 'rechazado') => {
      await almacen.guardarConsentimiento(c);
    };
    const { result } = await renderHook(() => useUsoAnonimo(almacen, responder));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    await act(async () => {
      await result.current.cambiar('rechazado');
    });

    expect(result.current.consentimiento).toBe('rechazado');
    expect(result.current.id).toBe(ID);
  });

  test('si no se pudo guardar el cambio, vuelve a mostrar lo que sí está guardado', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    almacen.consentimiento = 'rechazado';
    almacen.falla.guardarConsentimiento = true;
    const responder = async (c: 'aceptado' | 'rechazado') => {
      await almacen.guardarConsentimiento(c).catch(() => undefined);
    };
    const { result } = await renderHook(() => useUsoAnonimo(almacen, responder));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    await act(async () => {
      await result.current.cambiar('aceptado');
    });

    expect(result.current.consentimiento).toBe('rechazado');
  });

  test('un fallo en el cambio no lanza', async () => {
    const almacen = new AlmacenDeUsoEnMemoria();
    const { result } = await renderHook(() =>
      useUsoAnonimo(almacen, jest.fn().mockRejectedValue(new Error('falló'))),
    );
    await waitFor(() => expect(result.current.cargando).toBe(false));

    await act(async () => {
      await expect(result.current.cambiar('aceptado')).resolves.toBeUndefined();
    });
  });
});
