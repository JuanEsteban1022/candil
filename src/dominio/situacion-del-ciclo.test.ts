// Tests de HU-005 · situación del ciclo y mensaje de gracia. Fuente: specs/HU-005/spec.md.
// Los tests salen de la spec: no se cambian para que pasen.

import type { DiaCumplido } from './dias-cumplidos';
import {
  MENSAJE_DE_GRACIA,
  resumenDelInicio,
  situacionDelCiclo,
} from './situacion-del-ciclo';

const dias = (fechas: string[]): DiaCumplido[] =>
  fechas.map((fecha) => ({ fecha, nivel: '15 segundos' }));

const ONBOARDING = '2027-01-04';

describe('situacionDelCiclo (R3 y R6)', () => {
  const situacion = (hoy: string, fechasCumplidas: string[], fechaOnboarding = ONBOARDING) =>
    situacionDelCiclo({ hoy, fechaOnboarding, fechasCumplidas });

  test('Escenario: tras fallar tres días, está retomando', () => {
    expect(situacion('2027-01-09', ['2027-01-04', '2027-01-05'])).toEqual({
      cumplidoHoy: false,
      retomando: true,
    });
  });

  test('Escenario: cumplió ayer y hoy aún no, no está retomando', () => {
    expect(situacion('2027-01-09', ['2027-01-08'])).toEqual({
      cumplidoHoy: false,
      retomando: false,
    });
  });

  test('Escenario: si ya cumplió hoy no está retomando, aunque antes faltaran días', () => {
    expect(situacion('2027-01-08', ['2027-01-04', '2027-01-08'])).toEqual({
      cumplidoHoy: true,
      retomando: false,
    });
  });

  test('con un solo día completo sin sesión (cumplió anteayer) ya está retomando', () => {
    expect(situacion('2027-01-09', ['2027-01-07']).retomando).toBe(true);
  });

  test('con una ausencia larga sigue siendo la misma situación: retomando', () => {
    expect(situacion('2027-01-20', ['2027-01-04', '2027-01-05']).retomando).toBe(true);
  });

  test('Escenario: quien nunca cumplió y pasaron días desde el onboarding, está retomando', () => {
    expect(situacion('2027-01-09', [])).toEqual({
      cumplidoHoy: false,
      retomando: true,
    });
  });

  test('el mismo día del onboarding, sin sesiones, no está retomando', () => {
    expect(situacion('2027-01-04', [])).toEqual({
      cumplidoHoy: false,
      retomando: false,
    });
  });

  test('el día después del onboarding sin haber hecho la sesión del primer día, está retomando', () => {
    expect(situacion('2027-01-05', []).retomando).toBe(true);
  });

  test('el orden de las fechas cumplidas no importa: cuenta la más reciente', () => {
    expect(situacion('2027-01-09', ['2027-01-08', '2027-01-04', '2027-01-05']).retomando).toBe(
      false,
    );
  });

  test('cruza el fin de mes', () => {
    expect(situacion('2027-02-02', ['2027-01-30']).retomando).toBe(true);
    expect(situacion('2027-02-01', ['2027-01-31']).retomando).toBe(false);
  });

  test('R6: una fecha cumplida posterior a hoy no cuenta como pausa', () => {
    expect(situacion('2027-01-09', ['2027-01-10'])).toEqual({
      cumplidoHoy: false,
      retomando: false,
    });
  });

  test('R6: un onboarding posterior a hoy no cuenta como pausa', () => {
    expect(situacion('2027-01-03', [], '2027-01-04').retomando).toBe(false);
  });
});

describe('resumenDelInicio', () => {
  const resumen = (hoy: string, fechas: string[], fechaOnboarding = ONBOARDING) =>
    resumenDelInicio({ hoy, fechaOnboarding, dias: dias(fechas) });

  test('Escenario: tras fallar tres días el mensaje es de gracia y el anillo no baja', () => {
    expect(resumen('2027-01-09', ['2027-01-04', '2027-01-05'])).toEqual({
      diasCumplidos: 2,
      mensajeDeGracia: 'Cada día cuenta. Empieza hoy con 15 segundos.',
    });
  });

  test('Escenario: cumplió ayer y hoy aún no, no hay mensaje', () => {
    expect(resumen('2027-01-09', ['2027-01-08']).mensajeDeGracia).toBeNull();
  });

  test('Escenario: si ya cumplió hoy no hay mensaje, aunque antes faltaran días', () => {
    expect(resumen('2027-01-08', ['2027-01-04', '2027-01-08'])).toEqual({
      diasCumplidos: 2,
      mensajeDeGracia: null,
    });
  });

  test('Escenario: quien nunca hizo una sesión recibe el mismo mensaje', () => {
    expect(resumen('2027-01-09', [])).toEqual({
      diasCumplidos: 0,
      mensajeDeGracia: 'Cada día cuenta. Empieza hoy con 15 segundos.',
    });
  });

  test('Escenario: un día sin cumplir no reduce el progreso', () => {
    const cumplidos = Array.from({ length: 10 }, (_, i) =>
      `2027-01-${String(i + 11).padStart(2, '0')}`,
    );

    expect(resumen('2027-01-20', cumplidos).diasCumplidos).toBe(10);
    expect(resumen('2027-01-21', cumplidos).diasCumplidos).toBe(10);
    expect(resumen('2027-03-11', cumplidos).diasCumplidos).toBe(10);
  });

  test('R5: el resumen solo trae los días cumplidos y el mensaje: nunca cuántos días faltaron', () => {
    const r = resumen('2027-01-20', ['2027-01-04', '2027-01-05']);

    expect(Object.keys(r).sort()).toEqual(['diasCumplidos', 'mensajeDeGracia']);
  });

  test('R4: el mensaje es uno solo, sin importar cuántos días de ausencia', () => {
    const corto = resumen('2027-01-07', ['2027-01-04']).mensajeDeGracia;
    const largo = resumen('2027-03-01', ['2027-01-04']).mensajeDeGracia;

    expect(corto).toBe(MENSAJE_DE_GRACIA);
    expect(largo).toBe(MENSAJE_DE_GRACIA);
  });

  test('R5: el mensaje no trae cifras ni lenguaje de culpa', () => {
    // El único número permitido es el nivel "15 segundos"; no puede haber cifras de días.
    expect(MENSAJE_DE_GRACIA.replace('15 segundos', '')).not.toMatch(/\d/);
    expect(MENSAJE_DE_GRACIA).not.toMatch(/atrasad|racha|perdiste|fallaste|culpa/i);
    expect(MENSAJE_DE_GRACIA).toBe('Cada día cuenta. Empieza hoy con 15 segundos.');
  });
});
