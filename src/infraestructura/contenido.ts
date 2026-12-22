// Fábrica del contenido de las sesiones de HU-002 (b). Convierte un banco de textos en una
// función `ContenidoDelDia`, en uno de dos modos (spec R16):
// - 'aleatorio': orden propio de cada persona, por rondas y sin repetir (contenido de muestra).
// - 'secuencial': la posición n es el tema n (contenido real de 66 días).
// Cambiar de modo es cambiar un argumento; la pantalla y sus tests no se enteran.

import type {
  BancoDeContenido,
  ContenidoDelDia,
  ModoContenido,
} from '../dominio/contenido';
import { indiceDelTexto } from '../dominio/orden-del-contenido';

const MINIMO_ALEATORIO = 3;

export function crearContenidoDelDia(
  banco: BancoDeContenido,
  opciones: { modo: ModoContenido; semilla: number },
): ContenidoDelDia {
  const minimo = opciones.modo === 'aleatorio' ? MINIMO_ALEATORIO : 1;
  for (const [disciplina, temas] of Object.entries(banco)) {
    if (temas.length < minimo) {
      throw new RangeError(
        `El banco de "${disciplina}" necesita al menos ${minimo} temas en modo ${opciones.modo}`,
      );
    }
  }

  return (disciplina, nivel, diaDelCiclo) => {
    const temas = banco[disciplina];
    const indice =
      opciones.modo === 'aleatorio'
        ? indiceDelTexto(diaDelCiclo, temas.length, opciones.semilla)
        : (diaDelCiclo - 1) % temas.length;
    return { texto: temas[indice][nivel] };
  };
}
