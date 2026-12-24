// Validación y carga del contenido real de los 66 días. Dominio puro.
// Reglas: specs/contenido-real/spec.md.
//
// Este archivo solo importa TIPOS (se borran al compilar) y no tiene dependencias de ejecución:
// así también lo puede ejecutar Node directamente desde `npm run contenido:validar`.

import type { Disciplina } from './configurar-habito';
import type { BancoDeContenido, TextosDelDia } from './contenido';
import type { Nivel } from './dias-cumplidos';
import type { VersionConTexto, Versiculo } from './version-biblica';

// Igual a TOTAL_DIAS_CICLO (ciclo.ts); una prueba comprueba que coincidan.
export const DIAS_DEL_CONTENIDO = 66;

const DISCIPLINAS: Disciplina[] = ['Oración guiada', 'Lectura de un Salmo'];
const NIVELES: Nivel[] = ['15 segundos', '1 minuto', '5 minutos'];

// R12: rangos amplios, en palabras, para ajustar cuando haya autor.
const RANGO_DE_PALABRAS: Record<Nivel, { minimo: number; maximo: number }> = {
  '15 segundos': { minimo: 8, maximo: 40 },
  '1 minuto': { minimo: 30, maximo: 160 },
  '5 minutos': { minimo: 60, maximo: 700 },
};

export type CodigoDeError =
  | 'ESTRUCTURA_INVALIDA'
  | 'DISCIPLINA_FALTANTE'
  | 'DISCIPLINA_REPETIDA'
  | 'DIA_FALTANTE'
  | 'DIA_REPETIDO'
  | 'TEXTO_VACIO'
  | 'NIVEL_NO_CRECE'
  | 'TEXTO_REPETIDO'
  | 'LENGUAJE_DE_CULPA'
  | 'MARCADOR_PENDIENTE'
  | 'REFERENCIA_FALTANTE'
  | 'REFERENCIA_INVALIDA'
  | 'REFERENCIA_REPETIDA'
  | 'MARCADOR_DE_VERSICULO'
  | 'VERSICULO_CLAVE_FALTANTE'
  | 'VERSICULO_CLAVE_INVALIDO'
  | 'CITA_SIN_VERSICULOS'
  | 'NO_REVISADO';

export type CodigoDeAviso = 'LONGITUD_FUERA_DE_RANGO' | 'SALMO_REPETIDO';

export type ProblemaDeContenido = {
  codigo: CodigoDeError | CodigoDeAviso;
  mensaje: string;
  disciplina?: Disciplina;
  dia?: number;
  nivel?: Nivel;
};

export type AvanceDeDisciplina = {
  escritos: Record<Nivel, number>;
  revisados: number;
};

export type ResultadoDeValidacion = {
  errores: ProblemaDeContenido[];
  avisos: ProblemaDeContenido[];
  avance: Record<Disciplina, AvanceDeDisciplina>;
};

// Códigos que solo dicen "falta escribir, citar o revisar": el informe los cuenta en vez de listarlos.
const CODIGOS_PENDIENTES: string[] = [
  'TEXTO_VACIO',
  'REFERENCIA_FALTANTE',
  'VERSICULO_CLAVE_FALTANTE',
  'NO_REVISADO',
];

// R18: dónde inserta la app el versículo de la versión elegida. {{versiculo}} es el versículo
// clave del día (15 segundos) y {{pasaje}} es la cita completa (1 y 5 minutos).
const MARCADOR_VERSICULO = '{{versiculo}}';
const MARCADOR_PASAJE = '{{pasaje}}';
const MARCADOR_ESPERADO: Record<Nivel, string> = {
  '15 segundos': MARCADOR_VERSICULO,
  '1 minuto': MARCADOR_PASAJE,
  '5 minutos': MARCADOR_PASAJE,
};
const CUALQUIER_MARCADOR = /\{\{[^{}]*\}\}/g;

