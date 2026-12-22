// Contenido real de ejemplo para las pruebas de la validación y la activación (no es un test).
// Genera 66 días por disciplina con textos únicos, de extensión creciente y dentro de los rangos
// sin avisos, ya revisados. Devuelve datos "crudos", como si vinieran de los archivos JSON.

import type { Nivel } from '../dominio/dias-cumplidos';

export type DiaCrudo = {
  dia: number;
  tema: string;
  estado: string;
  referencia?: string;
  textos: Record<Nivel, string>;
};

export type ArchivoCrudo = {
  disciplina: string;
  edicion?: string;
  dias: DiaCrudo[];
};

function palabras(cantidad: number, marca: string): string {
  return [marca, ...Array.from({ length: cantidad - 1 }, (_, i) => `palabra${i % 7}`)].join(' ');
}

function dia(disciplina: string, n: number): DiaCrudo {
  const prefijo = disciplina === 'Oración guiada' ? 'oracion' : 'salmo';
  return {
    dia: n,
    tema: `Tema ${n}`,
    estado: 'revisado',
    ...(disciplina === 'Lectura de un Salmo' ? { referencia: `Salmo ${n}` } : {}),
    textos: {
      '15 segundos': palabras(12, `${prefijo}${n}corto`),
      '1 minuto': palabras(50, `${prefijo}${n}medio`),
      '5 minutos': palabras(120, `${prefijo}${n}largo`),
    },
  };
}

export function contenidoRealDeEjemplo(): ArchivoCrudo[] {
  return [
    {
      disciplina: 'Oración guiada',
      dias: Array.from({ length: 66 }, (_, i) => dia('Oración guiada', i + 1)),
    },
    {
      disciplina: 'Lectura de un Salmo',
      edicion: 'Reina-Valera 1909',
      dias: Array.from({ length: 66 }, (_, i) => dia('Lectura de un Salmo', i + 1)),
    },
  ];
}
