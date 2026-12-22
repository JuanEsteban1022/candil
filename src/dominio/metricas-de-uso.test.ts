// Métricas de constancia y recuperación sobre fotos de uso (RT-01, R4 a R7).
// Fuente: specs/RT-01/spec.md. Los tests salen de la spec: no se cambian para que pasen.

import { sumarDias } from './fechas';
import {
  evaluarConstancia,
  fallosDeLaFoto,
  proporcionDeConstancia,
  proporcionDeRecuperacion,
} from './metricas-de-uso';
import type { FotoDeUso } from './uso-anonimo';

const O = '2027-01-04';

const foto = (fechas: string[], onboarding = O): FotoDeUso => ({
  id: '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c',
  onboarding,
  dias: [...fechas].sort().map((fecha) => ({ fecha, nivel: '15 segundos' as const })),
  version: '1.0.0',
});

// n días cumplidos en la semana k (1 a 9): los primeros n de sus 7 días.
const semana = (k: number, n: number, onboarding = O): string[] =>
  Array.from({ length: n }, (_, i) => sumarDias(onboarding, 1 + 7 * (k - 1) + i));

const todasLasSemanas = (cantidades: number[], onboarding = O): string[] =>
  cantidades.flatMap((n, i) => semana(i + 1, n, onboarding));

describe('evaluarConstancia (R4 y R5)', () => {
  test('Escenario: 4 días en cada una de las 9 semanas cumple (evaluado el día +64)', () => {
    const f = foto(todasLasSemanas(Array(9).fill(4)));

    expect(evaluarConstancia(f, '2027-03-09')).toEqual({ evaluable: true, cumple: true });
  });

  test('las semanas van del 2027-01-05 al 2027-03-08', () => {
    expect(semana(1, 1)[0]).toBe('2027-01-05');
    expect(semana(9, 7)[6]).toBe('2027-03-08');
  });

  test('Escenario: una semana con solo 3 días deja fuera', () => {
    const cantidades = Array(9).fill(4);
    cantidades[4] = 3; // semana 5

    expect(evaluarConstancia(foto(todasLasSemanas(cantidades)), '2027-03-09')).toEqual({
      evaluable: true,
      cumple: false,
    });
  });

  test('Escenario: antes de que termine la semana 9 no es evaluable', () => {
    const f = foto(todasLasSemanas(Array(9).fill(7)));

    expect(evaluarConstancia(f, '2027-03-08')).toEqual({ evaluable: false, cumple: false });
    expect(evaluarConstancia(f, '2027-01-05')).toEqual({ evaluable: false, cumple: false });
  });

  test('R5: es evaluable desde el día siguiente al +63 y siempre después', () => {
    const f = foto(todasLasSemanas(Array(9).fill(4)));

    expect(evaluarConstancia(f, '2027-03-09').evaluable).toBe(true);
    expect(evaluarConstancia(f, '2027-06-01').evaluable).toBe(true);
  });

  test.each([
    [4, true],
    [5, true],
    [7, true],
    [3, false],
    [0, false],
  ])('con %i días en cada semana, cumple=%s', (n, cumple) => {
    const f = foto(todasLasSemanas(Array(9).fill(n)));

    expect(evaluarConstancia(f, '2027-03-09').cumple).toBe(cumple);
  });

  test('R4: el día del onboarding no cuenta en ninguna semana', () => {
    const cantidades = Array(9).fill(4);
    cantidades[0] = 3;
    const f = foto([O, ...todasLasSemanas(cantidades)]); // el onboarding sería el cuarto de la semana 1

    expect(evaluarConstancia(f, '2027-03-09').cumple).toBe(false);
  });

  test('los días después de la semana 9 no cuentan para ninguna semana', () => {
    const cantidades = Array(9).fill(4);
    cantidades[8] = 3;
    const f = foto([...todasLasSemanas(cantidades), '2027-03-09', '2027-03-10']);

    expect(evaluarConstancia(f, '2027-03-12').cumple).toBe(false);
  });

  test('una persona sin días cumplidos es evaluable y no cumple', () => {
    expect(evaluarConstancia(foto([]), '2027-03-09')).toEqual({ evaluable: true, cumple: false });
  });

  test('con otra fecha de onboarding las semanas se mueven con ella', () => {
    const o = '2027-02-01';
    const f = foto(todasLasSemanas(Array(9).fill(4), o), o);

    expect(evaluarConstancia(f, sumarDias(o, 64)).cumple).toBe(true);
    expect(evaluarConstancia(f, sumarDias(o, 63)).evaluable).toBe(false);
  });
});