const marcadoresDe = (texto: string): string[] => texto.match(CUALQUIER_MARCADOR) ?? [];
// Lo que escribe el autor: el texto sin los marcadores. Es lo que se mide y se revisa.
const textoPropio = (texto: string): string => texto.replace(CUALQUIER_MARCADOR, '').trim();

// R8. "culpa" y "castig…" se aceptan en la expresión de gracia "sin culpa" o "sin castigo".
const LENGUAJE_DE_CULPA =
  /(?<![\p{L}])(?:atrasad[oa]s?|rachas?|perdiste|fallaste|(?<!sin )(?:culpa|castig\p{L}*)|no cumpliste|te falta(?:n)?)(?![\p{L}])/iu;

// R9. TODO y PENDIENTE solo en mayúsculas (en minúsculas son palabras normales del español).
const MARCADOR_EN_MAYUSCULAS = /(?<![\p{L}])(?:TODO|PENDIENTE)(?![\p{L}])/u;
const MARCADOR_SIN_DISTINGUIR = /(?<![\p{L}])xxx(?![\p{L}])|lorem ipsum|\[\s*(?:\.{3}|…)?\s*\]/iu;

// R10. "Salmo N", "Salmo N:V" o "Salmo N:V-V".
const FORMATO_REFERENCIA = /^Salmo (\d{1,3})(?::(\d{1,3})(?:-(\d{1,3}))?)?$/;

type DiaLeido = {
  dia: number;
  estado: string;
  referencia: string;
  versiculoClave: unknown;
  textos: Record<Nivel, string>;
};

// R20: las citas que trae cada versión incluida en la app.
export type CitasDeUnaVersion = { id: string; citas: readonly string[] };

export type OpcionesDeValidacion = { versiones?: readonly CitasDeUnaVersion[] };

type Registro = Record<string, unknown>;

const esRegistro = (valor: unknown): valor is Registro =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor);

const esDisciplina = (valor: unknown): valor is Disciplina =>
  typeof valor === 'string' && (DISCIPLINAS as string[]).includes(valor);

const cadena = (valor: unknown): string => (typeof valor === 'string' ? valor : '');

const palabras = (texto: string): number => texto.trim().split(/\s+/).filter(Boolean).length;

function avanceVacio(): Record<Disciplina, AvanceDeDisciplina> {
  const vacio = (): AvanceDeDisciplina => ({
    escritos: { '15 segundos': 0, '1 minuto': 0, '5 minutos': 0 },
    revisados: 0,
  });
  return { 'Oración guiada': vacio(), 'Lectura de un Salmo': vacio() };
}

function leerDia(entrada: unknown): DiaLeido | null {
  if (!esRegistro(entrada) || typeof entrada.dia !== 'number') {
    return null;
  }
  const textos: Registro = esRegistro(entrada.textos) ? entrada.textos : {};
  return {
    dia: entrada.dia,
    estado: cadena(entrada.estado),
    referencia: cadena(entrada.referencia).trim(),
    versiculoClave: entrada.versiculoClave,
    textos: {
      '15 segundos': cadena(textos['15 segundos']),
      '1 minuto': cadena(textos['1 minuto']),
      '5 minutos': cadena(textos['5 minutos']),
    },
  };
}

// Normaliza una referencia válida a "Salmo N", "Salmo N:V" o "Salmo N:V-V"; null si es inválida.
function normalizarReferencia(
  referencia: string,
): { clave: string; salmo: number; inicio: number | null; fin: number | null } | null {
  const partes = FORMATO_REFERENCIA.exec(referencia);
  if (!partes) {
    return null;
  }
  const salmo = Number(partes[1]);
  const inicio = partes[2] === undefined ? null : Number(partes[2]);
  const fin = partes[3] === undefined ? null : Number(partes[3]);
  if (salmo < 1 || salmo > 150 || (inicio !== null && inicio < 1)) {
    return null;
  }
  if (fin !== null && inicio !== null && fin <= inicio) {
    return null;
  }
  const clave =
    inicio === null
      ? `Salmo ${salmo}`
      : fin === null
        ? `Salmo ${salmo}:${inicio}`
        : `Salmo ${salmo}:${inicio}-${fin}`;
  return { clave, salmo, inicio, fin };
}

