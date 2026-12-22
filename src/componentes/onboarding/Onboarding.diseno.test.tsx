// Rediseño del onboarding (R3): cabecera con la vela, tarjetas de disciplina, chips de ancla con
// íconos y botones del tema. Lo funcional lo cubre Onboarding.test.tsx (specs de HU-001).

import { render, screen, userEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { RepositorioHabito } from '../../dominio/configurar-habito';
import { colores, familias } from '../../tema';
import { Onboarding } from './Onboarding';

jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));

const estiloDe = (nodo: { props: { style?: unknown } }) =>
  StyleSheet.flatten(nodo.props.style as never) as Record<string, unknown>;

const repositorio: RepositorioHabito = { guardar: async () => undefined };

function onboarding() {
  return (
    <Onboarding
      repositorio={repositorio}
      hoy="2027-01-04"
      solicitarPermiso={jest.fn().mockResolvedValue(true)}
      alCompletar={jest.fn()}
    />
  );
}

describe('Onboarding · rediseño', () => {
  const user = userEvent.setup();

  async function irAlAncla() {
    await render(onboarding());
    await user.press(screen.getByText('Oración guiada'));
    await user.press(screen.getByText('Continuar'));
  }

  test('todas las pantallas llevan la cabecera con la vela y "Candil"', async () => {
    await render(onboarding());

    expect(screen.getByText('Candil')).toBeTruthy();
    expect(screen.getByTestId('icono-vela', { includeHiddenElements: true })).toBeTruthy();
  });

  test('el primer paso da la bienvenida sin culpa y sin cuentas', async () => {
    await render(onboarding());

    expect(estiloDe(screen.getByText('Un paso pequeño cada día, sin culpa')).fontFamily).toBe(
      familias.titulo,
    );
    expect(
      screen.getByText(
        'Sin cuentas ni rachas que castigan. Todo se guarda solo en tu teléfono.',
      ),
    ).toBeTruthy();
    expect(screen.getByText('Esta será tu habitual')).toBeTruthy();
    expect(screen.queryByText('Solo una a la vez')).toBeNull();
  });

  test('las disciplinas son tarjetas con ícono y descripción, y marcan la elegida', async () => {
    await render(onboarding());

    expect(screen.getByText('Oración breve de 15 s, 1 min o 5 min.')).toBeTruthy();
    expect(screen.getByText('Una lectura breve para centrar tu mente.')).toBeTruthy();
    expect(screen.getByTestId('icono-meditacion', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId('icono-libro', { includeHiddenElements: true })).toBeTruthy();

    await user.press(screen.getByText('Lectura de un Salmo'));

    const [oracion, salmo] = screen.getAllByRole('radio');
    expect(oracion.props.accessibilityState.selected).toBe(false);
    expect(salmo.props.accessibilityState.selected).toBe(true);
    expect(estiloDe(salmo).backgroundColor).toBe(colores.secondaryContainer);
  });

  test('el botón "Continuar" es el del tema (índigo)', async () => {
    await render(onboarding());

    expect(estiloDe(screen.getByRole('button', { name: 'Continuar' })).backgroundColor).toBe(
      colores.primary,
    );
  });

  test('el error de validación va en el color de error del tema', async () => {
    await render(onboarding());

    await user.press(screen.getByText('Continuar'));

    const error = screen.getByText('Elige una disciplina para empezar');
    expect(estiloDe(error).color).toBe(colores.error);
  });

  test('las anclas son chips con ícono, y "Otro..." sigue entre ellas', async () => {
    await irAlAncla();

    expect(screen.getAllByRole('radio')).toHaveLength(5);
    for (const icono of ['cafe', 'diente', 'casa', 'noche', 'lapiz']) {
      expect(screen.getByTestId(`icono-${icono}`, { includeHiddenElements: true })).toBeTruthy();
    }
    expect(screen.getByText('Otro...')).toBeTruthy();
  });

  test('al elegir una ancla, su chip se marca en verde', async () => {
    await irAlAncla();

    await user.press(screen.getByText('Antes de dormir'));

    const elegidas = screen
      .getAllByRole('radio')
      .filter((chip) => chip.props.accessibilityState.selected);
    expect(elegidas).toHaveLength(1);
    expect(estiloDe(elegidas[0]).backgroundColor).toBe(colores.secondaryContainer);
  });

  test('"Otro..." abre el campo de texto con el contador en monoespaciada', async () => {
    await irAlAncla();

    await user.press(screen.getByText('Otro...'));

    expect(estiloDe(screen.getByLabelText('Tu rutina')).borderColor).toBe(colores.outlineVariant);
    expect(estiloDe(screen.getByText('0/60')).fontFamily).toBe(familias.mono);
  });

  test('el aviso previo al permiso muestra el recordatorio con "Ahora no" como botón de texto', async () => {
    await irAlAncla();
    await user.press(screen.getByText('Antes de dormir'));
    await user.press(screen.getByText('Continuar'));
    await user.press(screen.getByText('Confirmar'));

    expect(screen.getByTestId('icono-campana', { includeHiddenElements: true })).toBeTruthy();
    expect(
      estiloDe(screen.getByRole('button', { name: 'Ahora no' })).backgroundColor,
    ).toBe('transparent');
  });
});
