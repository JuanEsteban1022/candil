// El inicio ofrece un botón de ajustes en la cabecera (HU-006 R8).

import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { PantallaInicio } from './PantallaInicio';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

describe('PantallaInicio · botón de ajustes', () => {
  test('con alAbrirAjustes muestra el botón y lo avisa al tocarlo', async () => {
    const alAbrirAjustes = jest.fn();
    await render(
      <PantallaInicio
        habito={HABITO}
        diasCumplidos={3}
        mensajeDeGracia={null}
        alEmpezarSesion={jest.fn()}
        alAbrirAjustes={alAbrirAjustes}
      />,
    );

    await userEvent.setup().press(screen.getByRole('button', { name: 'Ajustes' }));

    expect(alAbrirAjustes).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('icono-ajustes', { includeHiddenElements: true })).toBeTruthy();
  });

  test('sin alAbrirAjustes no hay botón', async () => {
    await render(
      <PantallaInicio
        habito={HABITO}
        diasCumplidos={3}
        mensajeDeGracia={null}
        alEmpezarSesion={jest.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Ajustes' })).toBeNull();
  });
});
