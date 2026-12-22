// Situación del ciclo y mensaje de gracia de HU-005. Dominio puro.
// Reglas: specs/HU-005/spec.md (R3 a R6).
//
// "Sin culpa por construcción": el número de días que faltaron se calcula aquí dentro y NO sale
// hacia la interfaz. Quien consume este módulo recibe el texto del mensaje o `null`, nada más.

import { diasEntre, sumarDias } from './fechas';
import type { DiaCumplido } from './dias-cumplidos';

export const MENSAJE_DE_GRACIA = 'Cada día cuenta. Empieza hoy con 15 segundos.';

export type SituacionDelCiclo = {
  cumplidoHoy: boolean;
  retomando: boolean;
};

// Retomando (R3): hoy no está cumplido y pasó al menos un día completo sin sesión desde la
// referencia: el último día cumplido o, si no hay ninguno, el día anterior al onboarding.
// Las fechas futuras (reloj cambiado) no cuentan como pausa (R6).
export function situacionDelCiclo(entrada: {
  hoy: string;
  fechaOnboarding: string;
  fechasCumplidas: readonly string[];
}): SituacionDelCiclo {
  const { hoy, fechaOnboarding, fechasCumplidas } = entrada;
  const cumplidoHoy = fechasCumplidas.includes(hoy);
  const ultima = fechasCumplidas.reduce<string | null>(
    (maxima, fecha) => (maxima === null || fecha > maxima ? fecha : maxima),
    null,
  );
  const referencia = ultima ?? sumarDias(fechaOnboarding, -1);
  const diasCompletosSinSesion = diasEntre(referencia, hoy) - 1;
  return {
    cumplidoHoy,
    retomando: !cumplidoHoy && diasCompletosSinSesion >= 1,
  };
}

export type ResumenDelInicio = {
  diasCumplidos: number;
  mensajeDeGracia: string | null;
};

export function resumenDelInicio(entrada: {
  hoy: string;
  fechaOnboarding: string;
  dias: readonly DiaCumplido[];
}): ResumenDelInicio {
  const situacion = situacionDelCiclo({
    hoy: entrada.hoy,
    fechaOnboarding: entrada.fechaOnboarding,
    fechasCumplidas: entrada.dias.map((d) => d.fecha),
  });
  return {
    diasCumplidos: entrada.dias.length,
    mensajeDeGracia: situacion.retomando ? MENSAJE_DE_GRACIA : null,
  };
}
