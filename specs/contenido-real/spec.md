# Spec · Contenido real de los 66 días (estructura, validación y activación)

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/contenido-real/spec.md`.
> No es una historia nueva: prepara el cumplimiento de HU-002 R15 y R16 con el contenido definitivo (396 piezas). Los **textos** los escribe y revisa quien se defina como autor; esta spec solo fija dónde van, cómo se validan y cuándo se activan.

## 1. Contexto
Hoy la sesión usa un banco de muestra (14 temas por disciplina, en orden aleatorio). El contenido real son **66 días × 3 niveles × 2 disciplinas = 396 piezas**, servidas en **modo secuencial** (el día n del ciclo lee el tema n). Esta spec define el formato de carga, un validador que dice qué falta o está mal, y una activación automática y segura: la app solo usa el contenido real cuando **todo** está completo, válido y revisado; mientras tanto sigue con la muestra.

## 2. Reglas de negocio

### Formato de carga
- **R1.** Hay un archivo JSON por disciplina en `src/infraestructura/contenido-real/` (`oracion-guiada.json` y `lectura-de-un-salmo.json`). Es la única fuente del contenido real.
- **R2.** Cada archivo tiene `disciplina`, `edicion` (solo para Salmos, por ejemplo "Reina-Valera 1909") y `dias`: una lista de 66 entradas con `dia` (1 a 66), `tema` (título interno), `estado` (`borrador` o `revisado`), `referencia` (solo Salmos) y `textos` con las claves "15 segundos", "1 minuto" y "5 minutos". Los tres textos de un día comparten tema; el nivel solo cambia la extensión (HU-002 R16b).
- **R3.** La plantilla inicial trae las 66 entradas por disciplina con los textos vacíos y todo en `borrador`.

### Errores (bloquean la activación)
- **R4. Estructura:** el contenido tiene las dos disciplinas, una vez cada una, y cada una tiene exactamente los días 1 a 66, sin saltos ni repetidos. Un dato con forma incorrecta se reporta como error, nunca lanza.
- **R5. Textos completos:** los tres niveles de cada día tienen texto (no vacío ni solo espacios).
- **R6. Extensión creciente:** en cada día el texto de 15 segundos es más corto que el de 1 minuto, y este más corto que el de 5 minutos (por número de caracteres).
- **R7. Sin repetidos:** dentro de una disciplina y un nivel no hay dos textos idénticos.
- **R8. Sin culpa:** ningún texto usa lenguaje de culpa: "atrasad…", "racha", "perdiste", "fallaste", "culpa" y "castig…" (salvo en la expresión "sin culpa" o "sin castig…"), "no cumpliste" ni "te falta…".
- **R9. Sin marcadores pendientes:** ningún texto contiene "TODO", "XXX", "PENDIENTE", "lorem ipsum" ni marcas vacías como "[...]" o "[…]".
- **R10. Citas de los Salmos:** cada día de "Lectura de un Salmo" tiene `referencia` (si falta o está vacía es `REFERENCIA_FALTANTE`, una cita por completar) con el formato "Salmo N", "Salmo N:V" o "Salmo N:V-V" (N de 1 a 150, versículos desde 1 y el final mayor que el inicio; si está escrita pero no cumple el formato es `REFERENCIA_INVALIDA`). No se repite la misma referencia entre días.
- **R11. Revisión:** todos los días están en estado `revisado`. Ese estado significa que la revisión pastoral comprobó los textos y, en los Salmos, la cita literal contra la edición indicada.

### Avisos (no bloquean)
- **R12. Extensión por nivel (palabras):** 15 segundos entre 8 y 40, 1 minuto entre 30 y 160, y 5 minutos entre 60 y 700. Son rangos amplios, para ajustarlos cuando haya autor.
- **R13. Mismo Salmo en varios días:** si dos días citan el mismo Salmo con versículos distintos, es un aviso (no un error).

### Informe y avance
- **R14.** El validador devuelve los problemas (con disciplina, día y nivel cuando aplica) y el **avance** por disciplina: textos escritos de 66 por nivel y días revisados de 66. `npm run contenido:validar` imprime ese informe en español: el avance, los errores que no son simplemente "falta escribir, citar o revisar" (con su día) y el conteo de lo pendiente. Con `--estricto` termina con error si hay errores.

### Activación automática
- **R15.** `crearContenidoActivo(habito)` usa el contenido real en **modo secuencial** solo si el validador no reporta errores. En cualquier otro caso usa el contenido de muestra en modo aleatorio, como hasta ahora. Nunca se mezclan: o se usa todo el real o todo el de muestra.
- **R16.** Con el contenido real activo, el día n del ciclo lee el tema n de la disciplina del hábito (HU-002 R9: pasado el día 66 se repite el 66, como hoy).
- **R17.** La pantalla de la sesión y sus tests no cambian: siguen recibiendo una función `ContenidoDelDia` (HU-002 R15).

## 3. Contrato
| Entrada de `validarContenidoReal(entrada)` | Tipo | Descripción |
|---|---|---|
| entrada | `unknown[]` | Los archivos JSON ya leídos, uno por disciplina |

| Salida | Tipo | Descripción |
|---|---|---|
| errores | `ProblemaDeContenido[]` | Bloquean la activación (R4 a R11) |
| avisos | `ProblemaDeContenido[]` | No bloquean (R12 y R13) |
| avance | por disciplina | escritos por nivel y revisados, sobre 66 |

`ProblemaDeContenido`: `{ codigo, mensaje, disciplina?, dia?, nivel? }`.
Códigos de error: `ESTRUCTURA_INVALIDA`, `DISCIPLINA_FALTANTE`, `DISCIPLINA_REPETIDA`, `DIA_FALTANTE`, `DIA_REPETIDO`, `TEXTO_VACIO`, `NIVEL_NO_CRECE`, `TEXTO_REPETIDO`, `LENGUAJE_DE_CULPA`, `MARCADOR_PENDIENTE`, `REFERENCIA_FALTANTE`, `REFERENCIA_INVALIDA`, `REFERENCIA_REPETIDA`, `NO_REVISADO`. Códigos de aviso: `LONGITUD_FUERA_DE_RANGO`, `SALMO_REPETIDO`.

`bancoDeContenidoReal(entrada)`: devuelve un `BancoDeContenido` si no hay errores y `null` si los hay.

## 4. Fuera de alcance
- Escribir o revisar los textos (los hace el autor y la revisión pastoral).
- Una hoja de cálculo (CSV) para editar: se agrega solo si quien escribe no usa JSON.
- Verificar la cita literal de los Salmos con una herramienta: la comprueba una persona al marcar `revisado`.
- Qué ocurre al completar el ciclo de 66 días (Should del PRD).

## 5. Preguntas abiertas
- Autor, revisión pastoral y plazo del contenido real (decisión de producto pendiente).
- Ajustar los rangos de extensión (R12) cuando haya autor.
