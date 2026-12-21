// Pantalla inicial tras el onboarding (R10 de specs/HU-001/spec.md).
// El anillo real y la sesión diaria llegan con HU-005 y HU-002.

import { render, screen } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { PantallaInicio } from './PantallaInicio';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

describe('PantallaInicio', () => {
  test('Regla R10: muestra el día 1 de 66 con el anillo de constancia en 0 %', async () => {
    await render(<PantallaInicio habito={HABITO} />);

    expect(screen.getByText('Día 1 de 66')).toBeTruthy();
    expect(screen.getByText('0 %')).toBeTruthy();
  });

  test('muestra la disciplina, el ancla y la hora configuradas', async () => {
    await render(<PantallaInicio habito={HABITO} />);

    expect(screen.getByText('Oración guiada')).toBeTruthy();
    expect(screen.getByText('Después de preparar el café · 06:50')).toBeTruthy();
  });
});
