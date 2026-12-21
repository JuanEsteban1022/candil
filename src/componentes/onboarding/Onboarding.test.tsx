// Pruebas de la interfaz de HU-001 (onboarding de 3 pasos y aviso previo al permiso).
// Fuente: specs/HU-001/spec.md. Los textos exactos salen de la spec, no del código.

import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito, RepositorioHabito } from '../../dominio/configurar-habito';
import { Onboarding } from './Onboarding';

// Simula el selector nativo de hora: al tocarlo elige las 06:50.
jest.mock('@react-native-community/datetimepicker', () => {
  const React = jest.requireActual('react');
  const { Pressable, Text } = jest.requireActual('react-native');
  const dos = (n: number) => String(n).padStart(2, '0');
  const Selector = ({
    value,
    onChange,
  }: {
    value: Date;
    onChange: (e: unknown, d: Date) => void;
  }) =>
    React.createElement(
      Pressable,
      {
        testID: 'selector-hora',
        onPress: () => onChange({ type: 'set' }, new Date(2027, 0, 4, 6, 50)),
      },
      React.createElement(
        Text,
        null,
        `hora-${dos(value.getHours())}:${dos(value.getMinutes())}`,
      ),
    );
  return {
    __esModule: true,
    default: Selector,
    DateTimePickerAndroid: { open: jest.fn() },
  };
});

const AVISO =
  'Te recordaremos tu momento a la hora que elegiste. Puedes desactivarlo cuando quieras desde los ajustes de tu teléfono.';

function preparar(opciones: { fallaAlGuardar?: boolean } = {}) {
  const guardados: Habito[] = [];
  const repositorio: RepositorioHabito = {
    guardar: async (habito) => {
      if (opciones.fallaAlGuardar) {
        throw new Error('almacenamiento lleno');
      }
      guardados.push(habito);
    },
  };
  const solicitarPermiso = jest.fn().mockResolvedValue(true);
  const alCompletar = jest.fn();
  const elemento = (
    <Onboarding
      repositorio={repositorio}
      hoy="2027-01-04"
      solicitarPermiso={solicitarPermiso}
      alCompletar={alCompletar}
    />
  );
  return { elemento, guardados, solicitarPermiso, alCompletar };
}

async function irAlPasoAncla(user: ReturnType<typeof userEvent.setup>) {
  await user.press(screen.getByText('Oración guiada'));
  await user.press(screen.getByText('Continuar'));
}

async function irAlPasoHora(user: ReturnType<typeof userEvent.setup>) {
  await irAlPasoAncla(user);
  await user.press(screen.getByText('Después de preparar el café'));
  await user.press(screen.getByText('Continuar'));
}

