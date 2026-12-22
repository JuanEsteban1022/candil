// Sección "Disciplina habitual" de Ajustes (HU-007, parte a). Fuente: specs/HU-007/spec.md (R2 a R5).

import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { Habito, RepositorioHabito } from '../../dominio/configurar-habito';
import { sincronizarRecordatorios } from '../../dominio/recordatorios';
import { ProgramadorEnMemoria } from '../../pruebas/programador-en-memoria';
import { colores } from '../../tema';
import { Ajustes } from './Ajustes';

// Simula el selector nativo de hora: al tocarlo elige las 07:30.
jest.mock('@react-native-community/datetimepicker', () => {
  const React = jest.requireActual('react');
  const { Pressable, Text } = jest.requireActual('react-native');
  const Selector = ({ onChange }: { onChange: (e: unknown, d: Date) => void }) =>
    React.createElement(
      Pressable,
      {
        testID: 'selector-hora',
        onPress: () => onChange({ type: 'set' }, new Date(2027, 0, 5, 7, 30)),
      },
      React.createElement(Text, null, 'elegir-hora'),
    );
  return { __esModule: true, default: Selector, DateTimePickerAndroid: { open: jest.fn() } };
});

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const estiloDe = (nodo: { props: { style?: unknown } }) =>
  StyleSheet.flatten(nodo.props.style as never) as Record<string, unknown>;

class RepoHabito implements RepositorioHabito {
  guardado: Habito = HABITO;
  guardados = 0;
  falla = false;
  puerta: Promise<void> | null = null;

  async guardar(habito: Habito) {
    await this.puerta;
    if (this.falla) {
      throw new Error('almacenamiento lleno');
    }
    this.guardado = habito;
    this.guardados += 1;
  }
}

function ajustes(o: { repositorioHabito?: RepoHabito; programador?: ProgramadorEnMemoria } = {}) {
  return (
    <Ajustes
      habito={HABITO}
      repositorioHabito={o.repositorioHabito ?? new RepoHabito()}
      repositorioDias={{
        obtenerTodos: async () => [],
        guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: 1 }),
        guardarEmocionSiNoHay: async () => null,
      }}
      programador={o.programador ?? new ProgramadorEnMemoria('concedido')}
      hoy={() => '2027-01-05'}
      horaActual={() => '06:00'}
      alVolver={jest.fn()}
    />
  );
}

const opcion = (nombre: string) => screen.getByRole('radio', { name: new RegExp(nombre) });
const marcada = (nombre: string) => opcion(nombre).props.accessibilityState.selected === true;

