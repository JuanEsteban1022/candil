// Componentes base del rediseño (R2): Texto, Icono, Boton, Tarjeta, Opcion y Chip.
// Trasladan las variantes de las maquetas de design/ al tema de src/tema.

import { render, screen, userEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { AREA_TACTIL_MINIMA, colores, familias, radios, variantes } from '../../tema';
import { Boton } from './Boton';
import { Chip } from './Chip';
import { Icono } from './Icono';
import { Logo } from './Logo';
import { Opcion } from './Opcion';
import { Tarjeta } from './Tarjeta';
import { Texto } from './Texto';

const estiloDe = (elemento: { props: { style?: unknown } }) =>
  StyleSheet.flatten(elemento.props.style as never) as Record<string, unknown>;

describe('Texto', () => {
  test('por defecto usa el cuerpo en Lato y el color de texto principal', async () => {
    await render(<Texto>Hola</Texto>);

    const estilo = estiloDe(screen.getByText('Hola'));
    expect(estilo.fontFamily).toBe(familias.cuerpo);
    expect(estilo.fontSize).toBe(variantes.cuerpo.fontSize);
    expect(estilo.color).toBe(colores.onSurface);
  });

  test('un titular usa la serif Yrsa', async () => {
    await render(<Texto variante="titularGrande">Un paso pequeño</Texto>);

    const estilo = estiloDe(screen.getByText('Un paso pequeño'));
    expect(estilo.fontFamily).toBe(familias.titulo);
    expect(estilo.fontSize).toBe(variantes.titularGrande.fontSize);
  });

  test('una cifra con la variante mono usa Spline Sans Mono', async () => {
    await render(<Texto variante="mono">12 / 66 días</Texto>);

    expect(estiloDe(screen.getByText('12 / 66 días')).fontFamily).toBe(familias.mono);
  });

  test('acepta otro color del tema', async () => {
    await render(<Texto color="onSurfaceVariant">Secundario</Texto>);

    expect(estiloDe(screen.getByText('Secundario')).color).toBe(colores.onSurfaceVariant);
  });

  test('un estilo propio tiene prioridad sobre la variante', async () => {
    await render(<Texto style={{ textAlign: 'center', fontSize: 40 }}>Centrado</Texto>);

    const estilo = estiloDe(screen.getByText('Centrado'));
    expect(estilo.textAlign).toBe('center');
    expect(estilo.fontSize).toBe(40);
  });

  test('no usa fontWeight: el peso ya viene en la familia', async () => {
    await render(<Texto variante="tituloGrande">Negrita</Texto>);

    expect(estiloDe(screen.getByText('Negrita'))).not.toHaveProperty('fontWeight');
  });
});

describe('Icono', () => {
  // Los íconos decorativos están ocultos para el lector de pantalla, así que la librería de
  // pruebas los excluye de las búsquedas salvo que se pidan expresamente.
  const OCULTOS = { includeHiddenElements: true };

  test('es decorativo por defecto: no lo lee el lector de pantalla', async () => {
    await render(<Icono nombre="vela" testID="icono" />);

    const icono = screen.getByTestId('icono', OCULTOS);
    expect(icono.props.accessibilityElementsHidden).toBe(true);
    expect(icono.props.importantForAccessibility).toBe('no-hide-descendants');
  });

  test('con una etiqueta se anuncia en el lector de pantalla', async () => {
    await render(<Icono nombre="vela" etiqueta="Candil" testID="icono" />);

    const icono = screen.getByTestId('icono', OCULTOS);
    expect(icono.props.accessibilityLabel).toBe('Candil');
    expect(icono.props.accessibilityElementsHidden).not.toBe(true);
  });

  test('usa el color del tema', async () => {
    await render(<Icono nombre="vela" color="flame" testID="icono" />);

    expect(estiloDe(screen.getByTestId('icono', OCULTOS)).color).toBe(colores.flame);
  });
});

describe('Logo', () => {
  const OCULTOS = { includeHiddenElements: true };

  test('es decorativo por defecto: no lo lee el lector de pantalla', async () => {
    await render(<Logo />);

    const logo = screen.getByTestId('logo', OCULTOS);
    expect(logo.props.accessibilityElementsHidden).toBe(true);
    expect(logo.props.importantForAccessibility).toBe('no-hide-descendants');
  });

  test('con una etiqueta se anuncia en el lector de pantalla', async () => {
    await render(<Logo etiqueta="Candil" />);

    const logo = screen.getByTestId('logo', OCULTOS);
    expect(logo.props.accessibilityLabel).toBe('Candil');
    expect(logo.props.accessibilityElementsHidden).not.toBe(true);
  });

  test('mide el tamaño pedido y conserva la proporción del emblema', async () => {
    await render(<Logo tamano={36} />);

    const estilo = estiloDe(screen.getByTestId('logo', OCULTOS));
    expect(estilo.width).toBe(36);
    expect(estilo.height).toBe(36);
    expect(screen.getByTestId('logo', OCULTOS).props.resizeMode).toBe('contain');
  });
});

describe('Boton', () => {
  const user = userEvent.setup();

  test('muestra su texto y avisa al presionarlo', async () => {
    const alPresionar = jest.fn();
    await render(<Boton texto="Comenzar" alPresionar={alPresionar} />);

    await user.press(screen.getByText('Comenzar'));

    expect(alPresionar).toHaveBeenCalledTimes(1);
  });

  test('es un botón accesible', async () => {
    await render(<Boton texto="Comenzar" alPresionar={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Comenzar' })).toBeTruthy();
  });

  test('el primario va en el color primario, con texto claro y forma de píldora', async () => {
    await render(<Boton texto="Comenzar" alPresionar={jest.fn()} />);

    const estilo = estiloDe(screen.getByRole('button'));
    expect(estilo.backgroundColor).toBe(colores.primary);
    expect(estilo.borderRadius).toBe(radios.completo);
    expect(estiloDe(screen.getByText('Comenzar')).color).toBe(colores.onPrimary);
  });

  test('el secundario tiene borde y fondo de tarjeta', async () => {
    await render(<Boton texto="Cambiar nivel" variante="secundario" alPresionar={jest.fn()} />);

    const estilo = estiloDe(screen.getByRole('button'));
    expect(estilo.backgroundColor).toBe(colores.surfaceContainerLowest);
    expect(estilo.borderColor).toBe(colores.outlineVariant);
    expect(estilo.borderWidth).toBe(1);
  });

  test('el de texto no tiene fondo y usa el color primario', async () => {
    await render(<Boton texto="Abrir ajustes" variante="texto" alPresionar={jest.fn()} />);

    expect(estiloDe(screen.getByRole('button')).backgroundColor).toBe('transparent');
    expect(estiloDe(screen.getByText('Abrir ajustes')).color).toBe(colores.primary);
  });

  test('tiene un área táctil de al menos 44 px', async () => {
    await render(<Boton texto="Comenzar" alPresionar={jest.fn()} />);

    expect(estiloDe(screen.getByRole('button')).minHeight).toBeGreaterThanOrEqual(
      AREA_TACTIL_MINIMA,
    );
  });

  test('desactivado no avisa y se anuncia como desactivado', async () => {
    const alPresionar = jest.fn();
    await render(<Boton texto="Terminé" alPresionar={alPresionar} desactivado />);

    await user.press(screen.getByText('Terminé'));

    expect(alPresionar).not.toHaveBeenCalled();
    expect(screen.getByRole('button').props.accessibilityState).toMatchObject({ disabled: true });
  });
});

describe('Tarjeta', () => {
  test('envuelve su contenido con el estilo de tarjeta de la maqueta', async () => {
    await render(
      <Tarjeta testID="tarjeta">
        <Texto>Contenido</Texto>
      </Tarjeta>,
    );

    expect(screen.getByText('Contenido')).toBeTruthy();
    const estilo = estiloDe(screen.getByTestId('tarjeta'));
    expect(estilo.backgroundColor).toBe(colores.surfaceContainerLowest);
    expect(estilo.borderColor).toBe(colores.outlineVariant);
    expect(estilo.borderRadius).toBe(radios.lg);
  });
});

describe('Opcion (tarjeta seleccionable)', () => {
  const user = userEvent.setup();

  test('muestra título y descripción', async () => {
    await render(
      <Opcion
        titulo="Oración guiada"
        descripcion="Oración breve de 15s, 1m o 5m."
        elegida={false}
        alPresionar={jest.fn()}
      />,
    );

    expect(screen.getByText('Oración guiada')).toBeTruthy();
    expect(screen.getByText('Oración breve de 15s, 1m o 5m.')).toBeTruthy();
  });

  test('se anuncia como opción de un grupo, con su estado', async () => {
    await render(<Opcion titulo="Oración guiada" elegida alPresionar={jest.fn()} />);

    const opcion = screen.getByRole('radio');
    expect(opcion.props.accessibilityState).toMatchObject({ selected: true });
  });

  test('elegida usa el verde secundario; sin elegir, el estilo de tarjeta', async () => {
    const { rerender } = await render(
      <Opcion titulo="Salmo" elegida={false} alPresionar={jest.fn()} />,
    );
    expect(estiloDe(screen.getByRole('radio')).backgroundColor).toBe(
      colores.surfaceContainerLowest,
    );
    expect(estiloDe(screen.getByRole('radio')).borderColor).toBe(colores.outlineVariant);

    await rerender(<Opcion titulo="Salmo" elegida alPresionar={jest.fn()} />);

    expect(estiloDe(screen.getByRole('radio')).backgroundColor).toBe(colores.secondaryContainer);
    expect(estiloDe(screen.getByRole('radio')).borderColor).toBe(colores.secondary);
  });

  test('avisa al presionarla', async () => {
    const alPresionar = jest.fn();
    await render(<Opcion titulo="Salmo" elegida={false} alPresionar={alPresionar} />);

    await user.press(screen.getByText('Salmo'));

    expect(alPresionar).toHaveBeenCalledTimes(1);
  });
});

describe('Chip', () => {
  const user = userEvent.setup();

  test('muestra su texto y avisa al presionarlo', async () => {
    const alPresionar = jest.fn();
    await render(<Chip texto="Antes de dormir" elegida={false} alPresionar={alPresionar} />);

    await user.press(screen.getByText('Antes de dormir'));

    expect(alPresionar).toHaveBeenCalledTimes(1);
  });

  test('tiene forma de píldora y se anuncia con su estado', async () => {
    await render(<Chip texto="Antes de dormir" elegida alPresionar={jest.fn()} />);

    const chip = screen.getByRole('radio');
    expect(estiloDe(chip).borderRadius).toBe(radios.completo);
    expect(chip.props.accessibilityState).toMatchObject({ selected: true });
  });

  test('elegido usa el verde secundario; sin elegir, el borde de tarjeta', async () => {
    const { rerender } = await render(
      <Chip texto="Al despertar" elegida={false} alPresionar={jest.fn()} />,
    );
    expect(estiloDe(screen.getByRole('radio')).borderColor).toBe(colores.outlineVariant);

    await rerender(<Chip texto="Al despertar" elegida alPresionar={jest.fn()} />);

    expect(estiloDe(screen.getByRole('radio')).backgroundColor).toBe(colores.secondaryContainer);
    expect(estiloDe(screen.getByRole('radio')).borderColor).toBe(colores.secondary);
  });

  test('tiene un área táctil de al menos 44 px de alto', async () => {
    await render(<Chip texto="Al despertar" elegida={false} alPresionar={jest.fn()} />);

    expect(estiloDe(screen.getByRole('radio')).minHeight).toBeGreaterThanOrEqual(
      AREA_TACTIL_MINIMA,
    );
  });
});
