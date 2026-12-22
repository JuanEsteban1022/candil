// Pantalla de Ajustes de HU-006: cambiar la hora del recordatorio.
// Fuente: specs/HU-006/spec.md. Los tests salen de la spec: no se cambian para que pasen.

import { render, screen, userEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { Habito, RepositorioHabito } from '../../dominio/configurar-habito';
import type { DiaCumplido, RepositorioDiasCumplidos } from '../../dominio/dias-cumplidos';
import { sincronizarRecordatorios } from '../../dominio/recordatorios';
import { ProgramadorEnMemoria } from '../../pruebas/programador-en-memoria';
import { colores, familias } from '../../tema';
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
  puerta: Promise<void> | null = null; // si existe, el guardado espera a que se abra

  async guardar(habito: Habito) {
    await this.puerta;
    if (this.falla) {
      throw new Error('almacenamiento lleno');
    }
    this.guardado = habito;
    this.guardados += 1;
  }
}

function repoDias(dias: DiaCumplido[] | 'falla' = []): RepositorioDiasCumplidos {
  return {
    obtenerTodos: async () => {
      if (dias === 'falla') {
        throw new Error('sin lectura');
      }
      return dias;
    },
    guardarSiNoExiste: async (dia) => ({ dia, creado: true, total: 1 }),
    guardarEmocionSiNoHay: async () => null,
  };
}

async function conAvisos(programador: ProgramadorEnMemoria) {
  await sincronizarRecordatorios(
    { habito: HABITO, dias: [], ahora: { fecha: '2027-01-05', hora: '06:00' } },
    { programador },
  );
  programador.llamadas.length = 0;
}

function ajustes(o: {
  repositorioHabito?: RepoHabito;
  repositorioDias?: RepositorioDiasCumplidos;
  programador?: ProgramadorEnMemoria;
  alVolver?: () => void;
}) {
  return (
    <Ajustes
      habito={HABITO}
      repositorioHabito={o.repositorioHabito ?? new RepoHabito()}
      repositorioDias={o.repositorioDias ?? repoDias()}
      programador={o.programador ?? new ProgramadorEnMemoria('concedido')}
      hoy={() => '2027-01-05'}
      horaActual={() => '06:00'}
      alVolver={o.alVolver ?? jest.fn()}
    />
  );
}

const horasDe = (programador: ProgramadorEnMemoria) =>
  new Set([...programador.pendientes.values()].map((a) => a.hora));

