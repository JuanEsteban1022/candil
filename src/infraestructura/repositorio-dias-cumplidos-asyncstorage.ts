// Almacenamiento local de los días cumplidos con AsyncStorage (ADR-0001: datos solo en el dispositivo).
// Reglas: specs/HU-002/spec.md (R4, R5, R6 y R8) y specs/HU-003/spec.md (R3, R5, R7 y R8).
//
// Formato: un único objeto JSON { "AAAA-MM-DD": { "nivel": "…", "disciplina"?: "…", "emocion"?: "…" } }.
// La fecha es la clave, así que un día no puede estar dos veces. `disciplina` (HU-007) y `emocion`
// (HU-003) son opcionales: los días guardados antes no las tienen y siguen siendo válidos, sin
// migración.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { esDisciplina } from '../dominio/configurar-habito';
import type { Disciplina } from '../dominio/configurar-habito';
import type {
  DiaCumplido,
  Emocion,
  Nivel,
  RepositorioDiasCumplidos,
  ResultadoEmocion,
  ResultadoGuardado,
} from '../dominio/dias-cumplidos';

const CLAVE = 'candil:dias-cumplidos';
const NIVELES: Nivel[] = ['15 segundos', '1 minuto', '5 minutos'];
const EMOCIONES: Emocion[] = ['En paz', 'Agradecido', 'Fortalecido'];
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

type Entrada = { nivel: Nivel; disciplina?: Disciplina; emocion?: Emocion };
type Almacenado = Record<string, Entrada>;

// Cola compartida por todas las instancias: guardar es una lectura seguida de una escritura,
// así que se serializa para que dos toques seguidos no se pisen ni pierdan otros días (R5, R8).
let cola: Promise<unknown> = Promise.resolve();

function encolar<T>(tarea: () => Promise<T>): Promise<T> {
  const resultado = cola.then(tarea);
  // Un fallo no debe bloquear los guardados siguientes.
  cola = resultado.catch(() => undefined);
  return resultado;
}

// R8 (HU-002) y R7 (HU-003): si los datos están corruptos se tratan como vacíos; las entradas
// inválidas se ignoran; una emoción inválida se ignora pero el día se conserva.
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
    const bruto = valor as { nivel?: unknown; disciplina?: unknown; emocion?: unknown } | null;
    const nivel = bruto?.nivel;
    if (
      !FORMATO_FECHA.test(fecha) ||
      typeof nivel !== 'string' ||
      !NIVELES.includes(nivel as Nivel)
    ) {
      continue;
    }
    // Una disciplina o una emoción inválidas se ignoran, pero el día se conserva.
    const emocion = bruto?.emocion;
    const disciplina = bruto?.disciplina;
    validos[fecha] = {
      nivel: nivel as Nivel,
      ...(esDisciplina(disciplina) ? { disciplina } : {}),
      ...(EMOCIONES.includes(emocion as Emocion) ? { emocion: emocion as Emocion } : {}),
    };
  }
  return validos;
}

function aDia(fecha: string, entrada: Entrada): DiaCumplido {
  return {
    fecha,
    nivel: entrada.nivel,
    ...(entrada.disciplina ? { disciplina: entrada.disciplina } : {}),
    ...(entrada.emocion ? { emocion: entrada.emocion } : {}),
  };
}

function aLista(almacenado: Almacenado): DiaCumplido[] {
  return Object.keys(almacenado)
    .sort()
    .map((fecha) => aDia(fecha, almacenado[fecha]));
}

export class RepositorioDiasCumplidosAsyncStorage
  implements RepositorioDiasCumplidos
{
  async obtenerTodos(): Promise<DiaCumplido[]> {
    return aLista(await leer());
  }

  guardarSiNoExiste(dia: DiaCumplido): Promise<ResultadoGuardado> {
    return encolar(async (): Promise<ResultadoGuardado> => {
      const almacenado = await leer();
      const existente = almacenado[dia.fecha];
      if (existente) {
        return {
          dia: aDia(dia.fecha, existente),
          creado: false,
          total: Object.keys(almacenado).length,
        };
      }
      almacenado[dia.fecha] = {
        nivel: dia.nivel,
        ...(esDisciplina(dia.disciplina) ? { disciplina: dia.disciplina } : {}),
      };
      await AsyncStorage.setItem(CLAVE, JSON.stringify(almacenado));
      return {
        dia: aDia(dia.fecha, almacenado[dia.fecha]),
        creado: true,
        total: Object.keys(almacenado).length,
      };
    });
  }

  // HU-003 R3: la primera emoción gana. Devuelve null si ese día no existe.
  guardarEmocionSiNoHay(
    fecha: string,
    emocion: Emocion,
  ): Promise<ResultadoEmocion | null> {
    return encolar(async (): Promise<ResultadoEmocion | null> => {
      const almacenado = await leer();
      const existente = almacenado[fecha];
      if (!existente) {
        return null;
      }
      if (existente.emocion) {
        return { dia: aDia(fecha, existente), aplicada: false };
      }
      almacenado[fecha] = { ...existente, emocion };
      await AsyncStorage.setItem(CLAVE, JSON.stringify(almacenado));
      return { dia: aDia(fecha, almacenado[fecha]), aplicada: true };
    });
  }
}
