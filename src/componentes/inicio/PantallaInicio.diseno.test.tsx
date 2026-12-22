// Rediseño del inicio (R3): cabecera con la vela, anillo en verde, conteo en monoespaciada y
// disciplina en serif. Lo funcional (textos y botón) lo cubren PantallaInicio.test.tsx y las specs.

import { render, screen } from '@testing-library/react-native';
import { StyleSheet, processColor } from 'react-native';

import type { Habito } from '../../dominio/configurar-habito';
import { colores, familias } from '../../tema';
import { PantallaInicio } from './PantallaInicio';

const HABITO: Habito = {
  disciplina: 'Oración guiada',
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
};

const estiloDe = (nodo: { props: { style?: unknown } }) =>
  StyleSheet.flatten(nodo.props.style as never) as Record<string, unknown>;

function pantalla(dias = 12) {
  return (
    <PantallaInicio
      habito={HABITO}
      diasCumplidos={dias}
      mensajeDeGracia={null}
      alEmpezarSesion={jest.fn()}
    />
  );
}

describe('PantallaInicio · rediseño', () => {
  test('la cabecera muestra la vela y "Hoy"', async () => {
    await render(pantalla());

    expect(screen.getByText('Hoy')).toBeTruthy();
    expect(screen.getByTestId('icono-vela', { includeHiddenElements: true })).toBeTruthy();
  });

  test('el anillo va en verde sobre una pista clara, con colores del tema', async () => {
    await render(pantalla());

    expect(screen.getByTestId('arco-progreso').props.stroke.payload).toBe(
      processColor(colores.secondary),
    );
    expect(screen.getByTestId('pista-anillo').props.stroke.payload).toBe(
      processColor(colores.surfaceContainerHighest),
    );
  });

  test('el conteo "N / 66 días" va dentro del anillo, en monoespaciada', async () => {
    await render(pantalla(12));

    expect(estiloDe(screen.getByText('12 / 66 días')).fontFamily).toBe(familias.mono);
  });

  test('el porcentaje del anillo usa la serif de los títulos', async () => {
    await render(pantalla(12));

    expect(estiloDe(screen.getByText('18 %')).fontFamily).toBe(familias.titulo);
  });

  test('la disciplina va en serif y el ancla en una píldora con su hora', async () => {
    await render(pantalla());

    expect(estiloDe(screen.getByText('Oración guiada')).fontFamily).toBe(familias.titulo);
    expect(screen.getByText('Después de preparar el café · 06:50')).toBeTruthy();
  });

  test('el botón de la sesión usa el botón del tema (índigo)', async () => {
    await render(pantalla());

    const boton = screen.getByRole('button', { name: 'Hacer mi sesión de hoy' });
    expect(estiloDe(boton).backgroundColor).toBe(colores.primary);
  });
});
