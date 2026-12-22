// Una sola instancia del programador de avisos para toda la app: así el canal de Android se
// asegura una vez y el inicio y la sesión hablan con el mismo adaptador.

import { ProgramadorDeAvisosExpo } from './programador-de-avisos-expo';

export const programadorDeAvisos = new ProgramadorDeAvisosExpo();
