// Integración de HU-006: Ajustes con el almacenamiento real (AsyncStorage simulado por su mock
// oficial) y el contenido de muestra real. Es el mismo cableado que usa la ruta de ajustes.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { semillaDeHabito } from '../../dominio/orden-del-contenido';
import { sincronizarRecordatorios } from '../../dominio/recordatorios';
import { crearContenidoDelDia } from '../../infraestructura/contenido';
import { BANCO_DE_MUESTRA } from '../../infraestructura/contenido-de-muestra';
import { RepositorioDiasCumplidosAsyncStorage } from '../../infraestructura/repositorio-dias-cumplidos-asyncstorage';
import { RepositorioHabitoAsyncStorage } from '../../infraestructura/repositorio-habito-asyncstorage';
import { ProgramadorEnMemoria } from '../../pruebas/programador-en-memoria';
import { Ajustes } from './Ajustes';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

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
  disciplina: 'Lectura de un Salmo',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

describe('HU-006 · integración con almacenamiento real', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('la hora queda guardada, los avisos usan la hora nueva y el contenido no cambia', async () => {
    const repositorioHabito = new RepositorioHabitoAsyncStorage();
    const repositorioDias = new RepositorioDiasCumplidosAsyncStorage();
    const programador = new ProgramadorEnMemoria('concedido');
    await repositorioHabito.guardar(HABITO);
    await repositorioDias.guardarSiNoExiste({ fecha: '2027-01-04', nivel: '1 minuto' });
    await sincronizarRecordatorios(
      {
        habito: HABITO,
        dias: await repositorioDias.obtenerTodos(),
        ahora: { fecha: '2027-01-05', hora: '06:00' },
      },
      { programador },
    );
    const leer = (habito: Habito) =>
      crearContenidoDelDia(BANCO_DE_MUESTRA, { modo: 'aleatorio', semilla: semillaDeHabito(habito) })(
        habito.disciplina,
        '1 minuto',
        2,
      ).texto;
    const textoAntes = leer(HABITO);

    await render(
      <Ajustes
        habito={HABITO}
        repositorioHabito={repositorioHabito}
        repositorioDias={repositorioDias}
        programador={programador}
        hoy={() => '2027-01-05'}
        horaActual={() => '06:00'}
        alVolver={jest.fn()}
      />,
    );
    const user = userEvent.setup();
    await user.press(screen.getByTestId('selector-hora'));
    await user.press(screen.getByText('Guardar'));
    await screen.findByText('07:30');

    const guardado = await repositorioHabito.obtener();
    expect(guardado).toEqual({ ...HABITO, hora: '07:30' });
    expect(new Set([...programador.pendientes.values()].map((a) => a.hora))).toEqual(
      new Set(['07:30']),
    );
    expect((await repositorioDias.obtenerTodos()).length).toBe(1);
    expect(leer(guardado as Habito)).toBe(textoAntes);
  });
});
