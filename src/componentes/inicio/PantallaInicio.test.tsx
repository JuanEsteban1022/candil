// Pantalla inicial (R10 de HU-001, R17 de HU-002 y R4, R5, R7 y R8 de HU-005).
// Fuente: specs/HU-001, specs/HU-002 y specs/HU-005. Los tests salen de la spec.

import { render, screen, userEvent } from '@testing-library/react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { PantallaInicio } from './PantallaInicio';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const GRACIA = 'Cada día cuenta. Empieza hoy con 15 segundos.';

function pantalla(diasCumplidos: number, mensajeDeGracia: string | null = null) {
  return (
    <PantallaInicio
      habito={HABITO}
      diasCumplidos={diasCumplidos}
      mensajeDeGracia={mensajeDeGracia}
      alEmpezarSesion={jest.fn()}
    />
  );
}

describe('PantallaInicio', () => {
  const user = userEvent.setup();

  test('Regla R10: con 0 días cumplidos muestra el día 1 de 66 con el anillo en 0 %', async () => {
    await render(pantalla(0));

    expect(screen.getByText('Día 1 de 66')).toBeTruthy();
    expect(screen.getByText('0 %')).toBeTruthy();
  });

  test('muestra la disciplina, el ancla y la hora configuradas', async () => {
    await render(pantalla(0));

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
      await render(pantalla(diasCumplidos));

      expect(screen.getByText(texto)).toBeTruthy();
      expect(screen.getByText(porcentaje)).toBeTruthy();
      expect(screen.queryByText('Día 1 de 66')).toBeNull();
    },
  );

  test('HU-005 R7: el progreso se dibuja con el anillo de constancia', async () => {
    await render(pantalla(33));

    const barra = screen.getByRole('progressbar', { name: '33 de 66 días cumplidos' });
    expect(barra.props.accessibilityValue).toEqual({ min: 0, max: 66, now: 33 });
    expect(screen.getByTestId('arco-progreso')).toBeTruthy();
  });

  test('Regla R17: el botón "Hacer mi sesión de hoy" lleva a la sesión', async () => {
    const alEmpezarSesion = jest.fn();
    await render(
      <PantallaInicio
        habito={HABITO}
        diasCumplidos={0}
        mensajeDeGracia={null}
        alEmpezarSesion={alEmpezarSesion}
      />,
    );

    await user.press(screen.getByText('Hacer mi sesión de hoy'));

    expect(alEmpezarSesion).toHaveBeenCalledTimes(1);
  });

  test('Escenario: tras fallar tres días, el mensaje es de gracia y el anillo no baja', async () => {
    await render(pantalla(2, GRACIA));

    expect(screen.getByText(GRACIA)).toBeTruthy();
    expect(screen.getByText('2 de 66 días cumplidos')).toBeTruthy();
    expect(screen.getByText('3 %')).toBeTruthy();
    expect(screen.getByText('Hacer mi sesión de hoy')).toBeTruthy();
  });

  test('Escenario: sin mensaje de gracia no se muestra ningún texto de ese tipo', async () => {
    await render(pantalla(2, null));

    expect(screen.queryByText(GRACIA)).toBeNull();
    expect(screen.queryByText(/Cada día cuenta/)).toBeNull();
  });

  test('Escenario: quien nunca hizo una sesión ve "Día 1 de 66", el anillo al 0 % y el mensaje', async () => {
    await render(pantalla(0, GRACIA));

    expect(screen.getByText('Día 1 de 66')).toBeTruthy();
    expect(screen.getByText('0 %')).toBeTruthy();
    expect(screen.getByText(GRACIA)).toBeTruthy();
  });

  test('Escenario: el anillo no se cierra incompleto ni anuncia un ciclo vencido', async () => {
    await render(pantalla(50));

    expect(screen.getByText('76 %')).toBeTruthy();
    expect(screen.getByText('50 de 66 días cumplidos')).toBeTruthy();
    expect(screen.queryByText(/vencid|fracaso|terminó el plazo/i)).toBeNull();
  });

  test('Escenario: la pantalla nunca muestra cuántos días faltaron ni lenguaje de culpa', async () => {
    await render(pantalla(2, GRACIA));

    expect(screen.queryByText(/atrasad|racha|perdiste|fallaste|culpa/i)).toBeNull();
    expect(screen.queryByText(/días? sin cumplir|llevas \d+ días sin/i)).toBeNull();
  });
});