describe('proporcionDeConstancia', () => {
  test('cuenta solo a quienes ya son evaluables', () => {
    const cumple = foto(todasLasSemanas(Array(9).fill(4)));
    const noCumple = foto(todasLasSemanas(Array(9).fill(2)));
    const reciente = foto(todasLasSemanas([4], '2027-03-01'), '2027-03-01');

    expect(proporcionDeConstancia([cumple, noCumple, reciente], '2027-03-09')).toEqual({
      evaluables: 2,
      cumplen: 1,
      proporcion: 0.5,
    });
  });

  test('sin personas evaluables la proporción no está definida', () => {
    expect(proporcionDeConstancia([], '2027-03-09')).toEqual({
      evaluables: 0,
      cumplen: 0,
      proporcion: null,
    });
    expect(proporcionDeConstancia([foto([])], '2027-01-10').proporcion).toBeNull();
  });
});

describe('fallosDeLaFoto (R6 y R7)', () => {
  test('Escenario: quien vuelve en los 2 días siguientes a un fallo se recupera', () => {
    const f = foto(['2027-01-05', '2027-01-08']);

    expect(fallosDeLaFoto(f, '2027-01-10')).toContainEqual({
      inicio: '2027-01-06',
      recuperado: true,
    });
  });

  test('retomar al día siguiente (D+1) también cuenta', () => {
    const f = foto(['2027-01-05', '2027-01-07']);

    expect(fallosDeLaFoto(f, '2027-01-10')).toContainEqual({
      inicio: '2027-01-06',
      recuperado: true,
    });
  });

  test('Escenario: quien tarda más de 2 días no se recupera', () => {
    const f = foto(['2027-01-05', '2027-01-09']);

    expect(fallosDeLaFoto(f, '2027-01-12')).toContainEqual({
      inicio: '2027-01-06',
      recuperado: false,
    });
  });

  test('Escenario: una racha de días sin cumplir es un solo fallo', () => {
    const f = foto(['2027-01-05']); // no cumple el 06, 07 ni 08

    const fallos = fallosDeLaFoto(f, '2027-01-09');

    expect(fallos.filter((x) => x.inicio >= '2027-01-06' && x.inicio <= '2027-01-08')).toEqual([
      { inicio: '2027-01-06', recuperado: false },
    ]);
  });

  test('quien nunca cumple tiene un fallo desde el día siguiente al onboarding, sin recuperar', () => {
    expect(fallosDeLaFoto(foto([]), '2027-01-20')).toEqual([
      { inicio: '2027-01-05', recuperado: false },
    ]);
  });

  test('si no cumple el día siguiente al onboarding, ese día es un fallo aunque el onboarding sí cumpliera', () => {
    expect(fallosDeLaFoto(foto([O, '2027-01-08']), '2027-01-12')).toEqual([
      { inicio: '2027-01-05', recuperado: false },
      { inicio: '2027-01-09', recuperado: false },
    ]);
  });

  test('R6: no cumplir el día del onboarding no es un fallo', () => {
    const fallos = fallosDeLaFoto(foto(['2027-01-05', '2027-01-06', '2027-01-07']), '2027-01-12');

    expect(fallos.map((x) => x.inicio)).not.toContain(O);
    expect(fallos).toEqual([{ inicio: '2027-01-08', recuperado: false }]);
  });

  test('R6: si el día +1 se cumple, un día +2 sin cumplir inicia un fallo', () => {
    const f = foto(['2027-01-05', '2027-01-07']);

    expect(fallosDeLaFoto(f, '2027-01-12').map((x) => x.inicio)).toEqual([
      '2027-01-06',
      '2027-01-08',
    ]);
  });

  test('R7: solo se cuentan los fallos con la ventana de 2 días cerrada', () => {
    const f = foto(['2027-01-05']);

    expect(fallosDeLaFoto(f, '2027-01-08')).toEqual([]); // D+2 = 01-08, aún abierta
    expect(fallosDeLaFoto(f, '2027-01-09')).toHaveLength(1);
  });

  test('varios fallos separados se cuentan cada uno', () => {
    const f = foto(['2027-01-05', '2027-01-07', '2027-01-09', '2027-01-10']);

    expect(fallosDeLaFoto(f, '2027-01-20')).toEqual([
      { inicio: '2027-01-06', recuperado: true },
      { inicio: '2027-01-08', recuperado: true },
      { inicio: '2027-01-11', recuperado: false },
    ]);
  });
});

describe('proporcionDeRecuperacion (R7)', () => {
  test('recuperados sobre fallos con ventana cerrada, sumando personas', () => {
    const recupera = foto(['2027-01-05', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10']);
    const noRecupera = foto(['2027-01-05']);

    expect(proporcionDeRecuperacion([recupera, noRecupera], '2027-01-20')).toEqual({
      fallos: 3,
      recuperados: 1,
      proporcion: 1 / 3,
    });
  });

  test('sin fallos contados la proporción no está definida', () => {
    expect(proporcionDeRecuperacion([], '2027-01-20')).toEqual({
      fallos: 0,
      recuperados: 0,
      proporcion: null,
    });
    expect(proporcionDeRecuperacion([foto(['2027-01-05'])], '2027-01-06').proporcion).toBeNull();
  });
});