export function validarContenidoReal(
  entrada: unknown,
  opciones: OpcionesDeValidacion = {},
): ResultadoDeValidacion {
  const errores: ProblemaDeContenido[] = [];
  const avisos: ProblemaDeContenido[] = [];
  const avance = avanceVacio();

  if (!Array.isArray(entrada)) {
    errores.push({
      codigo: 'ESTRUCTURA_INVALIDA',
      mensaje: 'El contenido debe ser una lista con un archivo por disciplina.',
    });
    return { errores, avisos, avance };
  }

  const vistas = new Set<Disciplina>();
  for (const archivo of entrada) {
    if (!esRegistro(archivo) || !esDisciplina(archivo.disciplina) || !Array.isArray(archivo.dias)) {
      errores.push({
        codigo: 'ESTRUCTURA_INVALIDA',
        mensaje: 'Cada archivo necesita una disciplina conocida y una lista de días.',
      });
      continue;
    }
    const disciplina = archivo.disciplina;
    if (vistas.has(disciplina)) {
      errores.push({
        codigo: 'DISCIPLINA_REPETIDA',
        disciplina,
        mensaje: `La disciplina "${disciplina}" aparece más de una vez.`,
      });
      continue;
    }
    vistas.add(disciplina);
    validarDisciplina(disciplina, archivo.dias, errores, avisos, avance[disciplina], opciones);
  }

  for (const disciplina of DISCIPLINAS) {
    if (!vistas.has(disciplina)) {
      errores.push({
        codigo: 'DISCIPLINA_FALTANTE',
        disciplina,
        mensaje: `Falta el contenido de "${disciplina}".`,
      });
    }
  }
  return { errores, avisos, avance };
}

