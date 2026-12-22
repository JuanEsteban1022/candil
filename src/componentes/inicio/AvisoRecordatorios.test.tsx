// Tarjeta de recordatorio del inicio (HU-004, R8 a R10). Fuente: specs/HU-004/spec.md.
// Los tests salen de la spec: no se cambian para que pasen.

import { render, screen, userEvent } from '@testing-library/react-native';

import { AvisoRecordatorios, estadoDelAviso } from './AvisoRecordatorios';

function aviso(
  estado: 'ninguno' | 'oferta' | 'ajustes',
  opciones: { hora?: string; alActivar?: () => void; alAbrirAjustes?: () => void } = {},
) {
  return (
    <AvisoRecordatorios
      estado={estado}
      hora={opciones.hora ?? '06:50'}
      alActivar={opciones.alActivar ?? jest.fn()}
      alAbrirAjustes={opciones.alAbrirAjustes ?? jest.fn()}
    />
  );
}

describe('estadoDelAviso (R8 y R9)', () => {
  test('concedido: no se muestra nada', () => {
    expect(estadoDelAviso('concedido')).toBe('ninguno');
  });

  test('sin preguntar (o tras "Ahora no"): se ofrece activar el recordatorio', () => {
    expect(estadoDelAviso('sin-preguntar')).toBe('oferta');
  });

  test('denegado: se lleva a los ajustes', () => {
    expect(estadoDelAviso('denegado')).toBe('ajustes');
  });
});

describe('AvisoRecordatorios', () => {
  const user = userEvent.setup();

  test('sin estado no muestra nada', async () => {
    await render(aviso('ninguno'));

    expect(screen.queryByText(/recordatorio/i)).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  test('Escenario: la oferta muestra la pregunta, la hora y el botón para activar', async () => {
    await render(aviso('oferta', { hora: '06:50' }));

    expect(screen.getByText('¿Quieres un recordatorio?')).toBeTruthy();
    expect(screen.getByText('Te avisaremos a las 06:50, sin insistir.')).toBeTruthy();
    expect(screen.getByText('Activar recordatorio')).toBeTruthy();
    expect(screen.queryByText('Abrir ajustes')).toBeNull();
  });

  test('la oferta usa la hora del ancla configurada', async () => {
    await render(aviso('oferta', { hora: '22:30' }));

    expect(screen.getByText('Te avisaremos a las 22:30, sin insistir.')).toBeTruthy();
  });

  test('Escenario: al tocar "Activar recordatorio" se avisa a quien lo gestiona', async () => {
    const alActivar = jest.fn();
    await render(aviso('oferta', { alActivar }));

    await user.press(screen.getByText('Activar recordatorio'));

    expect(alActivar).toHaveBeenCalledTimes(1);
  });

  test('Escenario: con el permiso denegado muestra el aviso y el botón de ajustes', async () => {
    await render(aviso('ajustes'));

    expect(screen.getByText('Activa las notificaciones para recibir tu recordatorio')).toBeTruthy();
    expect(screen.getByText('Abrir ajustes')).toBeTruthy();
    expect(screen.queryByText('Activar recordatorio')).toBeNull();
  });

  test('al tocar "Abrir ajustes" se avisa a quien lo gestiona', async () => {
    const alAbrirAjustes = jest.fn();
    await render(aviso('ajustes', { alAbrirAjustes }));

    await user.press(screen.getByText('Abrir ajustes'));

    expect(alAbrirAjustes).toHaveBeenCalledTimes(1);
  });

  test('R9: la tarjeta no se puede descartar: solo tiene su botón de acción', async () => {
    const { rerender } = await render(aviso('oferta'));
    expect(screen.getAllByRole('button')).toHaveLength(1);

    await rerender(aviso('ajustes'));

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByText(/cerrar|descartar|ahora no|omitir/i)).toBeNull();
  });

  test('R7: ningún texto de la tarjeta culpa ni presiona', async () => {
    const { rerender } = await render(aviso('oferta'));
    const textoOferta = screen.getByText(/Te avisaremos/).props.children;
    await rerender(aviso('ajustes'));

    for (const texto of [String(textoOferta), 'Activa las notificaciones para recibir tu recordatorio']) {
      expect(texto).not.toMatch(/atrasad|racha|perdiste|fallaste|culpa|debes|tienes que/i);
    }
  });
});
