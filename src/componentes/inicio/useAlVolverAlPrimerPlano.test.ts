// Hook que avisa cuando la app vuelve al primer plano (HU-004, paso E): sirve para resincronizar
// los recordatorios si la persona concedió el permiso en los ajustes del teléfono y regresó.

import { renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';
import type { AppStateStatus } from 'react-native';

import { useAlVolverAlPrimerPlano } from './useAlVolverAlPrimerPlano';

describe('useAlVolverAlPrimerPlano', () => {
  let cambiarEstado: (estado: AppStateStatus) => void = () => undefined;
  const quitarSuscripcion = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks(); // en Jest 30 restoreAllMocks ya no reinicia los contadores de los espías
    quitarSuscripcion.mockReset();
    cambiarEstado = () => undefined;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_tipo, manejador) => {
      cambiarEstado = manejador as (estado: AppStateStatus) => void;
      return { remove: quitarSuscripcion };
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('no avisa al montarse: la app ya está en primer plano', async () => {
    const alVolver = jest.fn();

    await renderHook(() => useAlVolverAlPrimerPlano(alVolver));

    expect(alVolver).not.toHaveBeenCalled();
  });

  test('Escenario: avisa una vez al volver de segundo plano (por ejemplo, de los ajustes)', async () => {
    const alVolver = jest.fn();
    await renderHook(() => useAlVolverAlPrimerPlano(alVolver));

    cambiarEstado('background');
    expect(alVolver).not.toHaveBeenCalled();
    cambiarEstado('active');

    expect(alVolver).toHaveBeenCalledTimes(1);
  });

  test('también avisa al volver del estado inactivo (selector de apps de iOS)', async () => {
    const alVolver = jest.fn();
    await renderHook(() => useAlVolverAlPrimerPlano(alVolver));

    cambiarEstado('inactive');
    cambiarEstado('active');

    expect(alVolver).toHaveBeenCalledTimes(1);
  });

  test('no avisa si el estado "activo" se repite sin haber salido', async () => {
    const alVolver = jest.fn();
    await renderHook(() => useAlVolverAlPrimerPlano(alVolver));

    cambiarEstado('active');
    cambiarEstado('active');

    expect(alVolver).not.toHaveBeenCalled();
  });

  test('no avisa al pasar a segundo plano', async () => {
    const alVolver = jest.fn();
    await renderHook(() => useAlVolverAlPrimerPlano(alVolver));

    cambiarEstado('inactive');
    cambiarEstado('background');

    expect(alVolver).not.toHaveBeenCalled();
  });

  test('cada regreso al primer plano avisa de nuevo', async () => {
    const alVolver = jest.fn();
    await renderHook(() => useAlVolverAlPrimerPlano(alVolver));

    cambiarEstado('background');
    cambiarEstado('active');
    cambiarEstado('background');
    cambiarEstado('active');

    expect(alVolver).toHaveBeenCalledTimes(2);
  });

  test('usa siempre la función más reciente, sin volver a suscribirse', async () => {
    const primera = jest.fn();
    const segunda = jest.fn();
    const { rerender } = await renderHook<void, { alVolver: () => void }>(
      ({ alVolver }) => useAlVolverAlPrimerPlano(alVolver),
      { initialProps: { alVolver: primera } },
    );

    await rerender({ alVolver: segunda });
    cambiarEstado('background');
    cambiarEstado('active');

    expect(primera).not.toHaveBeenCalled();
    expect(segunda).toHaveBeenCalledTimes(1);
    expect(AppState.addEventListener).toHaveBeenCalledTimes(1);
  });

  test('al desmontarse quita la suscripción', async () => {
    const { unmount } = await renderHook(() => useAlVolverAlPrimerPlano(jest.fn()));

    await unmount();

    expect(quitarSuscripcion).toHaveBeenCalledTimes(1);
  });
});