function validarDisciplina(
  disciplina: Disciplina,
  entradas: unknown[],
  errores: ProblemaDeContenido[],
  avisos: ProblemaDeContenido[],
  avance: AvanceDeDisciplina,
  opciones: OpcionesDeValidacion,
): void {
  const error = (codigo: CodigoDeError, mensaje: string, dia?: number, nivel?: Nivel) =>
    errores.push({ codigo, mensaje, disciplina, dia, nivel });
  const aviso = (codigo: CodigoDeAviso, mensaje: string, dia: number, nivel?: Nivel) =>
    avisos.push({ codigo, mensaje, disciplina, dia, nivel });

  const dias: DiaLeido[] = [];
  const numeros = new Set<number>();
  for (const entrada of entradas) {
    const leido = leerDia(entrada);
    if (!leido || !Number.isInteger(leido.dia) || leido.dia < 1 || leido.dia > DIAS_DEL_CONTENIDO) {
      error(
        'ESTRUCTURA_INVALIDA',
        `Hay una entrada sin un número de día entero de 1 a ${DIAS_DEL_CONTENIDO}.`,
      );
      continue;
    }
    if (numeros.has(leido.dia)) {
      error('DIA_REPETIDO', `El día ${leido.dia} aparece más de una vez.`, leido.dia);
      continue;
    }
    numeros.add(leido.dia);
    dias.push(leido);
  }
  for (let n = 1; n <= DIAS_DEL_CONTENIDO; n++) {
    if (!numeros.has(n)) {
      error('DIA_FALTANTE', `Falta el día ${n}.`, n);
    }
  }

  dias.sort((a, b) => a.dia - b.dia);
  const textosVistos: Record<Nivel, Map<string, number>> = {
    '15 segundos': new Map(),
    '1 minuto': new Map(),
    '5 minutos': new Map(),
  };
  const referenciasVistas = new Map<string, number>();
  const salmosVistos = new Set<number>();

  for (const d of dias) {
    if (d.estado === 'revisado') {
      avance.revisados += 1;
    } else {
      error('NO_REVISADO', `El día ${d.dia} no está revisado.`, d.dia);
    }

    for (const nivel of NIVELES) {
      const texto = d.textos[nivel].trim();
      if (texto === '') {
        error('TEXTO_VACIO', `Falta el texto de ${nivel} del día ${d.dia}.`, d.dia, nivel);
        continue;
      }

      // R18: los Salmos llevan su marcador (una vez y el de su nivel); Oración guiada, ninguno.
      const marcadores = marcadoresDe(texto);
      if (disciplina === 'Lectura de un Salmo') {
        if (marcadores.length !== 1 || marcadores[0] !== MARCADOR_ESPERADO[nivel]) {
          error(
            'MARCADOR_DE_VERSICULO',
            `El texto de ${nivel} del día ${d.dia} debe llevar ${MARCADOR_ESPERADO[nivel]} una sola vez y ningún otro marcador.`,
            d.dia,
            nivel,
          );
        }
      } else if (marcadores.length > 0) {
        error(
          'MARCADOR_DE_VERSICULO',
          `El texto de ${nivel} del día ${d.dia} no debe llevar marcadores: solo los Salmos los usan.`,
          d.dia,
          nivel,
        );
      }
      // Lo que se mide y se revisa es lo que escribe el autor, sin los marcadores.
      const propio = textoPropio(texto);
      if (propio === '') {
        error(
          'TEXTO_VACIO',
          `El texto de ${nivel} del día ${d.dia} solo tiene un marcador: falta lo que escribe el autor.`,
          d.dia,
          nivel,
        );
        continue;
      }
      avance.escritos[nivel] += 1;

      if (LENGUAJE_DE_CULPA.test(propio)) {
        error(
          'LENGUAJE_DE_CULPA',
          `El texto de ${nivel} del día ${d.dia} usa lenguaje de culpa.`,
          d.dia,
          nivel,
        );
      }
      if (MARCADOR_EN_MAYUSCULAS.test(texto) || MARCADOR_SIN_DISTINGUIR.test(texto)) {
        error(
          'MARCADOR_PENDIENTE',
          `El texto de ${nivel} del día ${d.dia} tiene un marcador sin resolver.`,
          d.dia,
          nivel,
        );
      }
      const anterior = textosVistos[nivel].get(texto);
      if (anterior === undefined) {
        textosVistos[nivel].set(texto, d.dia);
      } else {
        error(
          'TEXTO_REPETIDO',
          `El texto de ${nivel} del día ${d.dia} es igual al del día ${anterior}.`,
          d.dia,
          nivel,
        );
      }

      const { minimo, maximo } = RANGO_DE_PALABRAS[nivel];
      const cantidad = palabras(propio);
      if (cantidad < minimo || cantidad > maximo) {
        aviso(
          'LONGITUD_FUERA_DE_RANGO',
          `El texto de ${nivel} del día ${d.dia} tiene ${cantidad} palabras (rango sugerido: ${minimo} a ${maximo}).`,
          d.dia,
          nivel,
        );
      }
    }

    const [corto, medio, largo] = NIVELES.map((nivel) => textoPropio(d.textos[nivel]));
    if (corto && medio && largo && !(corto.length < medio.length && medio.length < largo.length)) {
      error(
        'NIVEL_NO_CRECE',
        `En el día ${d.dia} cada nivel debe ser más largo que el anterior.`,
        d.dia,
      );
    }

    if (disciplina === 'Lectura de un Salmo') {
      const referencia = normalizarReferencia(d.referencia);
      if (d.referencia === '') {
        error('REFERENCIA_FALTANTE', `Falta la referencia del día ${d.dia}.`, d.dia);
        continue;
      }
      if (!referencia) {
        error(
          'REFERENCIA_INVALIDA',
          `La referencia del día ${d.dia} no tiene el formato "Salmo N", "Salmo N:V" o "Salmo N:V-V" (Salmo 1 a 150).`,
          d.dia,
        );
        continue;
      }
      // R19: el versículo clave, dentro de la cita (se pide cuando la cita ya está puesta).
      const clave = d.versiculoClave;
      if (clave === undefined || clave === null) {
        error(
          'VERSICULO_CLAVE_FALTANTE',
          `Falta el versículo clave del día ${d.dia} (el que se muestra en 15 segundos).`,
          d.dia,
        );
      } else {
        const ultimo = referencia.fin ?? referencia.inicio;
        const dentro =
          referencia.inicio === null ||
          (typeof clave === 'number' && clave >= referencia.inicio && clave <= (ultimo ?? 0));
        if (typeof clave !== 'number' || !Number.isInteger(clave) || clave < 1 || !dentro) {
          error(
            'VERSICULO_CLAVE_INVALIDO',
            `El versículo clave del día ${d.dia} debe ser un número entero de la cita "${referencia.clave}".`,
            d.dia,
          );
        }
      }
      // R20: la cita tiene que estar en cada versión incluida en la app.
      for (const version of opciones.versiones ?? []) {
        if (!version.citas.includes(referencia.clave)) {
          error(
            'CITA_SIN_VERSICULOS',
            `La cita "${referencia.clave}" del día ${d.dia} no está en la versión "${version.id}".`,
            d.dia,
          );
        }
      }

      const previo = referenciasVistas.get(referencia.clave);
      if (previo !== undefined) {
        error(
          'REFERENCIA_REPETIDA',
          `La referencia "${referencia.clave}" del día ${d.dia} ya se usó en el día ${previo}.`,
          d.dia,
        );
      } else {
        referenciasVistas.set(referencia.clave, d.dia);
        if (salmosVistos.has(referencia.salmo)) {
          aviso(
            'SALMO_REPETIDO',
            `El Salmo ${referencia.salmo} ya aparece en otro día (con otros versículos).`,
            d.dia,
          );
        }
      }
      salmosVistos.add(referencia.salmo);
    }
  }
}

