// Prueba de integración de HU-002 (b): la sesión con el almacenamiento real (AsyncStorage simulado
// por su mock oficial) y el contenido de muestra real en modo aleatorio. Es el mismo cableado que
// usa la ruta `src/app/sesion.tsx`. Cubre el escenario 11 de punta a punta.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { semillaDeHabito } from '../../dominio/orden-del-contenido';
import { crearContenidoDelDia } from '../../infraestructura/contenido';
import { BANCO_DE_MUESTRA } from '../../infraestructura/contenido-de-muestra';
import { RepositorioDiasCumplidosAsyncStorage } from '../../infraestructura/repositorio-dias-cumplidos-asyncstorage';
import { Sesion } from './Sesion';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);

const HABITO: Habito = {
  disciplina: 'Lectura de un Salmo',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const contenido = crearContenidoDelDia(BANCO_DE_MUESTRA, {
  modo: 'aleatorio',
  semilla: semillaDeHabito(HABITO),
});

// Cada "día" abre una sesión nueva, como al volver a entrar a la app.
async function abrirSesion(hoy: string) {
  const alVolver = jest.fn();
  await render(
    <Sesion
      habito={HABITO}
      repositorio={new RepositorioDiasCumplidosAsyncStorage()}
      contenido={contenido}
      hoy={() => hoy}
      alVolver={alVolver}
    />,
  );
}

describe('HU-002 (b) · Sesión con almacenamiento y contenido reales', () => {
  const user = userEvent.setup();

  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('cumplir un día lo guarda y, al volver a entrar, muestra el mismo texto que hizo', async () => {
    const texto1 = contenido(HABITO.disciplina, '1 minuto', 1).texto;
    await abrirSesion('2027-01-06');

    await user.press(await screen.findByText('1 minuto'));
    expect(screen.getByText(texto1)).toBeTruthy();
    await user.press(screen.getByText('Terminé'));
    expect(await screen.findByText('Día cumplido')).toBeTruthy();
    expect(screen.getByText('Llevas 1 de 66 días')).toBeTruthy();

    // Nueva sesión el mismo día, con el almacenamiento ya escrito.
    await abrirSesion('2027-01-06');
    expect(await screen.findByText('Ya cumpliste hoy')).toBeTruthy();
    expect(screen.getAllByText(texto1).length).toBeGreaterThan(0);
  });

  test('escenario 11: el texto de hoy no repite el de ayer', async () => {
    const ayer = contenido(HABITO.disciplina, '15 segundos', 1).texto;
    const hoy = contenido(HABITO.disciplina, '15 segundos', 2).texto;
    expect(hoy).not.toBe(ayer);

    await abrirSesion('2027-01-06');
    await user.press(await screen.findByText('15 segundos'));
    expect(screen.getByText(ayer)).toBeTruthy();
    await user.press(screen.getByText('Terminé'));
    expect(await screen.findByText('Día cumplido')).toBeTruthy();

    // Al día siguiente: 1 día cumplido, así que la posición es la 2.
    await abrirSesion('2027-01-07');
    await user.press(await screen.findByText('15 segundos'));
    expect(screen.getByText(hoy)).toBeTruthy();
  });

  test('el contenido sigue los días cumplidos: tras una semana sin entrar, retoma donde se quedó', async () => {
    await abrirSesion('2027-01-06');
    await user.press(await screen.findByText('15 segundos'));
    await user.press(screen.getByText('Terminé'));
    await screen.findByText('Día cumplido');

    await abrirSesion('2027-01-13'); // una semana después, con 1 día cumplido
    await user.press(await screen.findByText('15 segundos'));

    expect(
      screen.getByText(contenido(HABITO.disciplina, '15 segundos', 2).texto),
    ).toBeTruthy();
  });

  test('HU-003: la emoción se guarda en el día cumplido y al volver no se ofrece de nuevo', async () => {
    await abrirSesion('2027-01-06');
    await user.press(await screen.findByText('1 minuto'));
    await user.press(screen.getByText('Terminé'));
    await screen.findByText('Día cumplido');

    await user.press(screen.getByText('Agradecido'));
    expect(await screen.findByText('Gracias por este momento.')).toBeTruthy();

    // Lo guardado en el almacenamiento real conserva el día con su emoción.
    expect(await new RepositorioDiasCumplidosAsyncStorage().obtenerTodos()).toEqual([
      { fecha: '2027-01-06', nivel: '1 minuto', disciplina: 'Lectura de un Salmo', emocion: 'Agradecido' },
    ]);

    // Nueva sesión el mismo día: "Ya cumpliste hoy", sin volver a preguntar ni mostrar la emoción.
    await abrirSesion('2027-01-06');
    expect(await screen.findByText('Ya cumpliste hoy')).toBeTruthy();
    expect(screen.queryAllByText('¿Cómo te sientes?')).toHaveLength(0);
  });
});
