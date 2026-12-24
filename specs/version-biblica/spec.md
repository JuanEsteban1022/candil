# Spec · Elegir la versión bíblica de los Salmos

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/version-biblica/spec.md`. No tiene historia numerada: nace de una petición de la persona dueña del producto (2026-12-24). Decisión en `docs/adr/0004-version-biblica-del-salmo.md`.

## 1. Contexto
Lectura de un Salmo muestra el texto del Salmo del día. La persona puede elegir en qué **versión bíblica** lo lee. Solo hay versiones de dominio público y su texto va dentro de la app (ADR-0004). La versión por defecto es la Reina-Valera 1909. Al empezar solo hay una incluida, así que el selector se oculta hasta que haya al menos dos.

Se construye por partes: **(a)** el dominio (esta primera entrega), **(b)** el guardado y los archivos de versículos, **(c)** el selector en Ajustes y **(d)** los textos de los Salmos sobre el molde nuevo.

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

## 4. Contrato (parte a · dominio)
| Función | Entrada | Salida |
|---|---|---|
| `versionElegida(guardada, disponibles?)` | el valor guardado (de cualquier tipo) y las versiones incluidas (por defecto, todo el catálogo) | el `id` de la versión a usar (R3) |
| `seOfreceElegirVersion(disponibles)` | las versiones incluidas | `true` si hay dos o más (R4) |

`VERSIONES_BIBLICAS` es el catálogo y `VERSION_POR_DEFECTO` es `"rvr09"`.

## 5. Fuera de alcance
- Incluir versiones con licencia Creative Commons con condiciones o con copyright.
- Elegir la versión durante el onboarding.
- Consultar un texto a una API en tiempo real.

## 6. Preguntas abiertas
- ¿Se incluye `spabes` (*Simple Spanish*, CC0) como segunda versión? Antes hay que leer sus 66 pasajes y confirmar que sirven al tono del producto.
- El molde de los textos de Lectura de un Salmo (marcador del versículo y cambios al validador) se especifica en la parte **(d)**.