type DatosDelSalmo = {
  referencia: string; // la cita completa, por ejemplo "Salmo 23:1-3"
  versiculoClave: number;
  pasaje: readonly Versiculo[];
  nombreVersion: string;
};

// R21: pone los versículos de una versión donde la plantilla tiene su marcador. Sin números de
// versículo y con la cita al pie ("Salmo 23:1-3 · Reina-Valera 1909"). {{versiculo}} usa solo el
// versículo clave (y cita ese versículo); si no está en el pasaje, usa el primero. Un texto sin
// marcador queda igual.
export function componerTextoDeSalmo(plantilla: string, datos: DatosDelSalmo): string {
  const { referencia, versiculoClave, pasaje, nombreVersion } = datos;
  const clave = pasaje.find((v) => v.n === versiculoClave) ?? pasaje[0];
  const numeroDelSalmo = /^Salmo (\d+)/.exec(referencia)?.[1] ?? '';
  const bloque = (versiculos: readonly Versiculo[], cita: string) =>
    `${versiculos.flatMap((v) => v.lineas).join('\n')}\n\n${cita} · ${nombreVersion}`;

  // split/join en lugar de replace: los versículos no se interpretan ($&, $1…).
  return plantilla
    .split(MARCADOR_PASAJE)
    .join(bloque(pasaje, referencia))
    .split(MARCADOR_VERSICULO)
    .join(clave ? bloque([clave], `Salmo ${numeroDelSalmo}:${clave.n}`) : '');
}

export type OpcionesDeBanco = {
  // Las versiones incluidas en la app, con su texto. Sin ellas, el banco conserva los marcadores.
  versiones?: readonly VersionConTexto[];
  // La versión en la que se compone el texto; si no está entre las incluidas, la primera.
  version?: string;
};

