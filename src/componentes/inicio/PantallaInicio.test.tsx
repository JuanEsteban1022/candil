// Pantalla inicial (R10 de HU-001 y R17 de HU-002). Fuente: specs/HU-001 y specs/HU-002.
// El anillo real y el mensaje de gracia llegan con HU-005: aquí solo se muestran los días
// cumplidos y su porcentaje, y el acceso a la sesión del día.

import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { PantallaInicio } from './PantallaInicio';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

describe('PantallaInicio', () => {
  const user = userEvent.setup();

  test('Regla R10: con 0 días cumplidos muestra el día 1 de 66 con el anillo en 0 %', async () => {
    await render(
      <PantallaInicio habito={HABITO} diasCumplidos={0} alEmpezarSesion={jest.fn()} />,
    );

    expect(screen.getByText('Día 1 de 66')).toBeTruthy();
    expect(screen.getByText('0 %')).toBeTruthy();
  });

  test('muestra la disciplina, el ancla y la hora configuradas', async () => {
    await render(
      <PantallaInicio habito={HABITO} diasCumplidos={0} alEmpezarSesion={jest.fn()} />,
    );

    expect(screen.getByText('Oración guiada')).toBeTruthy();
    expect(screen.getByText('Después de preparar el café · 06:50')).toBeTruthy();
  });

  test.each([
    [1, '1 de 66 días cumplidos', '2 %'],
    [3, '3 de 66 días cumplidos', '5 %'],
    [33, '33 de 66 días cumplidos', '50 %'],
    [66, '66 de 66 días cumplidos', '100 %'],
  ])(
    'Regla R17: con %i días cumplidos muestra "%s" y el %s',
    async (diasCumplidos, texto, porcentaje) => {
      await render(
        <PantallaInicio
          habito={HABITO}
          diasCumplidos={diasCumplidos}
          alEmpezarSesion={jest.fn()}
        />,
      );

      expect(screen.getByText(texto)).toBeTruthy();
      expect(screen.getByText(porcentaje)).toBeTruthy();
      expect(screen.queryByText('Día 1 de 66')).toBeNull();
    },
  );

  test('Regla R17: el botón "Hacer mi sesión de hoy" lleva a la sesión', async () => {
    const alEmpezarSesion = jest.fn();
    await render(
      <PantallaInicio habito={HABITO} diasCumplidos={0} alEmpezarSesion={alEmpezarSesion} />,
    );

    await user.press(screen.getByText('Hacer mi sesión de hoy'));

    expect(alEmpezarSesion).toHaveBeenCalledTimes(1);
  });

  test('no muestra mensajes de culpa ni de días atrasados', async () => {
    await render(
      <PantallaInicio habito={HABITO} diasCumplidos={2} alEmpezarSesion={jest.fn()} />,
    );

    expect(screen.queryByText(/atrasad|perdiste|racha|fallo/i)).toBeNull();
  });
});
