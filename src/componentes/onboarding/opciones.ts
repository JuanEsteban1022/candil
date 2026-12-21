// Opciones y textos del onboarding de HU-001 (specs/HU-001/spec.md, reglas R1 a R6).

import type { Disciplina } from '../../dominio/configurar-habito';

export const DISCIPLINAS: Disciplina[] = ['Oración guiada', 'Lectura de un Salmo'];

// Lista cerrada de sugerencias. Cada ancla es una frase completa.
export const ANCLAS_SUGERIDAS = [
  'Después de preparar el café',
  'Después de lavarme los dientes',
  'Antes de salir de casa',
  'Antes de dormir',
];

export const LIMITE_ANCLA_LIBRE = 60;
export const HORA_POR_DEFECTO = '07:00';

export const TEXTO_AVISO_PERMISO =
  'Te recordaremos tu momento a la hora que elegiste. Puedes desactivarlo cuando quieras desde los ajustes de tu teléfono.';
