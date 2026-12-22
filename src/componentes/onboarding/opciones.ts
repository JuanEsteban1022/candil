// Opciones y textos del onboarding de HU-001 (specs/HU-001/spec.md, reglas R1 a R6).

import type { Disciplina } from '../../dominio/configurar-habito';
import type { NombreDeIcono } from '../ui/Icono';

export const DISCIPLINAS: Disciplina[] = ['Oración guiada', 'Lectura de un Salmo'];

// Lista cerrada de sugerencias. Cada ancla es una frase completa.
export const ANCLAS_SUGERIDAS = [
  'Después de preparar el café',
  'Después de lavarme los dientes',
  'Antes de salir de casa',
  'Antes de dormir',
];

// Ícono y descripción de cada disciplina (maqueta del onboarding).
export const DETALLE_DE_DISCIPLINA: Record<Disciplina, { icono: NombreDeIcono; descripcion: string }> = {
  'Oración guiada': { icono: 'meditacion', descripcion: 'Oración breve de 15 s, 1 min o 5 min.' },
  'Lectura de un Salmo': { icono: 'libro', descripcion: 'Una lectura breve para centrar tu mente.' },
};

// Ícono de cada ancla sugerida; las anclas escritas a mano usan el lápiz de "Otro...".
export const ICONO_DE_ANCLA: Record<string, NombreDeIcono> = {
  'Después de preparar el café': 'cafe',
  'Después de lavarme los dientes': 'diente',
  'Antes de salir de casa': 'casa',
  'Antes de dormir': 'noche',
};

export const LIMITE_ANCLA_LIBRE = 60;
export const HORA_POR_DEFECTO = '07:00';

export const TEXTO_AVISO_PERMISO =
  'Te recordaremos tu momento a la hora que elegiste. Puedes desactivarlo cuando quieras desde los ajustes de tu teléfono.';
