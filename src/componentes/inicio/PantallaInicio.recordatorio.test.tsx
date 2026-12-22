// La pantalla de inicio acoge la tarjeta de recordatorio (HU-004, R9) sin alterar el resto.

import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { PantallaInicio } from './PantallaInicio';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const GRACIA = 'Cada día cuenta. Empieza hoy con 15 segundos.';

describe('PantallaInicio con la tarjeta de recordatorio', () => {
  test('sin tarjeta, el inicio es el de siempre', async () => {
    await render(
      <PantallaInicio
        habito={HABITO}
        diasCumplidos={0}
        mensajeDeGracia={null}
        alEmpezarSesion={jest.fn()}
      />,
    );

    expect(screen.getByText('Hacer mi sesión de hoy')).toBeTruthy();
    expect(screen.queryByText('TARJETA-DE-PRUEBA')).toBeNull();
  });

  test('muestra la tarjeta que recibe, junto al botón de la sesión', async () => {
    await render(
      <PantallaInicio
        habito={HABITO}
        diasCumplidos={0}
        mensajeDeGracia={null}
        alEmpezarSesion={jest.fn()}
        avisoRecordatorios={<Text>TARJETA-DE-PRUEBA</Text>}
      />,
    );

    expect(screen.getByText('TARJETA-DE-PRUEBA')).toBeTruthy();
    expect(screen.getByText('Hacer mi sesión de hoy')).toBeTruthy();
  });

  test('convive con el mensaje de gracia y con el anillo', async () => {
    await render(
      <PantallaInicio
        habito={HABITO}
        diasCumplidos={2}
        mensajeDeGracia={GRACIA}
        alEmpezarSesion={jest.fn()}
        avisoRecordatorios={<Text>TARJETA-DE-PRUEBA</Text>}
      />,
    );

    expect(screen.getByText(GRACIA)).toBeTruthy();
    expect(screen.getByText('TARJETA-DE-PRUEBA')).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: '2 de 66 días cumplidos' })).toBeTruthy();
  });
});