describe('HU-006 · Ajustes', () => {
  const user = userEvent.setup();

  test('muestra el título, la hora guardada, el selector y "Guardar"', async () => {
    await render(ajustes({}));

    expect(screen.getByText('Ajustes')).toBeTruthy();
    expect(screen.getByText('Hora del recordatorio')).toBeTruthy();
    expect(screen.getByText('06:50')).toBeTruthy();
    expect(screen.getByTestId('selector-hora')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeTruthy();
  });

  test('Escenario: cambia la hora, la muestra guardada y reprograma los avisos', async () => {
    const repositorioHabito = new RepoHabito();
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisos(programador);
    await render(ajustes({ repositorioHabito, programador }));

    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));

    expect(await screen.findByText('07:30')).toBeTruthy();
    expect(screen.queryByText('06:50')).toBeNull();
    expect(repositorioHabito.guardado.hora).toBe('07:30');
    expect(programador.pendientes.size).toBe(31);
    expect(horasDe(programador)).toEqual(new Set(['07:30']));
  });

  test('R9: tras guardar no hay mensaje de éxito y la pantalla sigue en Ajustes', async () => {
    const alVolver = jest.fn();
    await render(ajustes({ alVolver }));

    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));

    await screen.findByText('07:30');
    expect(screen.queryByText(/guardad|listo|éxito|actualizad|cambiad/i)).toBeNull();
    expect(screen.getByText('Ajustes')).toBeTruthy();
    expect(alVolver).not.toHaveBeenCalled();
  });

  test('elegir una hora no cambia la hora guardada hasta tocar "Guardar" (R8)', async () => {
    await render(ajustes({}));

    await user.press(screen.getByTestId('selector-hora'));

    expect(screen.getByText('06:50')).toBeTruthy();
    expect(screen.queryByText('07:30')).toBeNull();
  });

  test('Escenario: salir sin guardar no cambia la hora ni los avisos (R8)', async () => {
    const repositorioHabito = new RepoHabito();
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisos(programador);
    const alVolver = jest.fn();
    await render(ajustes({ repositorioHabito, programador, alVolver }));

    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByRole('button', { name: 'Volver' }));

    expect(alVolver).toHaveBeenCalledTimes(1);
    expect(repositorioHabito.guardados).toBe(0);
    expect(programador.llamadas).toEqual([]);
    expect(horasDe(programador)).toEqual(new Set(['06:50']));
  });

  test('Escenario: elegir la misma hora no da error ni cambia nada (R3)', async () => {
    const repositorioHabito = new RepoHabito();
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisos(programador);
    await render(ajustes({ repositorioHabito, programador }));

    await user.press(screen.getByText('Guardar'));

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('06:50')).toBeTruthy();
    expect(repositorioHabito.guardados).toBe(0);
    expect(programador.llamadas).toEqual([]);
  });

  test('Escenario: si no se puede guardar, muestra el mensaje y conserva la hora y los avisos (R4)', async () => {
    const repositorioHabito = new RepoHabito();
    repositorioHabito.falla = true;
    const programador = new ProgramadorEnMemoria('concedido');
    await conAvisos(programador);
    await render(ajustes({ repositorioHabito, programador }));

    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));

    const error = await screen.findByText('No pudimos guardar tu configuración. Inténtalo de nuevo');
    expect(estiloDe(error).color).toBe(colores.error);
    expect(screen.getByText('06:50')).toBeTruthy();
    expect(horasDe(programador)).toEqual(new Set(['06:50']));
  });

  test('el error desaparece al elegir otra hora', async () => {
    const repositorioHabito = new RepoHabito();
    repositorioHabito.falla = true;
    await render(ajustes({ repositorioHabito }));
    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));
    await screen.findByRole('alert');

    await user.press(screen.getByTestId('selector-hora'));

    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('Escenario: si falla la reprogramación no hay error y la hora queda guardada (R7)', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    programador.programar = async () => {
      throw new Error('el sistema no pudo programar');
    };
    const repositorioHabito = new RepoHabito();
    await render(ajustes({ repositorioHabito, programador }));

    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));

    expect(await screen.findByText('07:30')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(repositorioHabito.guardado.hora).toBe('07:30');
  });

  test('R7: si no se pueden leer los días, guarda y no reprograma nada', async () => {
    const programador = new ProgramadorEnMemoria('concedido');
    const repositorioHabito = new RepoHabito();
    await render(ajustes({ repositorioHabito, programador, repositorioDias: repoDias('falla') }));

    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));

    expect(await screen.findByText('07:30')).toBeTruthy();
    expect(repositorioHabito.guardado.hora).toBe('07:30');
    expect(programador.llamadas).toEqual([]);
  });

  test('un segundo toque en "Guardar" mientras se guarda no vuelve a guardar', async () => {
    const repositorioHabito = new RepoHabito();
    let abrir: () => void = () => undefined;
    repositorioHabito.puerta = new Promise<void>((resolver) => {
      abrir = resolver;
    });
    await render(ajustes({ repositorioHabito }));
    await user.press(screen.getByTestId('selector-hora'));

    await user.press(screen.getByText('Guardar'));
    await user.press(screen.getByText('Guardar'));
    abrir();

    await screen.findByText('07:30');
    expect(repositorioHabito.guardados).toBe(1);
  });

  test('usa el tema: hora en monoespaciada y "Guardar" índigo', async () => {
    await render(ajustes({}));

    expect(estiloDe(screen.getByText('06:50')).fontFamily).toBe(familias.mono);
    expect(estiloDe(screen.getByRole('button', { name: 'Guardar' })).backgroundColor).toBe(
      colores.primary,
    );
    expect(estiloDe(screen.getByText('Ajustes')).fontFamily).toBe(familias.titulo);
  });

  test('R10: ningún texto culpa ni habla de atrasos', async () => {
    await render(ajustes({}));

    expect(screen.queryByText(/tard|atrasad|racha|perdiste|culpa/i)).toBeNull();
  });
});
