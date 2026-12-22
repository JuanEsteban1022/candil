// Hook que lee el hábito guardado y lo vuelve a leer al recuperar el foco (HU-006 R9): el hábito
// ya viene actualizado cuando sube la versión, para que el inicio recalcule los avisos una sola vez.

import { act, renderHook, waitFor } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { useHabitoVigente } from './useHabitoVigente';
import type { LectorDeHabito } from './useHabitoVigente';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

function lector(inicial: Habito | null | 'falla') {
  const estado = { valor: inicial };
  const lectorDeHabito: LectorDeHabito = {
    obtener: async () => {
      if (estado.valor === 'falla') {
        throw new Error('sin lectura');
      }
      return estado.valor;
    },
  };
  return { estado, lectorDeHabito };
}

describe('useHabitoVigente', () => {
  test('empieza cargando y luego entrega el hábito guardado', async () => {
    const { lectorDeHabito } = lector(HABITO);

    const primeros: boolean[] = [];
    const { result } = await renderHook(() => {
      const r = useHabitoVigente(lectorDeHabito);
      primeros.push(r.cargando);
      return r;
    });

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(primeros[0]).toBe(true);
    expect(result.current.habito).toEqual(HABITO);
    expect(result.current.version).toBe(0);
  });

  test('sin hábito guardado entrega null (se muestra el onboarding)', async () => {
    const { lectorDeHabito } = lector(null);

    const { result } = await renderHook(() => useHabitoVigente(lectorDeHabito));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.habito).toBeNull();
  });

  test('si no se puede leer al arrancar, entrega null (se muestra el onboarding)', async () => {
    const { lectorDeHabito } = lector('falla');

    const { result } = await renderHook(() => useHabitoVigente(lectorDeHabito));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.habito).toBeNull();
  });

  test('recargar lee el hábito nuevo y sube la versión en el mismo renderizado', async () => {
    const { estado, lectorDeHabito } = lector(HABITO);
    const vistos: string[] = [];
    const { result } = await renderHook(() => {
      const r = useHabitoVigente(lectorDeHabito);
      vistos.push(`${r.habito?.hora ?? '-'}@${r.version}`);
      return r;
    });
    await waitFor(() => expect(result.current.cargando).toBe(false));

    estado.valor = { ...HABITO, hora: '07:30' };
    await act(async () => {
      await result.current.recargar();
    });

    expect(result.current.habito?.hora).toBe('07:30');
    expect(result.current.version).toBe(1);
    expect(vistos).not.toContain('06:50@1');
  });

  test('si la lectura falla al recargar, conserva el hábito y sube la versión', async () => {
    const { estado, lectorDeHabito } = lector(HABITO);
    const { result } = await renderHook(() => useHabitoVigente(lectorDeHabito));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    estado.valor = 'falla';
    await act(async () => {
      await result.current.recargar();
    });

    expect(result.current.habito).toEqual(HABITO);
    expect(result.current.version).toBe(1);
  });

  test('si al recargar ya no hay hábito guardado, conserva el actual', async () => {
    const { estado, lectorDeHabito } = lector(HABITO);
    const { result } = await renderHook(() => useHabitoVigente(lectorDeHabito));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    estado.valor = null;
    await act(async () => {
      await result.current.recargar();
    });

    expect(result.current.habito).toEqual(HABITO);
  });

  test('setHabito permite fijar el hábito al terminar el onboarding', async () => {
    const { lectorDeHabito } = lector(null);
    const { result } = await renderHook(() => useHabitoVigente(lectorDeHabito));
    await waitFor(() => expect(result.current.cargando).toBe(false));

    await act(async () => {
      result.current.setHabito(HABITO);
    });

    expect(result.current.habito).toEqual(HABITO);
  });
});
