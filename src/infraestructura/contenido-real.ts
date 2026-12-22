// Contenido real de los 66 días (specs/contenido-real). Los textos viven en los archivos JSON de
// la carpeta `contenido-real/`; aquí solo se leen. Qué tan completo está lo decide la validación
// (dominio) y la activación (contenido-activo.ts).

import oracionGuiada from './contenido-real/oracion-guiada.json';
import lecturaDeUnSalmo from './contenido-real/lectura-de-un-salmo.json';

export const ARCHIVOS_DE_CONTENIDO_REAL: unknown[] = [oracionGuiada, lecturaDeUnSalmo];
