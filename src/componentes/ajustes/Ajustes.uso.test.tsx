// Sección "Compartir uso anónimo" de Ajustes (RT-01, R11 y R11b). Fuente: specs/RT-01/spec.md.

import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { Consentimiento } from '../../dominio/compartir-uso';
import type { Habito, RepositorioHabito } from '../../dominio/configurar-habito';
import { ProgramadorEnMemoria } from '../../pruebas/programador-en-memoria';
import { familias } from '../../tema';
import { Ajustes } from './Ajustes';

jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));

const ID = '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const repositorio: RepositorioHabito = { guardar: async () => undefined };

const estiloDe = (nodo: { props: { style?: unknown } }) =>
  StyleSheet.flatten(nodo.props.style as never) as Record<string, unknown>;

function ajustes(uso?: {
  consentimiento: Consentimiento | null;
  id: string | null;
  alCambiar?: (c: Consentimiento) => void | Promise<void>;
  alCopiarId?: (id: string) => void | Promise<void>;
}) {
  return (
    <Ajustes
      habito={HABITO}
      repositorioHabito={repositorio}
      repositorioDias={{
        obtenerTodos: async () => [],
        guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: 1 }),
        guardarEmocionSiNoHay: async () => null,
      }}
      programador={new ProgramadorEnMemoria('concedido')}
      hoy={() => '2027-01-05'}
      horaActual={() => '06:00'}
      alVolver={jest.fn()}
      usoAnonimo={
        uso && {
          consentimiento: uso.consentimiento,
          id: uso.id,
          alCambiar: uso.alCambiar ?? jest.fn(),
          alCopiarId: uso.alCopiarId ?? jest.fn(),
        }
      }
    />
  );
}

describe('Ajustes · Compartir uso anónimo', () => {
  const user = userEvent.setup();

  test('sin la sección de uso, Ajustes es el de siempre', async () => {
    await render(ajustes());

    expect(screen.queryByText('Compartir uso anónimo')).toBeNull();
    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.getByText('Hora del recordatorio')).toBeTruthy();
  });

  test.each([
    [null, false],
    ['rechazado', false],
    ['aceptado', true],
  ] as const)(
    'con el consentimiento %p el interruptor está en %s',
    async (consentimiento, encendido) => {
      await render(ajustes({ consentimiento, id: null }));

      const interruptor = screen.getByRole('switch', { name: 'Compartir uso anónimo' });
      expect(interruptor.props.value).toBe(encendido);
      expect(screen.getByText('Compartir uso anónimo')).toBeTruthy();
    },
  );

  test('Escenario: encender avisa "aceptado" y apagar avisa "rechazado" (R11)', async () => {
    const alCambiar = jest.fn();
    const { rerender } = await render(
      ajustes({ consentimiento: 'rechazado', id: null, alCambiar }),
    );

    await fireEvent(screen.getByRole('switch', { name: 'Compartir uso anónimo' }), 'valueChange', true);
    expect(alCambiar).toHaveBeenLastCalledWith('aceptado');

    await rerender(ajustes({ consentimiento: 'aceptado', id: ID, alCambiar }));
    await fireEvent(screen.getByRole('switch', { name: 'Compartir uso anónimo' }), 'valueChange', false);
    expect(alCambiar).toHaveBeenLastCalledWith('rechazado');
    expect(alCambiar).toHaveBeenCalledTimes(2);
  });

  test('Escenario: con un ID, muestra "Tu ID anónimo" con el ID en monoespaciada (R11b)', async () => {
    await render(ajustes({ consentimiento: 'aceptado', id: ID }));

    expect(screen.getByText('Tu ID anónimo')).toBeTruthy();
    expect(estiloDe(screen.getByText(ID)).fontFamily).toBe(familias.mono);
    expect(screen.getByRole('button', { name: 'Copiar ID' })).toBeTruthy();
  });

  test('sin ID no se muestra esa parte', async () => {
    await render(ajustes({ consentimiento: null, id: null }));

    expect(screen.queryByText('Tu ID anónimo')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Copiar ID' })).toBeNull();
  });

  test('Escenario: "Copiar ID" copia el ID y muestra "ID copiado"', async () => {
    const alCopiarId = jest.fn().mockResolvedValue(undefined);
    await render(ajustes({ consentimiento: 'aceptado', id: ID, alCopiarId }));
    expect(screen.queryByText('ID copiado')).toBeNull();

    await user.press(screen.getByRole('button', { name: 'Copiar ID' }));

    expect(alCopiarId).toHaveBeenCalledWith(ID);
    expect(await screen.findByText('ID copiado')).toBeTruthy();
  });

  test('si no se pudo copiar, no dice "ID copiado" ni muestra errores', async () => {
    const alCopiarId = jest.fn().mockRejectedValue(new Error('sin portapapeles'));
    await render(ajustes({ consentimiento: 'aceptado', id: ID, alCopiarId }));

    await user.press(screen.getByRole('button', { name: 'Copiar ID' }));

    expect(screen.queryByText('ID copiado')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('si cambia el ID, vuelve a desaparecer el aviso "ID copiado"', async () => {
    const { rerender } = await render(ajustes({ consentimiento: 'aceptado', id: ID }));
    await user.press(screen.getByRole('button', { name: 'Copiar ID' }));
    await screen.findByText('ID copiado');

    await rerender(
      ajustes({ consentimiento: 'aceptado', id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d' }),
    );

    expect(screen.queryByText('ID copiado')).toBeNull();
  });
});
