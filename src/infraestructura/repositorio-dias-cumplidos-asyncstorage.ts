// Almacenamiento local de los días cumplidos con AsyncStorage (ADR-0001: datos solo en el dispositivo).
// Reglas: specs/HU-002/spec.md (R4, R5, R6 y R8).
//
// Formato: un único objeto JSON { "AAAA-MM-DD": { "nivel": "…" } }. La fecha es la clave,
// así que un día no puede estar dos veces.

import AsyncStorage from '@react-native-async-storage/async-storage';

import type {
  DiaCumplido,
  Nivel,
  RepositorioDiasCumplidos,
  ResultadoGuardado,
} from '../dominio/dias-cumplidos';

const CLAVE = 'candil:dias-cumplidos';
const NIVELES: Nivel[] = ['15 segundos', '1 minuto', '5 minutos'];
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

type Almacenado = Record<string, { nivel: Nivel }>;

// Cola compartida por todas las instancias: el guardado es una lectura seguida de una
// escritura, así que se serializa para que dos toques seguidos no se pisen (R5).
let cola: Promise<unknown> = Promise.resolve();

// R8: si los datos están corruptos se tratan como vacíos; las entradas inválidas se ignoran.
async function leer(): Promise<Almacenado> {
  const texto = await AsyncStorage.getItem(CLAVE);
  if (texto === null) {
    return {};
  }
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return {};
  }
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) {
    return {};
  }
  const validos: Almacenado = {};
  for (const [fecha, valor] of Object.entries(datos)) {
    const nivel = (valor as { nivel?: unknown } | null)?.nivel;
    if (
      FORMATO_FECHA.test(fecha) &&
      typeof nivel === 'string' &&
      NIVELES.includes(nivel as Nivel)
    ) {
      validos[fecha] = { nivel: nivel as Nivel };
    }
  }
  return validos;
}

function aLista(almacenado: Almacenado): DiaCumplido[] {
  return Object.keys(almacenado)
    .sort()
    .map((fecha) => ({ fecha, nivel: almacenado[fecha].nivel }));
}

export class RepositorioDiasCumplidosAsyncStorage
  implements RepositorioDiasCumplidos
{
  async obtenerTodos(): Promise<DiaCumplido[]> {
    return aLista(await leer());
  }

  guardarSiNoExiste(dia: DiaCumplido): Promise<ResultadoGuardado> {
    const tarea = cola.then(async (): Promise<ResultadoGuardado> => {
      const almacenado = await leer();
      const existente = almacenado[dia.fecha];
      if (existente) {
        return {
          dia: { fecha: dia.fecha, nivel: existente.nivel },
          creado: false,
          total: Object.keys(almacenado).length,
        };
      }
      almacenado[dia.fecha] = { nivel: dia.nivel };
      await AsyncStorage.setItem(CLAVE, JSON.stringify(almacenado));
      return { dia, creado: true, total: Object.keys(almacenado).length };
    });
    // Un fallo no debe bloquear los guardados siguientes.
    cola = tarea.catch(() => undefined);
    return tarea;
  }
}
