// La disciplina de un día (HU-007, parte b). Fuente: specs/HU-007/spec.md (R6, R7 y R10).

import type { Habito } from './configurar-habito';
import { disciplinaDelDia, otraDisciplina } from './disciplina-de-hoy';

const HABITO = (disciplina: Habito['disciplina']): Habito => ({
  disciplina,
  ancla: 'Después de preparar el café',
  hora: '06:50',
  fechaOnboarding: '2027-01-04',
});

describe('otraDisciplina', () => {
  test('la otra de la oración es el Salmo y al revés', () => {
    expect(otraDisciplina('Oración guiada')).toBe('Lectura de un Salmo');
    expect(otraDisciplina('Lectura de un Salmo')).toBe('Oración guiada');
  });

  test('es su propia inversa', () => {
    expect(otraDisciplina(otraDisciplina('Oración guiada'))).toBe('Oración guiada');
    expect(otraDisciplina('Oración guiada')).not.toBe('Oración guiada');
  });
});

describe('disciplinaDelDia', () => {
  test('R10: un día con disciplina usa la suya, aunque la habitual sea otra', () => {
    expect(disciplinaDelDia({ disciplina: 'Lectura de un Salmo' }, HABITO('Oración guiada'))).toBe(
      'Lectura de un Salmo',
    );
    expect(disciplinaDelDia({ disciplina: 'Oración guiada' }, HABITO('Lectura de un Salmo'))).toBe(
      'Oración guiada',
    );
  });

  test('R10: un día guardado sin disciplina (anterior a HU-007) se lee como la habitual', () => {
    expect(disciplinaDelDia({}, HABITO('Oración guiada'))).toBe('Oración guiada');
    expect(disciplinaDelDia({}, HABITO('Lectura de un Salmo'))).toBe('Lectura de un Salmo');
    expect(disciplinaDelDia({ disciplina: undefined }, HABITO('Oración guiada'))).toBe(
      'Oración guiada',
    );
  });
});
