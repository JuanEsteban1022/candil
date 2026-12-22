// Rediseño del anillo (R3 y HU-005 R7/R8): conteo "N / 66 días" dentro del anillo.

import { render, screen } from '@testing-library/react-native';

import { AnilloConstancia } from './AnilloConstancia';

describe('AnilloConstancia · conteo', () => {
  test.each([
    [0, '0 / 66 días'],
    [12, '12 / 66 días'],
    [66, '66 / 66 días'],
  ])('con %i días cumplidos muestra "%s"', async (dias, texto) => {
    await render(<AnilloConstancia diasCumplidos={dias} />);

    expect(screen.getByText(texto)).toBeTruthy();
  });

  test('con más de 66 días el conteo no pasa de 66', async () => {
    await render(<AnilloConstancia diasCumplidos={70} />);

    expect(screen.getByText('66 / 66 días')).toBeTruthy();
  });

  test('el lector de pantalla sigue anunciando "N de 66 días cumplidos"', async () => {
    await render(<AnilloConstancia diasCumplidos={12} />);

    expect(screen.getByRole('progressbar', { name: '12 de 66 días cumplidos' })).toBeTruthy();
  });
});