describe('HU-007 · Ajustes · Disciplina habitual', () => {
  const user = userEvent.setup();

  test('muestra la sección con las dos opciones y la habitual marcada', async () => {
    await render(ajustes());

    expect(screen.getByText('Disciplina habitual')).toBeTruthy();
    expect(marcada('Oración guiada')).toBe(true);
    expect(marcada('Lectura de un Salmo')).toBe(false);
    expect(estiloDe(opcion('Oración guiada')).backgroundColor).toBe(colores.secondaryContainer);
  });

  test('Escenario: tocar la otra la guarda al instante y la marca (R2)', async () => {
    const repositorioHabito = new RepoHabito();
    await render(ajustes({ repositorioHabito }));

    await user.press(opcion('Lectura de un Salmo'));

    await waitFor(() => expect(marcada('Lectura de un Salmo')).toBe(true));
    expect(marcada('Oración guiada')).toBe(false);
    expect(repositorioHabito.guardado).toEqual({ ...HABITO, disciplina: 'Lectura de un Salmo' });
  });

  test('no hay botón para guardar la disciplina: solo el "Guardar" de la hora', async () => {
    await render(ajustes());

    expect(screen.getAllByRole('button', { name: 'Guardar' })).toHaveLength(1);
  });

  test('Escenario: cambiar la habitual no toca los avisos (R3)', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    await sincronizarRecordatorios(
      { habito: HABITO, dias: [], ahora: { fecha: '2027-01-05', hora: '06:00' } },
      { programador },
    );
    programador.llamadas.length = 0;
    await render(ajustes({ programador }));

    await user.press(opcion('Lectura de un Salmo'));
    await waitFor(() => expect(marcada('Lectura de un Salmo')).toBe(true));

    expect(programador.llamadas).toEqual([]);
    expect(programador.pendientes.size).toBe(31);
  });

  test('Escenario: elegir la que ya es la habitual no hace nada ni da error', async () => {
    const repositorioHabito = new RepoHabito();
    await render(ajustes({ repositorioHabito }));

    await user.press(opcion('Oración guiada'));

    expect(repositorioHabito.guardados).toBe(0);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(marcada('Oración guiada')).toBe(true);
  });

  test('Escenario: si no se puede guardar, muestra el mensaje y la marca vuelve a la guardada (R4)', async () => {
    const repositorioHabito = new RepoHabito();
    repositorioHabito.falla = true;
    await render(ajustes({ repositorioHabito }));

    await user.press(opcion('Lectura de un Salmo'));

    const error = await screen.findByText(
      'No pudimos guardar tu configuración. Inténtalo de nuevo',
    );
    expect(estiloDe(error).color).toBe(colores.error);
    expect(marcada('Oración guiada')).toBe(true);
    expect(marcada('Lectura de un Salmo')).toBe(false);
  });

  test('el error desaparece al volver a intentarlo con éxito', async () => {
    const repositorioHabito = new RepoHabito();
    repositorioHabito.falla = true;
    await render(ajustes({ repositorioHabito }));
    await user.press(opcion('Lectura de un Salmo'));
    await screen.findByRole('alert');

    repositorioHabito.falla = false;
    await user.press(opcion('Lectura de un Salmo'));

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(marcada('Lectura de un Salmo')).toBe(true);
  });

  test('R5: tras cambiar la disciplina, guardar la hora conserva la disciplina nueva', async () => {
    const repositorioHabito = new RepoHabito();
    await render(ajustes({ repositorioHabito }));
    await user.press(opcion('Lectura de un Salmo'));
    await waitFor(() => expect(marcada('Lectura de un Salmo')).toBe(true));

    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));

    await screen.findByText('07:30');
    expect(repositorioHabito.guardado).toEqual({
      ...HABITO,
      disciplina: 'Lectura de un Salmo',
      hora: '07:30',
    });
  });

  test('R5: tras cambiar la hora, cambiar la disciplina conserva la hora nueva', async () => {
    const repositorioHabito = new RepoHabito();
    await render(ajustes({ repositorioHabito }));
    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));
    await screen.findByText('07:30');

    await user.press(opcion('Lectura de un Salmo'));

    await waitFor(() => expect(marcada('Lectura de un Salmo')).toBe(true));
    expect(repositorioHabito.guardado).toEqual({
      ...HABITO,
      disciplina: 'Lectura de un Salmo',
      hora: '07:30',
    });
  });

  test('R5: mientras se guarda un cambio, otro cambio de Ajustes se ignora', async () => {
    const repositorioHabito = new RepoHabito();
    let abrir: () => void = () => undefined;
    repositorioHabito.puerta = new Promise<void>((resolver) => {
      abrir = resolver;
    });
    await render(ajustes({ repositorioHabito }));

    await user.press(opcion('Lectura de un Salmo')); // queda guardándose
    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar')); // se ignora mientras se guarda lo anterior
    abrir();

    await waitFor(() => expect(marcada('Lectura de un Salmo')).toBe(true));
    expect(repositorioHabito.guardados).toBe(1);
    expect(repositorioHabito.guardado.hora).toBe('06:50');
  });

  test('un doble toque en la misma opción guarda una sola vez', async () => {
    const repositorioHabito = new RepoHabito();
    let abrir: () => void = () => undefined;
    repositorioHabito.puerta = new Promise<void>((resolver) => {
      abrir = resolver;
    });
    await render(ajustes({ repositorioHabito }));

    await user.press(opcion('Lectura de un Salmo'));
    await user.press(opcion('Lectura de un Salmo'));
    abrir();

    await waitFor(() => expect(marcada('Lectura de un Salmo')).toBe(true));
    expect(repositorioHabito.guardados).toBe(1);
  });

  test('R10 de HU-006: ningún texto de la sección culpa ni habla de atrasos', async () => {
    await render(ajustes());

    expect(screen.queryByText(/tard|atrasad|racha|perdiste|culpa/i)).toBeNull();
  });
});
