// Interfaz del contenido de las sesiones (HU-002 parte b). Dominio puro.
// El contenido real (396 piezas) y el de muestra implementan esta misma función,
// así la pantalla no cambia cuando llegue el contenido definitivo.

import type { Disciplina } from './configurar-habito';
import type { Nivel } from './dias-cumplidos';

export type TextoSesion = {
  texto: string;
};

// `diaDelCiclo` va de 1 a 66 (ver `diaDelCiclo` en ciclo.ts). Siempre devuelve un texto.
export type ContenidoDelDia = (
  disciplina: Disciplina,
  nivel: Nivel,
  diaDelCiclo: number,
) => TextoSesion;
