// Anillo de constancia de HU-005 (R1, R2, R7 y R9). Arco continuo con react-native-svg.
// Fuente: specs/HU-005/spec.md. Los tests salen de la spec: no se cambian para que pasen.

import { render, screen } from '@testing-library/react-native';

import { geometriaDelAnillo } from './geometria-anillo';
import { AnilloConstancia } from './AnilloConstancia';

const { circunferencia } = geometriaDelAnillo(160, 12);

// react-native-svg representa un desplazamiento de 0 como `null` (sin desplazamiento).
const desplazamientoDelArcoRenderizado = (): number =>
  screen.getByTestId('arco-progreso').props.strokeDashoffset ?? 0;

describe('AnilloConstancia', () => {
  test.each([
    [0, '0 %'],
    [2, '3 %'],
    [33, '50 %'],
    [50, '76 %'],
    [66, '100 %'],
  ])('R1: con %i días cumplidos el centro muestra %s', async (dias, texto) => {
    await render(<AnilloConstancia diasCumplidos={dias} />);

    expect(screen.getByText(texto)).toBeTruthy();
  });

  test('Escenario: el anillo refleja los días cumplidos (33 de 66 = la mitad del arco)', async () => {
    await render(<AnilloConstancia diasCumplidos={33} />);

    const arco = screen.getByTestId('arco-progreso');
    expect(arco.props.strokeDashoffset).toBeCloseTo(circunferencia / 2, 6);
  });

  test('con 0 días el arco está vacío', async () => {
    await render(<AnilloConstancia diasCumplidos={0} />);

    expect(screen.getByTestId('arco-progreso').props.strokeDashoffset).toBeCloseTo(
      circunferencia,
      6,
    );
  });

  test('Escenario: el día 66 cumplido completa el anillo', async () => {
    await render(<AnilloConstancia diasCumplidos={66} />);

    expect(desplazamientoDelArcoRenderizado()).toBeCloseTo(0, 6);
  });

  test('R9: con más de 66 días el anillo no pasa del 100 %', async () => {
    await render(<AnilloConstancia diasCumplidos={70} />);

    expect(screen.getByText('100 %')).toBeTruthy();
    expect(desplazamientoDelArcoRenderizado()).toBeCloseTo(0, 6);
  });

  test('R7: es accesible como barra de progreso de 0 a 66 con su etiqueta', async () => {
    await render(<AnilloConstancia diasCumplidos={33} />);

    const barra = screen.getByRole('progressbar', { name: '33 de 66 días cumplidos' });
    expect(barra.props.accessibilityValue).toEqual({ min: 0, max: 66, now: 33 });
  });

  test('R7: la barra de accesibilidad no pasa de 66 aunque haya más días', async () => {
    await render(<AnilloConstancia diasCumplidos={70} />);

    const barra = screen.getByRole('progressbar');
    expect(barra.props.accessibilityValue.now).toBe(66);
  });

  test('R7: es un arco continuo: una pista y un solo arco, sin marcas por día ni huecos', async () => {
    await render(<AnilloConstancia diasCumplidos={20} />);

    expect(screen.getAllByTestId('arco-progreso')).toHaveLength(1);
    expect(screen.getAllByTestId('pista-anillo')).toHaveLength(1);
  });

  test('el progreso no baja al cambiar de un día a otro sin cumplir (mismos días, mismo anillo)', async () => {
    const { rerender } = await render(<AnilloConstancia diasCumplidos={10} />);
    const antes = screen.getByTestId('arco-progreso').props.strokeDashoffset;

    await rerender(<AnilloConstancia diasCumplidos={10} />);

    expect(screen.getByTestId('arco-progreso').props.strokeDashoffset).toBe(antes);
  });

  test('R5: no muestra palabras de culpa ni de racha', async () => {
    await render(<AnilloConstancia diasCumplidos={2} />);

    expect(screen.queryByText(/atrasad|racha|perdiste|fallaste|culpa/i)).toBeNull();
  });
});
