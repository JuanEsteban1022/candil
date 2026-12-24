// La versión bíblica de los Salmos. Fuente: specs/version-biblica/spec.md (R1 a R4).

import {
  VERSION_POR_DEFECTO,
  VERSIONES_BIBLICAS,
  seOfreceElegirVersion,
  versionElegida,
} from './version-biblica';

describe('catálogo de versiones (R1 y R2)', () => {
  test('la versión por defecto es la Reina-Valera 1909 y está en el catálogo', () => {
    expect(VERSION_POR_DEFECTO).toBe('rvr09');
    const rvr09 = VERSIONES_BIBLICAS.find((v) => v.id === VERSION_POR_DEFECTO);
    expect(rvr09?.nombre).toBe('Reina-Valera 1909');
  });

  test('cada versión tiene un id único, un nombre y una descripción', () => {
    const ids = VERSIONES_BIBLICAS.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const version of VERSIONES_BIBLICAS) {
      expect(version.nombre.trim()).not.toBe('');
      expect(version.descripcion.trim()).not.toBe('');
    }
  });
});

describe('versionElegida (R3)', () => {
  const DOS = [{ id: 'rvr09' }, { id: 'otra' }];

  test('usa la guardada si está entre las incluidas', () => {
    expect(versionElegida('otra', DOS)).toBe('otra');
    expect(versionElegida('rvr09', DOS)).toBe('rvr09');
  });

  test('sin versión guardada usa la por defecto', () => {
    expect(versionElegida(undefined, DOS)).toBe('rvr09');
    expect(versionElegida(null, DOS)).toBe('rvr09');
  });

  test('una versión guardada que no existe o que no es texto cae a la por defecto', () => {
    expect(versionElegida('desconocida', DOS)).toBe('rvr09');
    expect(versionElegida('', DOS)).toBe('rvr09');
    expect(versionElegida(42, DOS)).toBe('rvr09');
    expect(versionElegida({ id: 'otra' }, DOS)).toBe('rvr09');
  });

  test('una versión conocida pero no incluida en la app cae a la por defecto', () => {
    expect(versionElegida('otra', [{ id: 'rvr09' }])).toBe('rvr09');
  });

  test('sin segundo argumento usa todo el catálogo', () => {
    expect(versionElegida(VERSIONES_BIBLICAS[0].id)).toBe(VERSIONES_BIBLICAS[0].id);
    expect(versionElegida('desconocida')).toBe('rvr09');
  });
});

describe('seOfreceElegirVersion (R4)', () => {
  test('solo se ofrece con dos o más versiones incluidas', () => {
    expect(seOfreceElegirVersion([])).toBe(false);
    expect(seOfreceElegirVersion([{ id: 'rvr09' }])).toBe(false);
    expect(seOfreceElegirVersion([{ id: 'rvr09' }, { id: 'otra' }])).toBe(true);
    expect(seOfreceElegirVersion([{ id: 'a' }, { id: 'b' }, { id: 'c' }])).toBe(true);
  });
});
