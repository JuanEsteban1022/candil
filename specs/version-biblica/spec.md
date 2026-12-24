# Spec · Elegir la versión bíblica de los Salmos

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/version-biblica/spec.md`. No tiene historia numerada: nace de una petición de la persona dueña del producto (2026-12-24). Decisión en `docs/adr/0004-version-biblica-del-salmo.md`.

## 1. Contexto
Lectura de un Salmo muestra el texto del Salmo del día. La persona puede elegir en qué **versión bíblica** lo lee. Solo hay versiones de dominio público y su texto va dentro de la app (ADR-0004). La versión por defecto es la Reina-Valera 1909. Al empezar solo hay una incluida, así que el selector se oculta hasta que haya al menos dos.

Se construye por partes: **(a)** el dominio, **(b)** el guardado y los archivos de versículos, **(c)** el selector en Ajustes y **(d)** el molde de los textos de los Salmos (marcadores, versículo clave y composición), que se especifica en `specs/contenido-real` (R18 a R21).

## 2. Criterios de aceptación

```gherkin
Escenario: Por defecto se lee en la Reina-Valera 1909
  Dado que Daniela nunca eligió una versión
  Cuando abre la sesión de Lectura de un Salmo
  Entonces ve el versículo en la "Reina-Valera 1909"

Escenario: Elegir otra versión cambia solo el texto bíblico
  Dado que hay dos versiones incluidas y Daniela lee en la "Reina-Valera 1909"
  Cuando elige la otra en Ajustes
  Entonces el Salmo del día se muestra en la versión elegida
  Y la invitación y los pasos del nivel son los mismos

Escenario: La elección se recuerda
  Dado que Daniela eligió una versión en Ajustes
  Cuando cierra y vuelve a abrir la app
  Entonces el Salmo se muestra en esa versión

Escenario: Con una sola versión no se ofrece elegir
  Dado que hay una sola versión incluida
  Cuando Daniela abre Ajustes
  Entonces no ve la sección "Versión de los Salmos"

Escenario: Una versión guardada que ya no existe
  Dado que la versión guardada de Daniela ya no está incluida en la app
  Cuando abre la sesión de Lectura de un Salmo
  Entonces el Salmo se muestra en la "Reina-Valera 1909"
  Y no ve ningún error

Escenario: Oración guiada no depende de la versión
  Dado que Daniela eligió una versión distinta de la por defecto
  Cuando hace la sesión de Oración guiada
  Entonces el texto es el de siempre
```

## 3. Reglas de negocio
- **R1.** Hay un **catálogo** de versiones. Cada una tiene `id`, `nombre` y una `descripcion` corta. El `id` de la por defecto es `rvr09`.
- **R2.** La versión por defecto es la Reina-Valera 1909.
- **R3.** La versión que se usa es la guardada si existe y está entre las incluidas en la app. Si no hay guardada, o ya no existe, o no está incluida, se usa la por defecto, sin error ni aviso.
- **R4.** El selector se ofrece **solo si hay dos o más** versiones incluidas.
- **R5.** El selector va en Ajustes, en la sección "Versión de los Salmos", visible para todas las personas, porque cualquiera puede hacer un día la lectura de un Salmo (HU-007).
- **R6.** Elegir una versión la guarda al instante en el dispositivo, sin botón de guardar (como la disciplina habitual, HU-007 R2).
- **R7.** La versión cambia solo el texto bíblico. La invitación y los pasos de cada nivel son los mismos para todas las versiones.
- **R8.** La versión no influye en el anillo, los días cumplidos, el día del ciclo ni los recordatorios, y **nunca se envía** en RT-01.
- **R9.** Solo se incluyen versiones de dominio público (ADR-0004).
- **R10.** El texto de cada versión se guarda en la ortografía actual del español, sin cambiar palabras ni sintaxis, y con el nombre "Jehová" intacto en la Reina-Valera 1909.
- **R11.** Los textos de los Salmos llevan un marcador donde va el versículo (`{{versiculo}}` en 15 segundos y `{{pasaje}}` en 1 y 5 minutos). La app lo sustituye por el texto de la versión elegida, **sin números de versículo** y con la cita al pie ("Salmo 23:1-3 · Reina-Valera 1909"). Cada día de Salmo tiene un `versiculoClave`. Reglas completas en `specs/contenido-real` (R18 a R21).
- **R12.** El contenido real de los Salmos no se activa si alguna versión incluida no trae una de sus citas (`specs/contenido-real` R20).

## 4. Contrato (parte a · dominio)
| Función | Entrada | Salida |
|---|---|---|
| `versionElegida(guardada, disponibles?)` | el valor guardado (de cualquier tipo) y las versiones incluidas (por defecto, todo el catálogo) | el `id` de la versión a usar (R3) |
| `seOfreceElegirVersion(disponibles)` | las versiones incluidas | `true` si hay dos o más (R4) |

`VERSIONES_BIBLICAS` es el catálogo y `VERSION_POR_DEFECTO` es `"rvr09"`.

## 4b. Contrato (parte b · versículos y guardado)
**Archivos de versículos.** Uno por versión incluida, en `src/infraestructura/versiculos/<id>.json`:

```json
{ "version": "rvr09",
  "pasajes": { "Salmo 23:1-3": [ { "n": 1, "lineas": ["Jehová es mi pastor; nada me faltará."] } ] } }
```

La clave es la `referencia` del día en `lectura-de-un-salmo.json`; `n` es el número del versículo y `lineas` conserva los cortes de línea de la poesía. El archivo no lleva ningún marcador de la fuente. Se genera con `node scripts/preparar-versiculos.mjs <crudo> <version>` a partir de lo que baja API.Bible (`docs/contenido/versiculos-<crudo>.json`).

**Ortografía.** El texto se pasa a la ortografía actual (R10) y se deja el detalle de cada cambio en `docs/contenido/cambios-ortografia-<version>.md` para revisarlo. Solo se corrige ortografía: no cambian palabras ni sintaxis (se conservan formas como "Acordaréme"). Cada regla declara cuántas veces debe aplicarse y, si no coincide, el script no escribe nada.

| Función o clase | Entrada | Salida |
|---|---|---|
| `versionesDisponibles()` | — | las versiones del catálogo que están incluidas en la app, en orden |
| `pasajeDe(version, referencia)` | el `id` de la versión y la cita | los versículos, o `undefined` si la versión o la cita no existen |
| `RepositorioVersionBiblicaAsyncStorage` | — | `guardar(id)` y `obtener()` (`null` si no hay una elegida o lo guardado no es un texto con contenido), en la clave `candil:version-biblica` |

## 5. Fuera de alcance
- Incluir versiones con licencia Creative Commons con condiciones o con copyright.
- Elegir la versión durante el onboarding.
- Consultar un texto a una API en tiempo real.

## 6. Preguntas abiertas
- ¿Se incluye `spabes` (*Simple Spanish*, CC0) como segunda versión? Antes hay que leer sus 66 pasajes y confirmar que sirven al tono del producto.
- (Resuelta) El molde de los textos de Lectura de un Salmo es el de la parte **(d)**: marcadores `{{versiculo}}` y `{{pasaje}}`, `versiculoClave` y composición en `specs/contenido-real` (R18 a R21).