describe('HU-001 · Onboarding', () => {
  const user = userEvent.setup();

  test('Escenario: No se puede continuar sin elegir disciplina', async () => {
    await render(preparar().elemento);

    await user.press(screen.getByText('Continuar'));

    expect(screen.getByText('Elige una disciplina para empezar')).toBeTruthy();
    expect(screen.queryByText('Después de preparar el café')).toBeNull();
  });

  test('Escenario: No se puede continuar sin ancla', async () => {
    await render(preparar().elemento);
    await irAlPasoAncla(user);

    await user.press(screen.getByText('Continuar'));

    expect(
      screen.getByText('Elige después de qué rutina vas a abrir Candil'),
    ).toBeTruthy();
  });

  test('Escenario: "Otro..." con el texto vacío', async () => {
    await render(preparar().elemento);
    await irAlPasoAncla(user);

    await user.press(screen.getByText('Otro...'));
    await user.press(screen.getByText('Continuar'));

    expect(
      screen.getByText('Escribe tu rutina o elige una de la lista'),
    ).toBeTruthy();
  });

  test('Regla R5: el texto libre corta en 60 caracteres y muestra un contador', async () => {
    await render(preparar().elemento);
    await irAlPasoAncla(user);

    await user.press(screen.getByText('Otro...'));
    const campo = screen.getByLabelText('Tu rutina');

    expect(campo.props.maxLength).toBe(60);
    expect(screen.getByText('0/60')).toBeTruthy();

    await user.type(campo, 'Al llegar a la oficina');

    expect(screen.getByText('22/60')).toBeTruthy();
  });

  test('Regla R3: el selector de hora empieza en 07:00', async () => {
    const { elemento, guardados } = preparar();
    await render(elemento);
    await irAlPasoHora(user);

    expect(screen.getByText('hora-07:00')).toBeTruthy();

    await user.press(screen.getByText('Confirmar'));

    expect(guardados).toHaveLength(1);
    expect(guardados[0].hora).toBe('07:00');
  });

  test('Escenario: Daniela configura su hábito con el café de la mañana', async () => {
    const { elemento, guardados } = preparar();
    await render(elemento);
    await irAlPasoHora(user);

    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Confirmar'));

    expect(guardados).toEqual([
      {
        disciplina: 'Oración guiada',
        ancla: 'Después de preparar el café',
        hora: '06:50',
        fechaOnboarding: '2027-01-04',
      },
    ]);
  });

  test('Regla R6: tras guardar aparece el aviso previo con su texto exacto y dos botones', async () => {
    await render(preparar().elemento);
    await irAlPasoHora(user);

    await user.press(screen.getByText('Confirmar'));

    expect(screen.getByText(AVISO)).toBeTruthy();
    expect(screen.getByText('Activar recordatorio')).toBeTruthy();
    expect(screen.getByText('Ahora no')).toBeTruthy();
  });

  test('Regla R6: "Activar recordatorio" pide el permiso y completa el onboarding', async () => {
    const { elemento, solicitarPermiso, alCompletar } = preparar();
    await render(elemento);
    await irAlPasoHora(user);
    await user.press(screen.getByText('Confirmar'));

    await user.press(screen.getByText('Activar recordatorio'));

    expect(solicitarPermiso).toHaveBeenCalledTimes(1);
    expect(alCompletar).toHaveBeenCalledTimes(1);
  });

  test('Regla R6: si el usuario rechaza el permiso, el onboarding se completa igual', async () => {
    const { elemento, solicitarPermiso, alCompletar } = preparar();
    solicitarPermiso.mockResolvedValue(false);
    await render(elemento);
    await irAlPasoHora(user);
    await user.press(screen.getByText('Confirmar'));

    await user.press(screen.getByText('Activar recordatorio'));

    expect(alCompletar).toHaveBeenCalledTimes(1);
  });

  test('Regla R6: "Ahora no" completa el onboarding sin pedir el permiso', async () => {
    const { elemento, solicitarPermiso, alCompletar } = preparar();
    await render(elemento);
    await irAlPasoHora(user);
    await user.press(screen.getByText('Confirmar'));

    await user.press(screen.getByText('Ahora no'));

    expect(solicitarPermiso).not.toHaveBeenCalled();
    expect(alCompletar).toHaveBeenCalledTimes(1);
  });

  test('Escenario: El dispositivo no puede guardar la configuración', async () => {
    const { elemento, alCompletar } = preparar({ fallaAlGuardar: true });
    await render(elemento);
    await irAlPasoHora(user);

    await user.press(screen.getByText('Confirmar'));

    expect(
      screen.getByText('No pudimos guardar tu configuración. Inténtalo de nuevo'),
    ).toBeTruthy();
    expect(screen.queryByText(AVISO)).toBeNull();
    expect(alCompletar).not.toHaveBeenCalled();
  });

  test('Regla R8: al reabrir la app el onboarding empieza desde el paso 1', async () => {
    await render(preparar().elemento);
    await irAlPasoAncla(user);
    expect(screen.getByText('Después de preparar el café')).toBeTruthy();

    await render(preparar().elemento);

    expect(screen.getAllByText('Oración guiada').length).toBeGreaterThan(0);
  });
});
