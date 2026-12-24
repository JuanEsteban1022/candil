// Contenido real de ejemplo para las pruebas de la validación y la activación (no es un test).
// Genera 66 días por disciplina con textos únicos, de extensión creciente y dentro de los rangos
// sin avisos, ya revisados. Devuelve datos "crudos", como si vinieran de los archivos JSON.
//
// Los Salmos siguen el molde de specs/contenido-real (R18 y R19): cada texto lleva su marcador
// ({{versiculo}} en 15 segundos y {{pasaje}} en 1 y 5 minutos) y cada día tiene `versiculoClave`.
// Sus citas son las 66 reales de la Reina-Valera 1909 incluida en la app, para que la activación
// encuentre sus versículos.

import type { Nivel } from '../dominio/dias-cumplidos';
import type { VersionConTexto, Versiculo } from '../dominio/version-biblica';
import rvr09 from '../infraestructura/versiculos/rvr09.json';

export type DiaCrudo = {
  dia: number;
  tema: string;
  estado: string;
  referencia?: string;
  versiculoClave?: number | null;
  textos: Record<Nivel, string>;
};

export type ArchivoCrudo = {
  disciplina: string;
  edicion?: string;
  dias: DiaCrudo[];
};

// Las 66 citas reales, en el orden de los días.
export const CITAS_DE_EJEMPLO: string[] = Object.keys(rvr09.pasajes);

function palabras(cantidad: number, marca: string): string {
  return [marca, ...Array.from({ length: cantidad - 1 }, (_, i) => `palabra${i % 7}`)].join(' ');
}

// El primer versículo de una cita como "Salmo 23:1-3" o "Salmo 119:105".
export function primerVersiculoDe(cita: string): number {
  return Number(/:(\d+)/.exec(cita)?.[1]);
}

function dia(disciplina: string, n: number): DiaCrudo {
  const esSalmo = disciplina === 'Lectura de un Salmo';
  const prefijo = esSalmo ? 'salmo' : 'oracion';
  return {
    dia: n,
    tema: `Tema ${n}`,
    estado: 'revisado',
    ...(esSalmo
      ? { referencia: CITAS_DE_EJEMPLO[n - 1], versiculoClave: primerVersiculoDe(CITAS_DE_EJEMPLO[n - 1]) }
      : {}),
    textos: {
      '15 segundos': palabras(12, `${prefijo}${n}corto`) + (esSalmo ? ' {{versiculo}}' : ''),
      '1 minuto': palabras(50, `${prefijo}${n}medio`) + (esSalmo ? ' {{pasaje}}' : ''),
      '5 minutos': palabras(120, `${prefijo}${n}largo`) + (esSalmo ? ' {{pasaje}}' : ''),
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

// Una versión de ejemplo con las 66 citas: cada versículo trae una sola línea que dice de qué
// versión y de qué número es, para que las pruebas vean cuál se usó.
export function versionDeEjemplo(id: string, nombre: string): VersionConTexto {
  const pasajes: Record<string, Versiculo[]> = {};
  for (const cita of CITAS_DE_EJEMPLO) {
    const partes = /:(\d+)(?:-(\d+))?$/.exec(cita) ?? [];
    const desde = Number(partes[1]);
    const hasta = Number(partes[2] ?? partes[1]);
    pasajes[cita] = Array.from({ length: hasta - desde + 1 }, (_, i) => ({
      n: desde + i,
      lineas: [`${id} verso ${desde + i}`],
    }));
  }
  return { id, nombre, pasajes };
}
