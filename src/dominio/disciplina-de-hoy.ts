// La disciplina de un día (HU-007, parte b). Dominio puro.
// Reglas: specs/HU-007/spec.md (R6, R7 y R10). Términos: docs/dominio.md.

import type { Disciplina, Habito } from './configurar-habito';
import type { DiaCumplido } from './dias-cumplidos';

// R6 y R7: la otra disciplina, la que se ofrece hacer hoy en lugar de la que se está mostrando.
export function otraDisciplina(disciplina: Disciplina): Disciplina {
  return disciplina === 'Oración guiada' ? 'Lectura de un Salmo' : 'Oración guiada';
}

// R10: la disciplina con la que se hizo un día cumplido. Los días guardados antes de HU-007 no la
// tienen y se leen como la habitual.
export function disciplinaDelDia(
  dia: Pick<DiaCumplido, 'disciplina'>,
  habito: Pick<Habito, 'disciplina'>,
): Disciplina {
  return dia.disciplina ?? habito.disciplina;
}