// R15: el banco solo existe si no hay ningún error. Ordena los temas por día y recorta los textos.
// R20 y R21: con `versiones`, además exige que cada cita esté en todas y compone el texto de los
// Salmos con la versión elegida.
export function bancoDeContenidoReal(
  entrada: unknown,
  opciones: OpcionesDeBanco = {},
): BancoDeContenido | null {
  const versiones = opciones.versiones;
  const validacion = validarContenidoReal(entrada, {
    versiones: versiones?.map((v) => ({ id: v.id, citas: Object.keys(v.pasajes) })),
  });
  if (validacion.errores.length > 0 || !Array.isArray(entrada)) {
    return null;
  }
  const elegida = versiones?.find((v) => v.id === opciones.version) ?? versiones?.[0];

  const banco: Partial<BancoDeContenido> = {};
  for (const archivo of entrada as Registro[]) {
    const disciplina = archivo.disciplina as Disciplina;
    const dias = (archivo.dias as unknown[])
      .map((d) => leerDia(d) as DiaLeido)
      .sort((a, b) => a.dia - b.dia);
    banco[disciplina] = dias.map((d): TextosDelDia => {
      const componer = (texto: string): string => {
        const limpio = texto.trim();
        const referencia = normalizarReferencia(d.referencia)?.clave;
        const pasaje = referencia === undefined ? undefined : elegida?.pasajes[referencia];
        if (disciplina !== 'Lectura de un Salmo' || !elegida || referencia === undefined || !pasaje) {
          return limpio;
        }
        return componerTextoDeSalmo(limpio, {
          referencia,
          versiculoClave: d.versiculoClave as number,
          pasaje,
          nombreVersion: elegida.nombre,
        });
      };
      return {
        '15 segundos': componer(d.textos['15 segundos']),
        '1 minuto': componer(d.textos['1 minuto']),
        '5 minutos': componer(d.textos['5 minutos']),
      };
    });
  }
  return banco as BancoDeContenido;
}

// R14: informe en español para `npm run contenido:validar`.
export function informeDeContenido(resultado: ResultadoDeValidacion): string {
  const lineas: string[] = [`Contenido real de los ${DIAS_DEL_CONTENIDO} días`, ''];

  for (const disciplina of DISCIPLINAS) {
    const { escritos, revisados } = resultado.avance[disciplina];
    const porNivel = NIVELES.map((n) => `${n}: ${escritos[n]}/${DIAS_DEL_CONTENIDO}`).join(' · ');
    lineas.push(
      disciplina,
      `  Escritos: ${porNivel}`,
      `  Revisados: ${revisados}/${DIAS_DEL_CONTENIDO}`,
      '',
    );
  }

  const pendientes = resultado.errores.filter((e) => CODIGOS_PENDIENTES.includes(e.codigo));
  const otros = resultado.errores.filter((e) => !CODIGOS_PENDIENTES.includes(e.codigo));
  const sinEscribir = pendientes.filter((e) => e.codigo === 'TEXTO_VACIO').length;
  const sinCitar = pendientes.filter(
    (e) => e.codigo === 'REFERENCIA_FALTANTE' || e.codigo === 'VERSICULO_CLAVE_FALTANTE',
  ).length;
  const sinRevisar = pendientes.filter((e) => e.codigo === 'NO_REVISADO').length;
  lineas.push(
    `Pendiente: ${sinEscribir} textos por escribir, ${sinCitar} citas por completar y ${sinRevisar} días por revisar.`,
  );

  if (otros.length > 0) {
    lineas.push('', `Errores a corregir (${otros.length}):`);
    for (const e of otros) {
      const donde = [e.disciplina, e.dia === undefined ? null : `día ${e.dia}`, e.nivel]
        .filter(Boolean)
        .join(', ');
      lineas.push(`  - ${donde ? `${donde}: ` : ''}[${e.codigo}] ${e.mensaje}`);
    }
  }
  if (resultado.avisos.length > 0) {
    lineas.push('', `Avisos (${resultado.avisos.length}), no bloquean:`);
    for (const a of resultado.avisos) {
      lineas.push(`  - ${a.disciplina ?? ''}, día ${a.dia}: ${a.mensaje}`);
    }
  }

  lineas.push(
    '',
    resultado.errores.length === 0
      ? 'Estado: el contenido real está completo y revisado; se activa automáticamente.'
      : 'Estado: todavía no se activa; la app sigue con el contenido de muestra.',
  );
  return lineas.join('\n');
}
