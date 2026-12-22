// Pantalla de consentimiento de RT-01 (R8 y R8b). Fuente: specs/RT-01/spec.md.
// Los textos exactos están aprobados en la spec: los tests no se cambian para que pasen.

import { render, screen, userEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { colores, familias } from '../../tema';
import { PantallaConsentimiento } from './PantallaConsentimiento';

const CUERPO =
  'Si aceptas, Candil enviará de forma anónima cuántos días cumples y en qué nivel, para saber si la app ayuda a mantener el hábito. No enviamos tu nombre, lo que eliges practicar, tu rutina, tu hora ni cómo te sientes. Puedes cambiarlo cuando quieras en Ajustes.';

const estiloDe = (nodo: { props: { style?: unknown } }) =>
  StyleSheet.flatten(nodo.props.style as never) as Record<string, unknown>;

describe('PantallaConsentimiento', () => {
  const user = userEvent.setup();

  test('Escenario: muestra la pregunta con los dos botones', async () => {
    await render(<PantallaConsentimiento alResponder={jest.fn()} />);

    expect(screen.getByText('Ayúdanos a mejorar Candil')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sí, ayudar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'No, gracias' })).toBeTruthy();
  });

  test('Escenario: el texto explica qué se envía, para qué, qué no y cómo cambiarlo (R8b)', async () => {
    await render(<PantallaConsentimiento alResponder={jest.fn()} />);

    expect(screen.getByText(CUERPO)).toBeTruthy();
  });

  test('"Sí, ayudar" responde "aceptado"', async () => {
    const alResponder = jest.fn();
    await render(<PantallaConsentimiento alResponder={alResponder} />);

    await user.press(screen.getByText('Sí, ayudar'));

    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith('aceptado');
  });

  test('"No, gracias" responde "rechazado"', async () => {
    const alResponder = jest.fn();
    await render(<PantallaConsentimiento alResponder={alResponder} />);

    await user.press(screen.getByText('No, gracias'));

    expect(alResponder).toHaveBeenCalledTimes(1);
    expect(alResponder).toHaveBeenCalledWith('rechazado');
  });

  test('rechazar es tan fácil como aceptar: los dos botones tienen la misma altura mínima', async () => {
    await render(<PantallaConsentimiento alResponder={jest.fn()} />);

    const si = estiloDe(screen.getByRole('button', { name: 'Sí, ayudar' }));
    const no = estiloDe(screen.getByRole('button', { name: 'No, gracias' }));

    expect(no.minHeight).toBe(si.minHeight);
    expect(no.minHeight).toBeGreaterThanOrEqual(44);
  });

  test('solo hay esas dos opciones y no hay forma de cerrar sin responder', async () => {
    await render(<PantallaConsentimiento alResponder={jest.fn()} />);

    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  test('usa el tema: título en serif, botón principal índigo y la vela de la marca', async () => {
    await render(<PantallaConsentimiento alResponder={jest.fn()} />);

    expect(estiloDe(screen.getByText('Ayúdanos a mejorar Candil')).fontFamily).toBe(
      familias.titulo,
    );
    expect(estiloDe(screen.getByRole('button', { name: 'Sí, ayudar' })).backgroundColor).toBe(
      colores.primary,
    );
    expect(screen.getByTestId('icono-vela', { includeHiddenElements: true })).toBeTruthy();
  });

  test('ningún texto presiona ni culpa', async () => {
    await render(<PantallaConsentimiento alResponder={jest.fn()} />);

    expect(
      screen.queryByText(/atrasad|racha|perdiste|culpa|debes|tienes que|obligatori/i),
    ).toBeNull();
  });
});
