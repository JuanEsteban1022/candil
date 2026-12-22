// Foto de uso anónima de RT-01 (parte a). Fuente: specs/RT-01/spec.md (R1 a R3).
// Los tests salen de la spec: no se cambian para que pasen.

import type { Habito } from './configurar-habito';
import type { DiaCumplido } from './dias-cumplidos';
import { construirFotoDeUso, esIdAnonimo, uuidV4DesdeBytes } from './uso-anonimo';

const ID = '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c';

const HABITO: Habito = {
  disciplina: 'Lectura de un Salmo',
  ancla: 'Antes de dormir',
  hora: '22:30',
  fechaOnboarding: '2027-01-04',
};

const DIAS: DiaCumplido[] = [
  { fecha: '2027-01-06', nivel: '5 minutos', emocion: 'Fortalecido' },
  { fecha: '2027-01-05', nivel: '1 minuto', emocion: 'En paz' },
];

describe('construirFotoDeUso', () => {
  test('R1: tiene exactamente id, onboarding, dias y version', () => {
    const foto = construirFotoDeUso({ id: ID, habito: HABITO, dias: DIAS, version: '1.0.0' });

    expect(Object.keys(foto).sort()).toEqual(['dias', 'id', 'onboarding', 'version']);
    expect(foto.id).toBe(ID);
    expect(foto.onboarding).toBe('2027-01-04');
    expect(foto.version).toBe('1.0.0');
  });

  test('R1: los días van ordenados por fecha y solo con fecha y nivel', () => {
    const foto = construirFotoDeUso({ id: ID, habito: HABITO, dias: DIAS, version: '1.0.0' });

    expect(foto.dias).toEqual([
      { fecha: '2027-01-05', nivel: '1 minuto' },
      { fecha: '2027-01-06', nivel: '5 minutos' },
    ]);
    for (const dia of foto.dias) {
      expect(Object.keys(dia).sort()).toEqual(['fecha', 'nivel']);
    }
  });

  test('Escenario: sin días cumplidos la lista va vacía', () => {
    const foto = construirFotoDeUso({ id: ID, habito: HABITO, dias: [], version: '1.0.0' });

    expect(foto.dias).toEqual([]);
  });

  test('Escenario: la foto no lleva nada sensible (R2)', () => {
    const foto = construirFotoDeUso({ id: ID, habito: HABITO, dias: DIAS, version: '1.0.0' });
    const texto = JSON.stringify(foto);

    for (const sensible of [
      'Lectura de un Salmo',
      'Antes de dormir',
      '22:30',
      'En paz',
      'Fortalecido',
    ]) {
      expect(texto).not.toContain(sensible);
    }
    expect(texto).not.toMatch(/disciplina|ancla|hora|emocion|emoción/i);
  });

  test('R2: no filtra campos extra que traigan el hábito o los días', () => {
    const habitoConExtras = { ...HABITO, nombre: 'Daniela', correo: 'd@ejemplo.com' } as Habito;
    const diasConExtras = [{ ...DIAS[1], nota: 'privado' }] as unknown as DiaCumplido[];

    const foto = construirFotoDeUso({
      id: ID,
      habito: habitoConExtras,
      dias: diasConExtras,
      version: '1.0.0',
    });

    expect(JSON.stringify(foto)).not.toMatch(/Daniela|ejemplo|privado/);
  });

  test('no modifica sus entradas', () => {
    const dias = DIAS.map((d) => ({ ...d }));

    construirFotoDeUso({ id: ID, habito: HABITO, dias, version: '1.0.0' });

    expect(dias).toEqual(DIAS);
  });

  test('es una copia: cambiar la foto no cambia el hábito ni los días', () => {
    const foto = construirFotoDeUso({ id: ID, habito: HABITO, dias: DIAS, version: '1.0.0' });

    foto.dias.push({ fecha: '2030-01-01', nivel: '15 segundos' });

    expect(DIAS).toHaveLength(2);
  });
});

describe('uuidV4DesdeBytes y esIdAnonimo (R3)', () => {
  const bytes = (valor: number) => new Uint8Array(16).fill(valor);

  test('construye un UUID v4 válido a partir de 16 bytes', () => {
    const id = uuidV4DesdeBytes(bytes(0xab));

    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(esIdAnonimo(id)).toBe(true);
  });

  test('marca la versión 4 y la variante aunque los bytes sean todo ceros o todo unos', () => {
    expect(esIdAnonimo(uuidV4DesdeBytes(bytes(0x00)))).toBe(true);
    expect(esIdAnonimo(uuidV4DesdeBytes(bytes(0xff)))).toBe(true);
    expect(uuidV4DesdeBytes(bytes(0x00))).toBe('00000000-0000-4000-8000-000000000000');
  });

  test('bytes distintos dan IDs distintos y los mismos dan el mismo', () => {
    const a = new Uint8Array(16).map((_, i) => i);
    const b = new Uint8Array(16).map((_, i) => i + 1);

    expect(uuidV4DesdeBytes(a)).toBe(uuidV4DesdeBytes(new Uint8Array(a)));
    expect(uuidV4DesdeBytes(a)).not.toBe(uuidV4DesdeBytes(b));
  });

  test.each([0, 8, 15, 17, 32])('con %i bytes lanza un error', (cantidad) => {
    expect(() => uuidV4DesdeBytes(new Uint8Array(cantidad))).toThrow(RangeError);
  });

  test.each([
    '',
    'no-es-un-id',
    '3f2b8a40-5c1d-1e7a-9b6c-1d2e3f4a5b6c', // versión 1
    '3f2b8a40-5c1d-4e7a-1b6c-1d2e3f4a5b6c', // variante inválida
    '3F2B8A40-5C1D-4E7A-9B6C-1D2E3F4A5B6C', // mayúsculas
    '3f2b8a405c1d4e7a9b6c1d2e3f4a5b6c', // sin guiones
    '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c0', // de más
  ])('rechaza el ID "%s"', (id) => {
    expect(esIdAnonimo(id)).toBe(false);
  });

  test('acepta el ID de ejemplo', () => {
    expect(esIdAnonimo(ID)).toBe(true);
  });

  test('un valor que no es texto no es un ID', () => {
    expect(esIdAnonimo(undefined as unknown as string)).toBe(false);
    expect(esIdAnonimo(42 as unknown as string)).toBe(false);
  });
});
