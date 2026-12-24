# CONTEXT.md

Memoria del proyecto entre sesiones. Un hook inyecta la tabla **Estado actual** al iniciar Claude Code. Mantenla corta (máximo 15 filas).

## Estado actual

| Campo | Valor |
|---|---|
| Producto | Candil |
| Fase | 5 · Construcción y calidad |
| Tarea en curso | (ninguna; PRs abiertos: `fix/rvr09-salmo-145-9` y `feat/contenido-salmos-dias-11-a-20`) |
| Última tarea cerrada | `feat/contenido-salmos-dias-1-a-10` (Lectura de un Salmo, días 1 a 10, PR #47) |
| Fecha | 2026-12-24 |
| Siguiente paso | Tú: desplegar el servicio de RT-01 en Supabase (`candil-uso`, East US) con la guía `docs/servicio/uso-anonimo.md` y probarlo desde el iPhone; reunir lo legal de RT-01; revisar en Expo Go el emblema de la cabecera de "Hoy" y avisar si hace falta ajustar el tamaño (36 px); pasar los versículos de los Salmos (Reina-Valera 1909). Tú: la revisión pastoral de los 66 días de Oración guiada y los versículos de los Salmos. Tú: aprobar la lista de pasajes (`docs/contenido/propuesta-salmos.md`) y pasarme los versículos exactos. Yo: con ellos, escribir los 396 textos y cargar las citas; los 66 días de Oración ya están cargados. **Android queda aparcado por ahora** |

---

## Fases

Guías en [`docs/guias/`](docs/guias/README.md). Marca cada fase al cerrarla.

- [x] 1 · Idea → `docs/ficha-idea.md`
- [x] 2 · PRD → `docs/prd.md` + `docs/historias/`
- [x] 3 · Spec y arquitectura → `specs/` + `docs/dominio.md` + `docs/arquitectura.md` + `docs/adr/` + esqueleto
- [x] 4 · Harness y primera historia con TDD
- [ ] 5 · Construcción y calidad (historias en paralelo, revisión de PR, E2E)
- [ ] 6 · Despliegue (CI, contenedor o plataforma, seguridad, observabilidad)

## Stack

React Native con Expo y TypeScript (Android e iOS), notificaciones y datos locales, sin backend en el MVP. Detalle y porqué en `docs/adr/0001-stack.md`.

## Pendientes

Lo que apareció pero no es de la tarea actual.

- **Spike de recordatorios (HU-004): terminado en iPhone** (iOS 18.2, Expo Go 58.0.0). Los avisos locales llegan con la app abierta, bloqueada y cerrada (C y D), iOS conserva 64 pendientes como máximo (E) y cancelar por identificador quita exactamente uno (F). ADR-0002 aceptado. **Sin verificar:** Android (entrega, retraso, permiso, reinicios y cierres forzados), la prueba de una noche completa (I) y la compilación propia fuera de Expo Go. Guía y resultados en `docs/spikes/notificaciones-locales.md`.
- **RT-01 (registro anónimo de uso):** decisiones **aceptadas** (ADR-0003); partes (a) y (b) en la app y el **servicio listo para desplegar** (`supabase/`: tabla, función y validación estricta; guía en `docs/servicio/uso-anonimo.md`). Falta: crear la cuenta y elegir la región (tras la asesoría jurídica), desplegar con la guía, probar con `curl` y de punta a punta, y endurecer (límite de peticiones, retención y registros de la plataforma). La función de Deno y el despliegue **no se han ejecutado** todavía; el SQL sí se probó contra un Postgres real (PGlite) y el validador con 83 tests. **Cliente verificado en iPhone** (consentimiento, interruptor, ID y copiar); queda por probar el envío real cuando se despliegue el servicio.
- **Verificado en un iPhone con Expo Go (2026-12-22):** HU-001, HU-002, HU-003 y HU-005 (onboarding, selector de hora, aviso y permiso, sesión, cambio de nivel, "Ya cumpliste hoy", micro-cierre, anillo y mensaje de gracia); el **rediseño** de inicio, onboarding y sesión (incluido el anillo con 0 días, sin punto sobre la pista, y la lectura de 5 minutos con scroll y botones fijos); **HU-006** (selector, guardado, hora nueva en el inicio y aviso que llega puntual a la hora nueva con la app cerrada y el teléfono bloqueado); de **HU-004**, la tarjeta de oferta del recordatorio y la cancelación del aviso al tocar "Terminé" (con el día cumplido no llega el aviso, como debe); "Día cumplido" y el mensaje de gracia. Hay capturas en `report/`, que no está en git. El botón azul del engranaje que aparece en ellas es el menú de desarrollo de Expo Go, no de Candil. Después, con los parches de Expo ya instalados (PR #23), se verificó también el **cliente de RT-01**: la pantalla de consentimiento, el interruptor "Compartir uso anónimo" en Ajustes, la generación del ID anónimo y el botón "Copiar ID". El **envío real no se ha probado**: aún no hay servicio ni dirección configurada, así que la app no envía nada. También se verificó **HU-007** (disciplina habitual en Ajustes y disciplina de hoy en la sesión), adelantando la fecha del teléfono para repetir la sesión.
- **Formato 12 h / 24 h en Android:** el botón que abre el diálogo de hora muestra la hora según la configuración regional, que puede no coincidir con el ajuste de 12/24 h del sistema. **Sin verificar: no hay un Android disponible.** Verificarlo en un dispositivo y, si falla, leer ese ajuste del sistema.
- **Anillo de constancia:** el dibujo, la orientación (nace arriba y avanza en sentido horario) y el caso de 0 días se vieron bien en un iPhone.
- Decidir si el dominio de HU-001 añade un límite defensivo de 60 caracteres para el ancla libre (hoy lo aplica solo la interfaz). La disciplina y la lista cerrada siguen protegidas por tipos e interfaz.
- Vigilar que `"types": ["jest"]` en `tsconfig.json` no excluya otros tipos globales al añadir módulos de Expo.
- Revisar los 39 avisos de `npm audit` (17 altos), en dependencias transitivas de la plantilla de Expo, en la fase 6 (seguridad). Incluyen un aviso moderado de `css-what`, que llega con `react-native-svg` (solo usamos `Svg` y `Circle`, no su análisis de CSS). No usar `npm audit fix --force`.
- Definir `ios.bundleIdentifier` y `android.package` en `app.json` antes de la primera compilación para la beta.
- **Verificar las citas bíblicas antes de publicar:** los 14 Salmos del banco de muestra (23, 121, 46, 91, 27, 34, 139, 42, 62, 103, 100, 63, 16 y 90) están escritos de memoria en la Reina-Valera 1909 (dominio público, ortografía actual). Comprobarlos literalmente contra una edición, en especial 34, 139 y 103. Algunos pasajes se recortaron (90:12, 14 y 16; 139:1-5, 23-24; 42:1, 2 y 5). En una captura del iPhone el Salmo 62:1 de la muestra dice "de él viene mi salvación"; la Reina-Valera 1909 parece decir "salud" (la redacción con "salvación" sería la de 1960, con derechos reservados). Por confirmar contra la edición; es un ejemplo de por qué cada cita se comprueba palabra por palabra al marcar `revisado`.
- **HU-004, lo que falta en dispositivo:** el banner con la app abierta, el regreso desde Ajustes del iPhone tras conceder el permiso y la tarjeta de "Abrir ajustes" con el permiso denegado (no se reportaron). Android y la prueba de una noche completa (I del spike) también siguen pendientes.
- **Cableado de las rutas de HU-004 sin test automático:** `_layout.tsx`, `index.tsx` y `sesion.tsx` solo pasan typecheck y bundle; los componentes, el hook y el dominio sí tienen pruebas.
- **Cableado de las rutas de HU-006:** `ajustes.tsx` e `index.tsx` (recarga del hábito al recuperar el foco) solo pasan typecheck y bundle, pero el flujo ya se vio funcionando en el iPhone; el hook `useHabitoVigente`, la pantalla y el dominio sí tienen pruebas.
- **Más ajustes (Should del PRD):** cambiar el ancla y el nivel por defecto quedan para historias aparte; la pantalla de Ajustes está lista para sumarlos. Cambiar el ancla también cambia el texto del aviso y, desde HU-006, ya no altera el orden del contenido de muestra.
- **Rediseño en Android:** falta ver los íconos, las tarjetas con textos largos y las fuentes de sistema grandes en un Android real.
- **Android sin verificar:** HU-001 a HU-005 solo se han visto en un iPhone. Repetir la checklist en un Android real cuando haya uno. La ruta `src/app/sesion.tsx` no tiene test propio; se cubre con las pruebas de integración. **Aparcado por ahora (decisión del 2026-12-22): no hay dispositivo ni emulador y no se contempla en este momento; se retoma más adelante.**
- **Permiso de notificaciones en Android 13 o superior (sin verificar):** `solicitarPermisoNotificaciones` ahora crea el canal `recordatorios` (importancia por defecto) antes de pedir el permiso, con pruebas en rojo primero. Falta comprobar en un Android real que el aviso del sistema aparezca. La importancia de un canal ya creado no se puede subir desde la app; HU-004 programa sus avisos en ese mismo canal.
- **HU-007 (disciplina de hoy y habitual), verificada en un iPhone según el reporte (funcionó bien):** cambiar la habitual en Ajustes (se guarda al instante) y el enlace "Hoy prefiero leer un Salmo" / "Hoy prefiero orar" en la sesión; el día cumplido guarda su disciplina (los anteriores se leen como la habitual) y la disciplina nunca se envía en RT-01. Sigue sin verificarse en Android. Cambió la semilla del contenido de muestra: ahora depende solo de la fecha de onboarding, así que los textos de muestra **pueden aparecer en otro orden** que antes en quien ya había empezado (no afecta al contenido real, que es secuencial).
- **Contenido real de 66 días (396 piezas):** la estructura, la validación y la activación automática ya están hechas (plantilla vacía, `npm run contenido:validar`, guía en `docs/contenido/guia-de-autoria.md`). Falta **escribirlo y revisarlo**: al estar todo completo, válido y revisado, la app lo usa sola en modo secuencial. Con el contenido real en orden, el escenario de no repetir texto de la muestra ya no aplica. Faltan decidir los rangos de extensión finales cuando haya autor. **Avance (2026-12-22):** los días 1 a 5 de Oración guiada están cargados en `oracion-guiada.json` en `borrador` (5/66 en cada nivel, 0 revisados); los Salmos siguen vacíos hasta pegar los versículos desde la Reina-Valera 1909. El resto (61 días de Oración y 66 de Salmos) y toda la revisión pastoral siguen pendientes. Los días 6 a 10 de Oración guiada están redactados en `docs/contenido/propuesta-dias-6-a-10.md` (validados junto con los días 1 a 5, sin cargar en el JSON todavía). **Avance:** los días 1 a 10 de Oración guiada están cargados en `borrador` (10/66 en cada nivel, 0 revisados) y en lenguaje neutro; se cargaron con `scripts/cargar-contenido-desde-propuesta.mjs`, que no pisa nada ya escrito. Los Salmos siguen en 0/66. Los días 11 a 15 de Oración guiada están redactados en `docs/contenido/propuesta-dias-11-a-15.md` (validados junto con los días 1 a 10, ya en lenguaje neutro): se cargan con `scripts/cargar-contenido-desde-propuesta.mjs` cuando se aprueben. Los días 16 a 20 están en `docs/contenido/propuesta-dias-16-a-20.md` (validados junto con los días 1 a 15; con ellos el avance sería de 20/66), también sin cargar. **Avance (2026-12-24):** la persona dueña aprobó los días 11 a 20 y se cargaron con el script protegido: Oración guiada está en 20/66 en cada nivel, 0 revisados, sin errores ni avisos; los Salmos siguen en 0/66. Los días 21 a 66 de Oración guiada están redactados en cinco documentos (`propuesta-dias-21-a-30.md`, `31-a-40`, `41-a-50`, `51-a-60` y `61-a-66`), validados junto con los días 1 a 20 (66/66 en cada nivel, sin errores ni avisos) y aprobados por la persona dueña. **Avance:** se cargaron en `borrador` con el script protegido: Oración guiada tiene 66/66 escritos en cada nivel, 0 revisados; los Salmos siguen en 0/66.
- Si no se puede leer el historial al abrir la sesión, hoy se muestra como un día nuevo (podría ofrecer de nuevo el nivel a quien ya cumplió). Decidir si debe mostrar un error.
- **Puntos jurídicos de RT-01 (Colombia, Ley 1581 de 2012), con asesoría jurídica antes de abrir la beta:** responsable del tratamiento y su canal de contacto, política de tratamiento y aviso de privacidad, registro de la base de datos y transferencia internacional si el servidor queda fuera de Colombia. Propuesta para la parte (b): mostrar el ID anónimo en Ajustes, con botón para copiarlo, y un canal para pedir su borrado.
- Definir autor, revisión pastoral y plazo del contenido de los 66 días (396 piezas). Es la decisión de producto que más pesa para la beta; la estructura ya está lista.
- Decidir si se parten HU-001 y HU-002 (INVEST: no son pequeñas) y si se estima HU-002 cuando el contenido esté definido.
- Validar los supuestos de la ficha (una sola disciplina, ciclo de 66 días sin rachas punitivas, valor del nivel de 15 segundos).

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

### feat/contenido-salmos-dias-11-a-20 · Lectura de un Salmo, días 11 a 20 · 2026-12-24
- Origen: la persona dueña aprobó el primer bloque (versículos clave de los días 1 a 10 incluidos) y pidió el segundo, en un PR aparte.
- Entregable: los días 11 a 20 cargados en `lectura-de-un-salmo.json` en `borrador` (tema, cita, `versiculoClave` y los tres textos con su marcador) y `docs/contenido/propuesta-salmos-dias-11-a-20.md`, con cada texto compuesto con la Reina-Valera 1909. `npm run contenido:validar`: Lectura de un Salmo 20/66 en cada nivel, 0 revisados, sin errores ni avisos. 1133 tests, typecheck, lint y build en verde.
- Versículos clave propuestos: 24, 2, 9, 5, 3, 2, 2, 1, 5 y 3 (días 11 a 20). Para revisar: el Salmo 112:8 (día 13) menciona "enemigos", aunque el versículo clave (el 9) no lo muestra en 15 segundos.
- Corrección de la fuente (PR `fix/rvr09-salmo-145-9`): Salmo 145:9 pasa de "misericordia" a "misericordias", confirmado por la persona dueña con su edición; el script `preparar-versiculos.mjs` tiene ahora una lista de correcciones de la fuente, aparte de la ortografía.
- Pendiente: la revisión del bloque; los días 21 a 66 de Lectura de un Salmo; la parte (c), selector en Ajustes; decidir si se incluye `spabes`; la revisión pastoral y la del texto de la RVR09.

### feat/contenido-salmos-dias-1-a-10 · Lectura de un Salmo, días 1 a 10 · 2026-12-24
- Origen: la persona dueña pidió empezar a redactar y cargar los textos de Lectura de un Salmo sobre el molde nuevo, por bloques de diez días y proponiendo el versículo clave.
- Entregable: los días 1 a 10 cargados en `lectura-de-un-salmo.json` en `borrador` (tema, cita, `versiculoClave` y los tres textos con su marcador) y `docs/contenido/propuesta-salmos-dias-1-a-10.md`, que muestra cada texto compuesto con la Reina-Valera 1909, tal como lo verá la persona. `npm run contenido:validar`: Lectura de un Salmo 10/66 en cada nivel, 0 revisados, sin errores ni avisos. 1132 tests, typecheck, lint y build en verde.
- Versículos clave propuestos: 8, 9, 10, 22, 1, 105, 8, 8, 7 y 6 (días 1 a 10).
- Hallazgo para la revisión: Salmo 145:9 trae en la fuente de API.Bible "Y sus misericordia sobre todas sus obras"; la Reina-Valera 1909 dice "misericordias". No se corrigió: hay que comprobarlo contra la edición y, si procede, ajustarlo en `versiculos/rvr09.json` y en el script `preparar-versiculos.mjs`.
- Pendiente: la revisión del bloque; los días 11 a 66; la parte (c), selector en Ajustes; decidir si se incluye `spabes`; la revisión pastoral y la del texto de la RVR09.

### feat/molde-salmos · Molde de los Salmos, versión bíblica parte (d) · 2026-12-24
- Origen: la persona dueña aprobó el plan de la parte (d) (marcadores, versículo clave, composición sin números de versículo y con la cita al pie, y solo `{{versiculo}}` en 15 segundos).
- Entregable: reglas nuevas R18 a R21 en `specs/contenido-real` y su código en `src/dominio/contenido-real.ts` (`MARCADOR_DE_VERSICULO`, `VERSICULO_CLAVE_FALTANTE`, `VERSICULO_CLAVE_INVALIDO`, `CITA_SIN_VERSICULOS` y `componerTextoDeSalmo`); `bancoDeContenidoReal` y `crearContenidoActivo` componen el texto con la versión elegida y no activan el contenido real si una versión no trae una cita; `versionesConTexto()`; `versiculoClave` en `lectura-de-un-salmo.json` y en la plantilla; `npm run contenido:validar` comprueba las citas contra los archivos de versículos; guía de autoría con un ejemplo de día de Salmo; términos nuevos en `docs/dominio.md`. 1132 tests, typecheck y lint en verde, con las pruebas escritas en rojo primero.
- Decisiones: los marcadores no cuentan para palabras, extensión ni lenguaje de culpa (se mide lo que escribe el autor); el texto bíblico nunca pasa por el filtro de culpa; `edicion` se conserva como edición de referencia de la revisión; la revisión del texto bíblico se hace una vez por versión. Se adaptó la comprobación de R16 de los Salmos en `contenido-activo.test.ts` (el texto ahora empieza por lo del autor y sigue con los versículos) y los datos de ejemplo de las pruebas; no se tocó ninguna otra aserción existente.
- Pendiente: parte (c), el selector en Ajustes y leer la versión guardada en la sesión; escribir y cargar los 396 textos de Lectura de un Salmo con el molde nuevo, y la revisión pastoral; decidir si se incluye `spabes`.

### feat/rvr09-ortografia · Ortografía de la RVR09 y versión bíblica, parte (b) · 2026-12-24
- Origen: la persona dueña pidió modernizar la ortografía de la Reina-Valera 1909 descargada y seguir con el guardado y los archivos de versículos.
- Entregable: `scripts/preparar-versiculos.mjs` (parte el texto crudo en versículos y líneas y aplica reglas de ortografía con conteo exacto), `src/infraestructura/versiculos/rvr09.json` (66 pasajes), `docs/contenido/cambios-ortografia-rvr09.md` (cada cambio, antes y ahora), `src/infraestructura/versiculos.ts` (`versionesDisponibles`, `pasajeDe`), `RepositorioVersionBiblicaAsyncStorage` y el puerto `RepositorioVersionBiblica` en el dominio. 1086 tests, typecheck y lint en verde; pruebas escritas en rojo primero.
- Ortografía: 9 reglas, 68 líneas cambiadas: "á" suelta a "a" (62), "oir" a "oír", "fué" a "fue", "fuí" a "fui", "aquéllos" y "éstos" sin tilde, y las primeras palabras en mayúsculas (ALZARÉ, BENDECIRÉ, JEHOVÁ) en minúsculas con inicial. No se cambió ninguna palabra: se conservan formas como "Acordaréme" o "Guiárame".
- Decisiones: cada versión es un archivo `versiculos/<id>.json` con la cita como clave y los versículos con sus líneas; la versión elegida se guarda en `candil:version-biblica`.
- Pendiente: revisar `cambios-ortografia-rvr09.md`; decidir si se incluye `spabes` (CC0) tras leer sus 66 pasajes; parte (c) selector en Ajustes y parte (d) molde de los textos de los Salmos; luego los 396 textos y la revisión pastoral.

### feat/version-biblica · Versión bíblica elegible, parte (a) · 2026-12-24
- Origen: la persona dueña pidió que la versión del texto bíblico de los Salmos se pueda elegir entre las que ofrece API.Bible.
- Entregable: `docs/adr/0004-version-biblica-del-salmo.md`, `specs/version-biblica/spec.md` (partes a a d), el término "Versión bíblica" en `docs/dominio.md` y el dominio `src/dominio/version-biblica.ts` (catálogo, versión por defecto `rvr09`, `versionElegida` y `seOfreceElegirVersion`), con sus pruebas escritas en rojo primero. 1005 tests, typecheck y lint en verde.
- Decisiones: el texto se descarga antes y se incluye en la app (sin API en tiempo de ejecución ni clave en la app); solo versiones de dominio público (RVR09 y `spabes`, CC0, si se confirma; `spaPdDpt` y VBL tienen Creative Commons con condiciones y la NTV copyright); la elección vive en Ajustes, cambia solo el texto del Salmo y nunca se envía en RT-01; el selector se oculta con una sola versión incluida.
- Pendiente: decidir si se incluye `spabes` (hay que descargar y leer sus 66 pasajes); modernizar la ortografía del texto de la Reina-Valera 1909 descargado (PR #42); partes (b) guardado y archivos de versículos, (c) selector en Ajustes y (d) molde de los textos de los Salmos; luego, los 396 textos y la revisión pastoral.

### docs/propuesta-salmos · Propuesta de los 66 Salmos · 2026-12-24
- Origen: la persona dueña pidió una lista de un pasaje por día, alineada con el tema de Oración guiada, para pasar después los textos de la Reina-Valera 1909.
- Entregable: `docs/contenido/propuesta-salmos.md` con 66 pasajes de 66 Salmos distintos (de 1 a 6 versículos cada uno), con su tema y la razón. Se comprobó con un script que cada cita cumple el formato del validador y que no hay repetidas. No se cargó nada en `lectura-de-un-salmo.json`.
- Decisiones: sin Salmos imprecatorios ni centrados en culpa; el 51 va solo con los versículos 10 a 12; las citas se proponen de memoria y su verificación palabra por palabra contra la Reina-Valera 1909 es parte de la revisión pastoral.
- Pendiente: la aprobación de la lista y los textos exactos de la Reina-Valera 1909 (de tu lado); luego, los 396 textos y las citas, y la revisión pastoral de los 132 días.

### feat/contenido-oracion-dias-21-a-66 · Carga de los días 21 a 66 · 2026-12-24
- Origen: la persona dueña aprobó los cinco bloques de la propuesta (PR #39).
- Entregable: los días 21 a 66 cargados en `oracion-guiada.json` en `borrador` con `scripts/cargar-contenido-desde-propuesta.mjs`; `npm run contenido:validar` da 66/66 escritos en cada nivel de Oración guiada, 0 revisados, sin errores ni avisos. 997 tests en 68 suites, typecheck, lint y build en verde.
- Decisiones: la rama parte de la del PR #39 (aún abierto al cargar), así que se fusiona después de él.
- Pendiente: la revisión pastoral de los 66 días (estado `revisado`); los 66 Salmos con sus citas en Reina-Valera 1909 y su revisión; el despliegue del servicio de RT-01 y lo legal (de tu lado). La app sigue con el contenido de muestra hasta que todo esté completo y revisado.

### docs/dias-21-a-66-oracion · Propuesta de los días 21 a 66 · 2026-12-24
- Origen: la persona dueña pidió la propuesta de todos los días que faltan de Oración guiada.
- Entregable: cinco documentos en `docs/contenido/` (días 21 a 30, 31 a 40, 41 a 50, 51 a 60 y 61 a 66), con el mismo formato que los anteriores para el cargador protegido. Arco: la vida con otras personas (21 a 30), el corazón por dentro (31 a 40), más allá de mí (41 a 50), más hondo con Dios (51 a 60) y mirar atrás y seguir (61 a 66, con el cierre "Encender de nuevo"). Se validó cargando de forma temporal los 66 días en el JSON: 66/66 en cada nivel, sin errores ni avisos; el JSON se restauró con git. Lenguaje neutro revisado con una búsqueda de adjetivos con género. No está cargado.
- Decisiones: bloques de diez días para poder leerlos y cargarlos por partes; los textos no mencionan el calendario ni cuántos días van, para que sirvan a quien retoma.
- Pendiente: la lectura de los cinco documentos y su carga; los Salmos y la revisión pastoral; el despliegue del servicio de RT-01 (de tu lado).

### feat/contenido-oracion-dias-11-a-20 · Carga de los días 11 a 20 y registro del logo · 2026-12-24
- Origen: la persona dueña leyó y aprobó los días 11 a 15 y 16 a 20 de Oración guiada.
- Entregable: los días 11 a 20 cargados en `oracion-guiada.json` en `borrador` con `scripts/cargar-contenido-desde-propuesta.mjs`; `npm run contenido:validar` da 20/66 escritos en cada nivel, 0 revisados, sin errores ni avisos. 997 tests en 68 suites, typecheck, lint y build en verde. Se registran además los dos cambios del logo (abajo).
- Logo, PR #36 (`feat/logo-icono-splash`): el logo de `assets/legacy/splash.png` se adaptó a los recursos de `assets/`: icono (emblema de llama y libro sin texto), icono oscuro de iOS sobre `#14182E`, tinted en grises, favicon, primer plano y silueta monocroma de Android, y splash con emblema y "Candil" sin lemas; `app.json` unifica el fondo del splash en `#F5F8FD` y pone `imageWidth` en 260. Solo se ve en un build nativo, no en Expo Go.
- Logo, PR #37 (`feat/logo-en-pantallas`): componente `Logo` en `src/componentes/ui/` con `assets/logo-emblema.png`, que reemplaza la vela dibujada en las cabeceras de Inicio, Onboarding y Consentimiento (36 px); las tres pruebas de diseño buscan `logo` en lugar de `icono-vela`. Verificado solo con pruebas; falta verlo en el iPhone.
- Decisiones: sin lemas en el splash; fondo oscuro de iOS `#14182E` con el libro aclarado; los días 21 a 25 no se redactan hasta el visto bueno.
- Pendiente: revisar el emblema en Expo Go (tamaño); los Salmos y la revisión pastoral; el despliegue del servicio de RT-01 y lo legal (de tu lado).

### docs/dias-16-a-20-oracion · Propuesta de los días 16 a 20 · 2026-12-23
- Origen: seguir el arco de Oración guiada tras el borrador de los días 11 a 15; la persona dueña pidió la propuesta y la fusionó (PR #34).
- Entregable: `docs/contenido/propuesta-dias-16-a-20.md` (Descansar en Dios, Humildad, Fidelidad en lo cotidiano, Recibir la gracia y Gratitud por quienes me acompañan). Se validó cargando de forma temporal los días 11 a 20 en el JSON: 20/66 en cada nivel, sin errores ni avisos; el JSON se restauró con git. Lenguaje neutro (se cambió "solo ni sola" por "en soledad"). No está cargado.
- Decisiones: los días 21 a 25 no se redactan hasta que se aprueben los bloques 11 a 15 y 16 a 20. El día 19 es el más delicado (perdón recibido, sin lenguaje de culpa).
- Pendiente: la lectura de ambos bloques y su carga con el script protegido; los Salmos y la revisión pastoral; el despliegue del servicio de RT-01 (de tu lado).

### docs/contexto-dias-11-a-15 · Registro del borrador de los días 11 a 15 · 2026-12-22
- Origen: el borrador de los días 11 a 15 (PR #32) se abrió sin tocar `CONTEXT.md` para no chocar con el PR de los días 6 a 10 en la tabla de estado y la bitácora; esta rama lo registra ahora que ambos están fusionados.
- Entregable: `docs/contenido/propuesta-dias-11-a-15.md` (Estar presente, Pedir ayuda, Generosidad, Honestidad y Alegría sencilla), validado con las reglas reales junto con los días 1 a 10 (15/66 en cada nivel, sin errores, avisos ni repetidos) y con lenguaje neutro comprobado con una búsqueda mecánica de adjetivos con género. No está cargado en el JSON.
- Decisiones: dos PR de contenido que tocan `CONTEXT.md` a la vez se evitan dejando la bitácora del segundo para después de fusionar el primero.
- Pendiente: la lectura del autor y la carga de los días 11 a 15; el despliegue del servicio de RT-01 (de tu lado); los Salmos y la revisión pastoral.

### feat/contenido-oracion-dias-6-a-10 · Días 1 a 10 neutros y días 6 a 10 cargados · 2026-12-22
- Origen: la persona dueña leyó los 10 días de Oración guiada y la parte de los Salmos y todo funcionó; se decide aparcar Android.
- Entregable: tres reemplazos de lenguaje neutro aplicados con un script que exige el número exacto de apariciones ("estar quieto" a "detenerte" en los 10 días, el "solo" del día 2 y el "apurado… solo" del día 3) en el JSON y en los dos documentos de propuesta; los días 6 a 10 cargados en `oracion-guiada.json` en `borrador` con el nuevo `scripts/cargar-contenido-desde-propuesta.mjs`; `npm run contenido:validar` pasa a 10/66 escritos en cada nivel de Oración guiada, 0 revisados, sin errores ni avisos. 993 tests en 68 suites, typecheck, lint, build y `expo-doctor` en verde.
- Decisiones: el cargador es una herramienta reutilizable y protegida (si algún día del documento ya tiene contenido, falta un nivel o no existe en el JSON, no carga nada); Android queda aparcado.
- Aprendí: yo había dicho que los días 6 a 10 evitaban los adjetivos con género y no era cierto ("quieto" estaba en la primera línea de todos los textos largos): una búsqueda mecánica encontró lo que la lectura no vio.
- Pendiente: la revisión pastoral (ningún día está `revisado`); los Salmos; los días 11 en adelante.

### docs/verificacion-iphone-hu-007 · HU-007 verificada en iPhone · 2026-12-22
- Entregable: `CONTEXT.md` al día: HU-007 pasa de "sin verificar" a verificada en un iPhone según el reporte ("funcionó bien"; sin el detalle de cada escenario).
- Aprendí: para probar la sesión varias veces el mismo día basta adelantar la fecha del teléfono; el regreso a la habitual al día siguiente se comprueba adelantando otro día.
- Pendiente: Android; el contenido de las dos disciplinas debe avanzar a la par (66 días cada una); lo de los Salmos y la revisión jurídica de RT-01 siguen de tu lado.

### feat/hu-007-disciplina-de-hoy · HU-007: disciplina habitual y disciplina de hoy · 2026-12-22
- Entregable: spec `specs/HU-007/spec.md` (16 escenarios de la historia); `cambiarDisciplinaHabitual`, `otraDisciplina` y `disciplinaDelDia` (dominio); campo opcional `disciplina` en el día cumplido y su almacenamiento sin migración; sección "Disciplina habitual" en Ajustes con guardado al instante y un solo guardado a la vez (hora o disciplina); enlace "Hoy prefiero…" y "Hoy: …" en la sesión; onboarding con "Esta será tu habitual"; semilla del contenido de muestra solo con la fecha de onboarding. 982 tests en 67 suites, typecheck, lint, builds de Android e iOS y `expo-doctor` en verde.
- Decisiones: la elección de hoy vive solo en la sesión (no se guarda aparte); el día cumplido guarda la disciplina con la que se hizo, y gana el primer registro; "Cambiar nivel" conserva la elección de hoy; el cambio de la habitual no reprograma avisos porque no dependen de la disciplina.
- Aprendí: 11 pruebas antiguas de HU-002 y HU-003 comparaban el día guardado de forma exacta y hubo que actualizarlas porque el día ahora guarda la disciplina (cambio de la spec aprobado, no de comportamiento previo); en una, el valor esperado era la habitual y en otra el día se había sembrado a mano sin disciplina, y la regla "gana el primer registro" lo confirma. Prettier no está configurado en el proyecto: formatear archivos antiguos con él ensucia el diff.
- Pendiente: probar en iPhone; en Android; el contenido de las dos disciplinas debe avanzar a la par (66 días cada una).

### docs/hu-007-disciplina-del-dia · Historia HU-007: disciplina de hoy y habitual · 2026-12-22
- Origen: al probar el onboarding, se vio que la disciplina se elige una sola vez y no se puede cambiar, y que un día sin ánimo de orar no tiene salida.
- Entregable: historia HU-007 (16 escenarios) y las fuentes de verdad al día: ficha, PRD (nueva fila Should y reglas de disciplina), HU-001, HU-002, HU-006 y glosario.
- Decisiones: disciplina habitual + enlace de un toque en la sesión ("Hoy prefiero leer un Salmo" / "Hoy prefiero orar") + cambio de la habitual en Ajustes; el onboarding pasa de "Solo una a la vez" a "Esta será tu habitual"; la elección de hoy no se guarda aparte pero el día cumplido sí guarda su disciplina; la disciplina nunca se envía en RT-01.
- Aprendí: cambiar la disciplina obliga a revisar quién más la usa; la semilla del contenido de muestra la incluía y reordenaría los textos.
- Pendiente: aprobar la historia, escribir su spec y construirla con TDD en dos partes.

### docs/dias-6-a-10-oracion · Borrador de los días 6 a 10 de Oración guiada · 2026-12-22
- Entregable: `docs/contenido/propuesta-dias-6-a-10.md` con los 15 textos (5 días × 3 niveles): Claridad para decidir, Paciencia con las personas, Soltar el rencor, Fortaleza en el cansancio y Esperanza para lo que viene. Validados con las reglas reales junto con los días 1 a 5 (10/66 en cada nivel, sin errores, avisos ni textos repetidos). No se cargaron en el JSON para no pisar la edición de los primeros días.
- Decisiones: se redactan primero en un documento y se cargan con script cuando el autor los aprueba; se evitan adjetivos con género en los textos nuevos.
- Aprendí: validar el bloque nuevo junto con lo ya cargado detecta repetidos entre días, que un bloque aislado no vería.
- Pendiente: la lectura del autor, cargar el bloque en el JSON y seguir con los días 11 en adelante.

### feat/contenido-oracion-dias-1-a-5 · Días 1 a 5 de Oración guiada cargados · 2026-12-22
- Entregable: los 15 textos (5 días × 3 niveles) pasados de `docs/contenido/propuesta-dias-1-a-5.md` a `oracion-guiada.json` con un script (sin copiar a mano), en `borrador` y con su tema. `npm run contenido:validar` pasó de 0/66 a 5/66 escritos en cada nivel de Oración guiada, con 0/66 revisados y sin errores ni avisos en lo cargado. La app sigue con el contenido de muestra: nada se activa hasta que todo esté completo y revisado.
- Decisiones: los Salmos quedan vacíos hasta pegar los versículos desde la Reina-Valera 1909; la revisión de los días 2 a 5 se hace editando el JSON, con el validador al lado.
- Aprendí: cargar con un script que se niega a sobrescribir un día que ya tiene contenido evita perder texto escrito a mano.
- Pendiente: revisar los 5 días y marcarlos `revisado` solo con la revisión pastoral; escribir los demás días; los Salmos.

### docs/verificacion-iphone-rt-01 · Registro de lo verificado en iPhone · 2026-12-22
- Entregable: `CONTEXT.md` al día con lo comprobado en un iPhone tras los parches de Expo (PR #23): la app con los parches y el cliente de RT-01 (consentimiento, interruptor en Ajustes, ID anónimo y copiarlo).
- Aprendí: el cliente se pudo verificar entero sin el servicio gracias a que el envío queda apagado sin dirección; lo que falta (el envío real) depende de montar el servicio y de la revisión jurídica.
- Pendiente: Android, los días 2 a 5 y los versículos, la revisión jurídica y el despliegue del servicio (ver Pendientes).

### chore/actualizar-parches-expo · Parches de Expo SDK 58 · 2026-12-22
- Entregable: `npx expo install --fix` actualizó `expo` (58.1.4 a 58.1.5), `expo-linking`, `expo-router`, `expo-splash-screen` y `jest-expo` a sus parches más recientes, y con ellos 12 paquetes transitivos del propio ecosistema de Expo (`@expo/cli`, `@expo/config`, `babel-preset-expo`...). `expo-doctor` volvió a 20/20; 924 tests, typecheck, lint, builds de Android y de iOS y el comando de validación del contenido siguen en verde.
- Aprendí: `expo-doctor` compara con las versiones publicadas, así que un chequeo que pasaba puede fallar sin que cambie el código cuando Expo saca un parche; no es un fallo del proyecto y se arregla con `npx expo install --fix` en una tarea aparte.
- Pendiente: nada nuevo. Sigue pendiente la revisión de `npm audit` (ver Pendientes).

### feat/rt-01-servicio · RT-01: el servicio que recibe la foto de uso · 2026-12-22
- Entregable: contrato estricto en la spec (4b); `supabase/functions/_shared/validar-foto.ts` (83 tests, 11 mutaciones); migración `uso_anonimo` con restricciones, seguridad por filas sin políticas y permisos solo para `service_role`, probada contra Postgres real con `supabase/probar-migracion.mjs`; función `registrar-uso` (Deno); `scripts/calcular-metricas.mjs` (`npm run metricas`) con un archivo de ejemplo; guía `docs/servicio/uso-anonimo.md`.
- Decisiones:
  - Función de borde con la clave de servicio y la tabla cerrada a las claves públicas, en lugar de dejar que la app escriba en la base: la app no manda ninguna clave y no hay nada que filtrar.
  - El validador rechaza cualquier campo de más (disciplina, ancla, hora, emoción...), para que un error de la app no pueda guardar algo sensible; y las fechas futuras, así que probar con la fecha del teléfono adelantada no actualiza la foto.
  - El validador no importa nada, para usarse igual en Deno y en Jest; `metricas-de-uso.ts` tampoco importa módulos en tiempo de ejecución, para que Node lo ejecute directo.
- Aprendí:
  - Un Postgres real dentro de Node (PGlite) permite probar una migración sin Docker: encontró que sin un permiso explícito `service_role` no podía escribir en la tabla fuera de Supabase.
  - La prueba de humo del comando de métricas encontró un error real al calcular qué argumento era el archivo.
  - Dos comprobaciones eran redundantes (el día en `esFechaReal` y una restricción de la tabla): una se quitó y la otra se dejó como documentación.
- Pendiente: desplegar y probar con la guía; límite de peticiones; retención; la función de Deno sin ejecutar.

### feat/rt-01-consentimiento-y-envio · RT-01 parte b: consentimiento, ID, ajuste y envío · 2026-12-22
- Entregable: `compartir-uso.ts` (dirección https, ID, envío y respuesta al consentimiento, que nunca lanzan), almacén en AsyncStorage, envío por POST con límite de 10 s y sin cookies, ID con bytes seguros de `expo-crypto`, pantalla "Ayúdanos a mejorar Candil", hooks `useConsentimientoDeUso` y `useUsoAnonimo`, sección "Compartir uso anónimo" con "Tu ID anónimo" y "Copiar ID" (`expo-clipboard`) en Ajustes, el inicio y la sesión que actualizan la foto, `.env.example`, historia (17 escenarios) y spec con el contrato del servicio.
- Decisiones:
  - El envío queda apagado mientras no haya una dirección https configurada: se puede fusionar sin montar la infraestructura.
  - Aceptar envía la foto de inmediato; apagar el interruptor guarda "rechazado" y conserva el ID; si no se puede guardar el ID o la respuesta, no se envía y no se muestra nada.
  - Si no se puede leer el consentimiento guardado, esa apertura no pregunta ni envía.
  - Dos dependencias oficiales de Expo: `expo-crypto` (ID aleatorio) y `expo-clipboard` (copiar el ID).
- Aprendí:
  - En esta versión de la librería de pruebas `fireEvent` es asíncrono: sin `await` se solapan las llamadas a `act` y contaminan las pruebas siguientes.
  - Una comprobación redundante (volver a mirar la respuesta antes de enviar) era un mutante equivalente: se eliminó en vez de forzar un test.
  - Doce mutaciones del dominio y la infraestructura y ocho de la interfaz fallan cada una en el test correcto.
- Pendiente: montar el servicio y configurar la dirección; probar en iPhone; rutas `index.tsx`, `sesion.tsx` y `ajustes.tsx` solo con typecheck y bundle; puntos jurídicos.

### docs/rt-01-decisiones · RT-01: decisiones aceptadas y marco de Colombia · 2026-12-22
- Entregable: ADR-0003 en estado Aceptado con una sección de marco legal de Colombia; historia RT-01 (16 escenarios, con el del texto del consentimiento) y spec al día; PRD con las decisiones de métrica secundaria, método de registro y datos sensibles; glosario y arquitectura sin "propuesto".
- Decisiones: destino (función serverless con una tabla, sin SDK de terceros), foto de uso en lugar de eventos, definiciones de constancia y recuperación, opt-in con la pantalla "Ayúdanos a mejorar Candil", sin enviar la disciplina ni la emoción, y Colombia como jurisdicción (referencia: Ley 1581 de 2012).
- Aprendí:
  - Un ID aleatorio con fechas se trata por prudencia como dato personal: opt-in, finalidad explícita y forma de retirar el permiso. Las convicciones religiosas son datos sensibles, así que no enviar la disciplina ni la emoción simplifica el cumplimiento.
  - Con un ID que no se vincula a nadie, suprimir los datos de una persona exige que ella conozca su ID: de ahí la propuesta de mostrarlo en Ajustes.
- Pendiente: puntos jurídicos con asesoría (ver Pendientes); aprobar el cuerpo del texto del consentimiento; construir la parte (b).

### feat/rt-01-fundamentos · RT-01 parte a: foto de uso y métricas · 2026-12-22
- Entregable: historia RT-01 (15 escenarios), spec `specs/RT-01/spec.md`, ADR-0003 (propuesto), `construirFotoDeUso`, `uuidV4DesdeBytes` y `esIdAnonimo` (`uso-anonimo.ts`) y las métricas de constancia y recuperación como funciones puras (`metricas-de-uso.ts`, para el análisis de la beta; la app no las importa).
- Decisiones (propuestas, hasta que se confirmen):
  - Una foto de uso por ID (ID, fecha de onboarding, días con su nivel y versión) en lugar de eventos sueltos: idempotente, sin cola de envíos pendientes.
  - Nada de disciplina, ancla, hora ni emoción en lo que se envía.
  - Destino: función serverless con una tabla; consentimiento opt-in tras el onboarding, con cambio posible en Ajustes.
  - Constancia: semana k = los 7 días que empiezan el día siguiente al onboarding; el día del onboarding no cuenta. Recuperación: un fallo es el inicio de una racha sin cumplir; se recupera con un día cumplido en D+1 o D+2; solo cuentan los fallos con la ventana cerrada.
- Aprendí:
  - Con solo fechas de días cumplidos se calculan las dos métricas del PRD; los fallos y retornos se deducen, no hace falta enviarlos.
  - Las métricas como código probado dejan la definición sin ambigüedad (cada escenario del PRD es un test) y sirven para contrastar luego las consultas SQL.
  - Once mutaciones de las métricas y la foto fallan cada una en el test correcto.
- Pendiente: confirmar ADR-0003 y el país; construir la parte (b); montar el servicio.

### docs/verificacion-iphone · Registro de lo verificado en iPhone · 2026-12-22
- Entregable: `CONTEXT.md` al día con lo comprobado en un iPhone con Expo Go (rediseño, HU-006, oferta y cancelación de HU-004, "Día cumplido" y mensaje de gracia).
- Aprendí:
  - Un aviso que no llega puede ser el comportamiento correcto: tras tocar "Terminé" el aviso del día se cancela. La prueba limpia (día sin cumplir, hora a 3 minutos, app cerrada y teléfono bloqueado) confirmó que el aviso llega puntual.
  - Para probar sesiones el mismo día basta adelantar la fecha del iPhone; para el onboarding hay que reinstalar Expo Go (no hay botón para borrar los datos; si se necesita seguido, sería una historia aparte).
- Pendiente: Android, el banner con la app abierta, el regreso desde Ajustes del iPhone y la tarjeta con el permiso denegado (ver Pendientes).

### feat/contenido-real-estructura · Estructura del contenido real de 66 días · 2026-12-22
- Entregable: spec `specs/contenido-real/spec.md`; validador del dominio (`contenido-real.ts`: estructura, textos completos, extensión creciente, repetidos, lenguaje de culpa, marcadores, citas de los Salmos y revisión como errores; longitud por nivel y Salmo repetido como avisos); plantilla JSON vacía de los 66 días por disciplina; `crearContenidoActivo` (real en modo secuencial solo si está completo y revisado, si no la muestra); `npm run contenido:validar` y `npm run contenido:plantilla`; guía de autoría en `docs/contenido/`. 660 tests en 47 suites, typecheck, lint, build de Android, bundle de iOS y `expo-doctor` en verde.
- Decisiones:
  - JSON en el repositorio como fuente única; el CSV de apoyo se hará solo si quien escribe no usa JSON.
  - Longitud por nivel como aviso con rangos amplios (15 s: 8 a 40; 1 min: 30 a 160; 5 min: 60 a 700 palabras), para ajustar cuando haya autor.
  - Salmos en Reina-Valera 1909 y la misma referencia no se repite entre días; el mismo Salmo con otros versículos es solo un aviso.
  - Activación automática, todo o nada: nunca se mezcla el contenido real con el de muestra.
  - Una cita ausente es `REFERENCIA_FALTANTE` (pendiente, como un texto vacío) y una mal escrita es `REFERENCIA_INVALIDA`: así el informe no lista 66 errores con la plantilla vacía.
  - "culpa" y "castig…" se rechazan salvo en la expresión de gracia "sin culpa" o "sin castigo".
- Aprendí:
  - Un validador que solo importa tipos puede ejecutarse directamente con Node (22.18 o superior) sin compilar ni añadir dependencias.
  - Prettier no está configurado en el proyecto: se reformatea solo lo propio, con comillas simples y 100 columnas.
- Pendiente: escribir y revisar los 396 textos y las 66 citas (decisión de producto); verificar las citas literalmente contra la Reina-Valera 1909 al marcar `revisado`; ajustar los rangos de extensión.

### feat/hu-006-cambiar-hora · Cambiar la hora del recordatorio (HU-006) · 2026-12-22
- Entregable: dominio `cambiarHoraDelRecordatorio`, pantalla Ajustes con el selector de hora y "Guardar", botón de ajustes en el inicio, hook `useHabitoVigente` (el inicio relee el hábito al recuperar el foco), botón de ícono reutilizable, spec `specs/HU-006/spec.md` y la historia con 11 escenarios. 533 tests en 43 suites, typecheck, lint, build de Android, bundle de iOS y `expo-doctor` en verde.
- Decisiones:
  - Alcance solo de la hora; el ancla y el nivel por defecto van en historias aparte. Tras guardar se queda en Ajustes, sin mensaje de éxito.
  - La semilla del orden del contenido de muestra usa solo fecha de onboarding y disciplina (cambia HU-002 R16): editar la hora o el ancla no reordena los textos ni repite uno ya leído.
  - La hora se guarda aunque falle la reprogramación o no se puedan leer los días; en ese caso los avisos se reprograman la próxima vez que se abre la app.
  - El hábito se relee y la versión sube en el mismo renderizado, para recalcular los avisos una sola vez con la hora nueva (evita una pasada intermedia con la hora vieja que podía mezclar avisos).
- Aprendí:
  - Al cambiar un dato que alimenta una semilla hay que revisar quién más lo usa: la hora estaba en la semilla del contenido.
  - Prettier no está configurado en el proyecto y su valor por defecto reescribe todo con comillas dobles: se reformateó con las opciones del estilo existente.
  - Dos pulsaciones simultáneas sobre un botón que se desactiva rompen el sistema de toques de las pruebas; se prueba con una puerta que retiene el guardado.
- Pendiente: probar en iPhone y Android (ver Pendientes).

### feat/rediseno-pantallas · Rediseño de las pantallas (R3 y R4) · 2026-12-22
- Entregable: inicio (cabecera con la vela, anillo verde, conteo "N / 66 días" en monoespaciada), onboarding (disciplinas en tarjetas, anclas en chips con ícono, bienvenida sin culpa), sesión (niveles con subtítulo, lectura en tarjeta serif con flecha para volver, micro-cierre con tres botones con ícono, "Día cumplido" y "Ya cumpliste hoy") y `design/` movida a `docs/diseno/`. 489 tests en 38 suites, typecheck, lint, build de Android, bundle de iOS y `expo-doctor` en verde.
- Decisiones:
  - El conteo visible del anillo pasa a "N / 66 días" (HU-002 R17 y HU-005 actualizados); el lector de pantalla sigue anunciando "N de 66 días cumplidos".
  - Lo funcional manda sobre la maqueta: el nivel se elige dentro de la sesión (no en el inicio), se mantienen "Terminé", "Otro...", el selector de hora y las frases completas de las anclas.
  - Se elimina `componentes/estilos.ts`; una prueba vigila que ninguna pantalla use colores sueltos ni `fontWeight`.
- Aprendí:
  - Las cinco mutaciones de la prueba de fuego fallaron cada una en el test correcto; el color de un trazo SVG llega a las pruebas como objeto y se compara con `processColor`.
  - El proyecto no declara los tipos de Node: una prueba que lee archivos debe tiparlos a mano en vez de añadir una dependencia.
- Pendiente: revisión visual en iPhone y Android (ver Pendientes).

### feat/hu-004-recordatorio · Recordatorios locales (HU-004) · 2026-12-22
- Entregable: dominio de los recordatorios (`recordatorios.ts`: texto, plan de avisos, sincronización y cancelación), adaptador de `expo-notifications`, tarjeta del inicio (`AvisoRecordatorios`), cancelación del aviso al tocar "Terminé", resincronización al volver al primer plano (`useAlVolverAlPrimerPlano`), manejador de avisos al arrancar y términos nuevos en `docs/dominio.md`. 429 tests en 33 suites, typecheck, lint, build de Android, bundle de iOS y `expo-doctor` en verde.
- Decisiones:
  - Un rechazo del permiso que aún permite preguntar se trata como "denegado"; los errores del sistema se propagan desde el adaptador y el dominio los captura devolviendo `{ ok: false }`.
  - La tarjeta del inicio no se puede descartar y no usa lenguaje de culpa; un fallo al programar no muestra errores y se reintenta al volver.
  - Sin leer los días cumplidos no se programa nada, para no avisar de un día ya cumplido.
  - La cancelación desde la sesión no se espera ni puede romper la pantalla; los PR del proyecto los fusiona la persona dueña.
- Aprendí:
  - Las pruebas de fuego (mutaciones) cazaron 11 + 2 tests sensibles; restaurar desde copias de seguridad evita dejar mutaciones en el código.
  - En Jest 30 `restoreAllMocks` ya no reinicia los contadores de los espías: hace falta `clearAllMocks`.
  - Adelantar el cableado mínimo de `index.tsx` en el paso D mantuvo cada commit compilando.
- Pendiente: prueba física en iPhone, Android y prueba de una noche (ver Pendientes); cableado de rutas sin test automático.

### chore/spike-notificaciones · Spike de recordatorios locales y ADR-0002 · 2026-12-22
- Entregable: `src/dominio/ventana-recordatorios.ts` (planificador puro de la ventana de avisos, con 9 tests), la guía y los resultados en `docs/spikes/notificaciones-locales.md` y `docs/adr/0002-recordatorios-locales.md` (aceptado). La pantalla de pruebas se usó y se retiró, junto con su enlace en `index.tsx`. `typecheck`, `lint`, bundles y `expo-doctor` sin errores.
- Decisiones:
  - Avisos locales individuales, uno por día, en una ventana de 30 días con identificador `recordatorio-AAAA-MM-DD`, más un aviso de reactivación al final (31 en total, muy por debajo del límite de 64 de iOS). La ventana se recalcula al abrir la app y al cumplir un día; al tocar "Terminé" se cancela el aviso de hoy al instante.
  - Un solo recordatorio por día; sin permiso de alarmas exactas en Android; sin servidor.
  - Expo Go basta para desarrollar y probar en iOS; antes de la beta se confirma con una compilación propia.
  - `sumarDias` vive solo en `fechas.ts`; el planificador la importa.
  - La rama del spike se rebasó sobre `main` dos veces (el hook deniega `git merge`) y se subió con `--force-with-lease`. En los conflictos de `CONTEXT.md` de los commits intermedios se conservó la versión de `main` y el estado se reaplicó en un solo commit de cierre.
- Aprendí:
  - La pantalla del spike programaba las ventanas siempre a las 07:00: pasada esa hora, el aviso de hoy no se programaba y las pruebas E y F habrían dado números engañosos. Se corrigió programando a la hora actual más 3 minutos.
  - Un spike con una tabla de resultados y una guía permite decidir con datos, y un ADR "propuesto" con supuestos explícitos se acepta cuando se confirman.
  - No se anotó cuáles avisos descarta iOS al pasar de 64; no importa mientras la ventana use como máximo 31.
  - Las ventanas de prueba dejan avisos reales programados: hay que cancelarlos todos al terminar.
- Pendiente: verificar Android y la compilación propia, y la prueba de una noche completa (ver Pendientes).

### feat/rediseno-tema-y-componentes · Tema, fuentes y componentes base del rediseño (R1 y R2) · 2026-12-22
- Entregable: `src/tema/` (colores, espaciado, radios, tipografía, carga de fuentes y cálculo de contraste) y `src/componentes/ui/` (`Texto`, `Icono`, `Boton`, `Tarjeta`, `Opcion` y `Chip`), trasladados de las maquetas de `design/`. 326 tests en 24 suites; `typecheck`, `lint`, bundles de Android e iOS y `expo-doctor` (20 de 20) sin errores. **Sin cambios visibles:** ninguna pantalla usa todavía los componentes.
- Decisiones:
  - En lo funcional mandan el PRD y las specs aprobadas; de la maqueta se toma lo visual. Se aprobaron dos PR: este (R1 y R2) y otro después con las pantallas (R3 y R4), una vez construida HU-004.
  - Los tokens se trasladaron tal cual: paleta por roles, espaciado de 4 a 40, radios de 8 a 24 y escala tipográfica con Yrsa, Lato y Spline Sans Mono. Los íconos usan MaterialCommunityIcons de `@expo/vector-icons`.
  - Las fuentes se importan por peso (cuatro) para no empaquetar todas las variantes; no se usa `fontWeight` porque el peso ya viene en cada familia. La pantalla de inicio de Expo se mantiene hasta que carguen, y si fallan la app sigue con la fuente del sistema.
  - Una prueba comprueba que todos los pares de colores de la maqueta cumplen WCAG (4,5:1 para texto y 3:1 para elementos gráficos); ninguno falló.
  - Los íconos son decorativos por defecto (ocultos al lector de pantalla) y los elementos tocables miden al menos 44 px.
  - Cuando se aplique el rediseño se moverá `design/` a `docs/diseno/` y se versionará como referencia.
- Aprendí:
  - `expo-font` importa `expo-asset` sin declararlo como dependencia, y sin él la app no empaqueta: las pruebas lo detectaron antes de llegar a un dispositivo. Se instaló con `expo install`, que además añadió los plugins de `expo-font` y `expo-asset` a `app.json`.
  - La librería de pruebas excluye de las búsquedas los elementos ocultos al lector de pantalla; para comprobar un ícono decorativo hay que pedir `includeHiddenElements`.
  - Cada peso de una fuente de Google es una familia distinta en React Native: hay que importar solo los pesos usados.
  - El aumento de `npm audit` (de 38 a 39) no venía de los paquetes nuevos, sino de avisos publicados sobre dependencias que ya estaban.
- Pendiente: aplicar el rediseño a las pantallas (R3 y R4) y verlo en un iPhone, mover `design/` a `docs/diseno/`, y confirmar que el ícono queda empaquetado cuando entre en una pantalla (ver Pendientes).

### fix/canal-android-permiso · Canal de Android antes de pedir el permiso de notificaciones · 2026-12-22
- Entregable: `solicitarPermisoNotificaciones` crea el canal `recordatorios` en Android antes de pedir el permiso; `CANAL_RECORDATORIOS` queda exportado para que HU-004 programe en él. 262 tests en 20 suites; `typecheck`, `lint` y `build` sin errores. `CONTEXT.md` registra HU-001, HU-002, HU-003 y HU-005 como verificadas en un iPhone con Expo Go.
- Decisiones:
  - Importancia por defecto del canal (suena y aparece en la bandeja, sin ventana emergente), por el tono sereno del producto. En Android la importancia de un canal ya creado no se puede subir desde la app.
  - Si falla crear el canal, igual se pide el permiso: no se bloquea el onboarding por eso. En iOS no se hace nada.
  - No hay un Android disponible: la corrección queda **sin verificar** en un dispositivo real, junto con el formato de hora de 12 h o 24 h.
  - La rama del spike se actualizó con `main` por `rebase` (el hook deniega `git merge`) y se subió con `--force-with-lease`.
- Aprendí:
  - Cuando el hook deniega una operación, la vía permitida (`rebase`) tiene un coste que hay que explicar: reescribe el historial de la rama y pide confirmación al subirla.
  - Una protección defensiva se puede escribir con pruebas aunque no haya dispositivo, pero hay que dejar dicho qué sigue sin verificar y por qué.
  - Un falso positivo conocido de ESLint (`AndroidImportance` reexportado con `export *`) se desactiva solo en esa línea y con su motivo.
- Pendiente: probar en un Android real (permiso, formato de hora y checklist), la ronda 2 del spike en iPhone y decidir el ADR-0002 (ver Pendientes).

### feat/hu-005-anillo-y-gracia · Anillo de constancia y mensaje de gracia (HU-005) · 2026-12-22
- Entregable: `fechas.ts` (`diasEntre`, `sumarDias`), `situacion-del-ciclo.ts` (`situacionDelCiclo`, `resumenDelInicio`), `AnilloConstancia` con arco continuo en `react-native-svg`, `ContenedorInicio` y el inicio con anillo y mensaje de gracia; `specs/HU-005/spec.md` y cuatro escenarios nuevos en la historia. 256 tests en 20 suites; `typecheck`, `lint`, bundles de Android e iOS (que ahora incluyen `react-native-svg`) y `expo-doctor` (20 de 20) sin errores.
- Decisiones:
  - Arco continuo en lugar de un anillo de 66 marcas: solo muestra lo acumulado, sin huecos que parezcan una racha rota.
  - "Retomando" = hoy no cumplido y al menos un día completo sin sesión desde el último día cumplido (o desde el onboarding si nunca cumplió). Un solo mensaje de gracia, "Cada día cuenta. Empieza hoy con 15 segundos.", para todos los casos de retorno.
  - Sin culpa por construcción: `resumenDelInicio` devuelve solo `{ diasCumplidos, mensajeDeGracia }`; el número de días que faltaron no sale del dominio y la pantalla no puede mostrarlo.
  - El inicio recalcula con la fecha de hoy cada vez que recupera el foco. Se creó `ContenedorInicio` (no estaba en el plan) para probar ese recálculo y el cruce de medianoche con datos reales sin depender de Expo Router.
  - Si no se pueden leer los días, el inicio no inventa un mensaje de gracia.
  - Se alinearon los textos de la historia con el inicio: "N de 66 días cumplidos".
- Aprendí:
  - `react-native-svg` representa un desplazamiento de 0 como `null`; las pruebas del arco completo deben tratarlo como 0.
  - El número de módulos del bundle sirve para comprobar que una dependencia nueva queda empaquetada de verdad, no solo instalada.
  - Una expresión regular demasiado amplia (`\d{2,}`) detectó el "15" legítimo del mensaje aprobado: conviene comprobar la ausencia de lo que sí está prohibido, no de todo lo parecido.
  - Separar el contenedor de la ruta permite probar el comportamiento de "al recuperar el foco" con una simple propiedad `version`.
- Pendiente: revisar el anillo en un teléfono (extremo con 0 días, orientación y mensaje), `npm audit` con el aviso de `css-what`, y unificar `sumarDias` al retomar el spike (ver Pendientes).

### feat/hu-003-micro-cierre · Micro-cierre emocional opcional (HU-003) · 2026-12-22
- Entregable: `registrarEmocion` y `guardarEmocionSiNoHay` (dominio y repositorio con AsyncStorage), micro-cierre en `DiaCompletado` ("¿Cómo te sientes?" con En paz, Agradecido y Fortalecido) y `specs/HU-003/spec.md` con tres escenarios nuevos en la historia. 181 tests en 15 suites; `typecheck`, `lint`, bundles de Android e iOS y `expo-doctor` (20 de 20) sin errores.
- Decisiones:
  - `DiaCumplido` gana `emocion?` opcional: los días guardados antes no necesitan migración, y una emoción inválida se ignora conservando el día.
  - La primera emoción gana y no se cambia; al elegir una desaparecen las opciones y se muestra "Gracias por este momento.".
  - La emoción se guarda en el día que se cumplió (la fecha que devolvió el registro), no en la fecha del toque, para que cruzar la medianoche no la mueva de día.
  - Un error al guardar la emoción no deshace el día cumplido y permite reintentar ("No pudimos guardar cómo te sientes. Inténtalo de nuevo").
  - El micro-cierre no se vuelve a ofrecer en "Ya cumpliste hoy" ni se muestra allí la emoción elegida; la emoción nunca se envía en RT-01.
  - Los pasos de dominio e infraestructura se commitearon juntos para que cada commit compile (la interfaz del repositorio ganó una operación).
- Aprendí:
  - Añadir una operación a una interfaz del dominio obliga a actualizar todos los repositorios de prueba: el typecheck lo detecta, pero el test runner no.
  - Un campo opcional con lectura tolerante evita migrar datos y no arriesga los días ya guardados.
  - Pasar al caso de uso la fecha del día cumplido, en lugar de recalcularla, resuelve el cruce de medianoche sin lógica de reloj.
  - Una aserción con `getAllByText` falla cuando no hay nada; para comprobar ausencia hay que usar `queryAllByText`.
- Pendiente: probar el micro-cierre en un dispositivo, y la verificación física de HU-001 y HU-002 (ver Pendientes).

### feat/hu-002b-sesion-diaria · Pantalla de sesión diaria y contenido de muestra (HU-002, parte b) · 2026-12-22
- Entregable: pantalla de sesión (`Sesion`, `SelectorNivel`, `LecturaSesion`, `DiaCompletado`, `YaCumplido`), ruta `src/app/sesion.tsx`, inicio con días cumplidos y botón "Hacer mi sesión de hoy", ciclo de 66 días (`diaDelCiclo`, `porcentajeDelCiclo`), orden aleatorio del contenido y banco de muestra de 14 temas × 3 niveles × 2 disciplinas. 153 tests en 14 suites; `typecheck`, `lint`, bundles de Android e iOS y `expo-doctor` (20 de 20) sin errores.
- Decisiones:
  - La fecha del día se calcula al tocar "Terminé", no al abrir la sesión. Si el día ya está cumplido se muestra "Ya cumpliste hoy" con el texto del nivel del primer registro, sin botón "Terminé" y con "Volver al inicio".
  - Se puede cambiar de nivel antes de terminar sin que quede nada registrado.
  - El día del ciclo que lee el contenido es días cumplidos + 1, con máximo 66.
  - Contenido de muestra en modo aleatorio: cada persona tiene su orden propio, por rondas de 14 temas con semilla derivada del hábito. Sin repetir dentro de una ronda ni entre rondas; volver a entrar el mismo día da el mismo texto. Los tres niveles de un tema comparten tema. El contenido real se servirá en modo secuencial cambiando un argumento.
  - Textos de Salmos en la Reina-Valera 1909 (dominio público) y oraciones guiadas originales, con tono de gracia; los versículos dudosos se recortaron.
  - El inicio muestra "Día 1 de 66" con 0 días y "N de 66 días cumplidos" con su porcentaje; el círculo sigue siendo provisional hasta HU-005.
- Aprendí:
  - Un orden por rondas con semilla determinista da variedad sin guardar estado y se prueba con propiedades, sin azar real.
  - Una prueba de tono ("sin culpa ni exigencias") encontró una frase amable que no cumplía la regla; se corrigió el texto, no la prueba.
  - La prueba de fuego volvió a validar los tests: fecha fija y día del ciclo roto hicieron fallar 6 tests de pantalla; quitar el ajuste entre rondas hizo fallar los 2 del borde.
  - Las rutas finas se cubren con una prueba de integración con almacenamiento y contenido reales, en lugar de probar la ruta en sí.
- Pendiente: verificar las citas de los 14 Salmos, probar en un dispositivo, paso a modo secuencial con el contenido real, error si falla la lectura del historial y los de HU-003, HU-004 y HU-005 (ver Pendientes).

### feat/hu-002a-dias-cumplidos · Dominio y persistencia de días cumplidos (HU-002, parte a) · 2026-12-22
- Entregable: `registrarDiaCumplido` en `src/dominio/dias-cumplidos.ts` y `RepositorioDiasCumplidosAsyncStorage` en `src/infraestructura/`, con `specs/HU-002/spec.md` y dos escenarios nuevos en la historia. 67 tests en verde; `typecheck`, `lint` y `build` en 0.
- Decisiones:
  - Un día solo cuenta una vez y se conserva el nivel del primer registro.
  - El repositorio expone `guardarSiNoExiste`, atómico, que devuelve el día, si lo creó y el total; se serializa con una cola compartida para que un doble toque no duplique el día ni pierda otros.
  - Mensaje de error al guardar: "No pudimos guardar tu día. Inténtalo de nuevo". Sin tope de días en esta parte; el fin del ciclo es el Should #9.
  - El día del ciclo que lee el contenido es días cumplidos + 1, no el calendario.
  - La fecha la calcula quien llama al tocar "Terminé", así la sesión que cruza la medianoche cuenta en la fecha correcta sin lógica extra.
  - Datos corruptos: se tratan como vacíos y se ignoran las entradas inválidas; un dato corrupto se pierde al siguiente guardado (aceptado en el MVP).
- Aprendí:
  - La prueba de fuego valida las pruebas de concurrencia: quitar la cola hizo fallar exactamente los dos tests de concurrencia.
  - Un guardado atómico necesita una operación del repositorio ("guardar si no existe"), no una lectura seguida de una escritura desde el dominio.
  - Devolver el total desde el propio guardado evita una segunda lectura y una inconsistencia si esa lectura falla.
- Pendiente: HU-002 (b) con la pantalla de sesión, calcular `hoy` al tocar "Terminé" y el contenido de muestra (ver Pendientes).

### feat/ui-hu-001-onboarding · Interfaz e infraestructura de HU-001 · 2026-12-21
- Entregable: HU-001 completa. Dominio con validación de hora y fallo al guardar; infraestructura con AsyncStorage, permiso de notificaciones y ayudantes de fecha; interfaz con Expo Router (onboarding de 3 pasos, aviso previo al permiso y pantalla inicial). 47 tests en verde; `typecheck`, `lint`, bundles de Android e iOS y `expo-doctor` (20 de 20) sin errores.
- Decisiones:
  - AsyncStorage detrás de la interfaz `RepositorioHabito`: lo más simple para este volumen, incluido en el SDK 58 y fácil de cambiar por SQLite si se necesita historial.
  - Expo Router con rutas solo en `src/app` y componentes en `src/componentes`; el onboarding es una pantalla con los 3 pasos como estado interno.
  - Validación en ejecución solo de la hora (`HORA_INVALIDA`: "Elige una hora válida"); si el repositorio falla, `NO_SE_PUDO_GUARDAR`: "No pudimos guardar tu configuración. Inténtalo de nuevo".
  - Orden del permiso: confirmar hora → guardar el hábito → aviso previo → permiso → pantalla inicial. Rechazar el permiso o tocar "Ahora no" no bloquea el onboarding.
  - Un solo PR con 5 commits separados (spec, dominio, infraestructura, interfaz y `CONTEXT.md`).
- Aprendí:
  - La versión 14 de `@testing-library/react-native` es asíncrona (`await render`, `userEvent`) y exige el paquete `test-renderer`.
  - El SDK fija `react-dom@19.3.0`: `npx expo install react-dom` resolvió el conflicto de pares sin forzar nada.
  - En Expo Router cada archivo de `src/app` es una ruta, así que los componentes van fuera de esa carpeta.
  - El selector nativo decide el formato 12 h / 24 h; en Android conviene verificar el botón que abre el diálogo.
- Pendiente: prueba real en dispositivo con Expo Go, formato 12 h / 24 h en Android, spike de recordatorios (HU-004), anillo real (HU-005) y límite defensivo de 60 caracteres en el dominio (ver Pendientes).

### feat/hu-001-configurar-habito · Dominio de HU-001 con TDD · 2026-12-21
- Entregable: `src/dominio/configurar-habito.ts` y 8 tests en `src/dominio/configurar-habito.test.ts` (5 escenarios Gherkin, la regla R4 y 2 de borde), todos en verde. Harness comprobado: los hooks de git pasan sus pruebas y bloquearon en vivo el push a `main` y el borrado de ramas. `npm test`, `typecheck`, `build` y `lint` terminan en 0.
- Decisiones:
  - Caso de uso puro `configurarHabito(entrada, { repositorio, hoy })` con repositorio como interfaz y fecha inyectada: se prueba sin React ni Expo.
  - El dominio devuelve el progreso objetivo (0 cumplidos de 66, 0 %); la interfaz decide si lo presenta como "Día 1" o "0 de 66 días".
  - Texto del aviso previo ajustado a "Puedes desactivarlo cuando quieras desde los ajustes de tu teléfono", para no ampliar el alcance del MVP (cambiar o desactivar dentro de la app es un Should).
  - La validación en ejecución de lista cerrada, disciplina y hora queda para la fase 5; el fallo al guardar, para el almacenamiento real.
  - Se añadió `"types": ["jest"]` en `tsconfig.json` porque TypeScript 6 no carga `@types/jest` automáticamente.
- Aprendí:
  - La prueba de fuego funciona: quitar el `trim()` hizo fallar justo el test de la regla R4.
  - Un rojo por módulo inexistente no ejecuta ningún test; el rojo por aserción solo aparece cuando el módulo existe.
  - La revisión frente a la spec detectó huecos que los tests no cubrían: los tipos de TypeScript no sustituyen la validación en ejecución.
- Pendiente: validación en ejecución en el dominio, mensaje para hora inválida, fallo al guardar y navegación y almacenamiento (ver Pendientes).

### docs/spec-arquitectura · Stack, spec de HU-001, dominio, arquitectura y esqueleto · 2026-12-21
- Entregable: `docs/adr/0001-stack.md`, `docs/dominio.md`, `docs/arquitectura.md` (C4 niveles 1 y 2), `specs/HU-001/spec.md` y el esqueleto de Expo con TypeScript que compila y arranca. `CLAUDE.md` con los comandos reales y la sección "Código".
- Decisiones:
  - React Native con Expo y TypeScript (ADR-0001): una sola base de código para Android e iOS, mejor soporte potencial de notificaciones locales (HU-004) que una PWA, y ruta clara hacia beta cerrada y tiendas.
  - Sin backend en el MVP: datos solo en local, sin login ni cuenta.
  - HU-001 como primera historia a construir: estrena TDD en `src/dominio`.
  - Ancla libre con corte en 60 caracteres y contador discreto; un texto solo con espacios cuenta como vacío.
  - Hora sugerida 07:00 con el formato del sistema (12 h o 24 h). El onboarding no guarda progreso parcial y vuelve al paso 1.
  - El permiso de notificaciones se pide al final de HU-001 con un aviso previo no bloqueante.
  - Capas `src/dominio` (sin React ni Expo), `src/app` y `src/infraestructura`; se eliminaron los archivos PWA y `public/` pasó a `assets/`.
- Aprendí:
  - Las decisiones de arquitectura afectan el texto de la interfaz, y al revés: el aviso previo prometía una acción que aún no está en el alcance mínimo.
  - Las restricciones de plataforma se validan temprano: el límite de 64 notificaciones pendientes en iOS y el SDK 58 de Expo piden un spike real antes de comprometer HU-004.
  - Aislar `src/dominio` desde el principio prepara el terreno para TDD, aunque aún no haya pruebas.
- Pendiente: spike de notificaciones, texto del aviso frente al Should, destino de RT-01, almacenamiento y navegación, bundle ID y package, `npm audit` y contenido de los 66 días (ver Pendientes).

### docs/prd · PRD, MVP e historias de Candil · 2026-12-21
- Entregable: `docs/prd.md` (7 secciones), 5 historias `HU-001` a `HU-005` en `docs/historias/` con escenarios Gherkin y revisión INVEST. La ficha se alineó con el micro-cierre, la ausencia de cuenta y la métrica.
- Decisiones:
  - 5 Must con historia (onboarding, sesión diaria, micro-cierre, recordatorio, anillo de constancia) y el registro anónimo de uso como requisito transversal RT-01, para no pasar de 5 Must.
  - Oración guiada solo en texto, sin audio. Sin widget, sin cuenta ni login: los datos viven solo en el dispositivo.
  - El ciclo se completa al sumar 66 días cumplidos; la métrica principal exige al menos 4 días cumplidos en cada una de las 9 semanas completas tras el onboarding.
  - Día de 00:00 a 00:00 hora local, cuenta en la fecha de "Terminé". Micro-cierre opcional. Ancla: lista cerrada más "Otro...".
  - La emoción del micro-cierre se queda solo en local: RT-01 no envía datos sensibles ni creencias.
- Aprendí:
  - Al escribir escenarios con datos concretos aparecieron reglas que el PRD no tenía (corte del día, fin del ciclo, texto del recordatorio).
  - La revisión crítica detectó ambigüedades en las métricas que habrían impedido medirlas.
  - Los textos con preposición variable ("después de" / "antes de") obligan a guardar el ancla como frase completa.
- Pendiente: stack y fiabilidad de recordatorios en PWA, métrica de recuperación de 48 h, contenido de los 66 días, jurisdicción y consentimiento, y permiso de notificaciones (ver Pendientes).

### docs/iniciar-proyecto · Ficha de la idea de Candil · 2026-12-21
- Entregable: `docs/ficha-idea.md` aprobada, `CLAUDE.md` con nombre y frase, `CONTEXT.md` al día.
- Decisiones:
  - Una sola disciplina activa en el MVP (oración guiada o lectura de un Salmo): evita dispersar al usuario y reduce la fricción al empezar.
  - Ciclo de 66 días con anillo de constancia, sin rachas punitivas: se alinea con la investigación sobre automaticidad de hábitos (Lally et al.) y evita el abandono por culpa.
  - Día cumplido con cualquiera de los 3 niveles (15 s / 1 min / 5 min), con la métrica sobre quienes completan el onboarding: da flexibilidad en días caóticos y evita distorsionar la métrica con descargas curiosas.
  - Anclaje a una rutina existente ("Después de X, haré Y") como disparador. El micro-cierre emocional queda como propuesta, pendiente de decidir.
- Aprendí:
  - El problema es la fricción y la culpa, no la falta de contenido espiritual. El diferenciador está en el diseño conductual.
  - Reducir la barrera al mínimo y permitir fallar sin volver a cero hace sostenible la disciplina.
  - Definir métricas y "qué NO es" antes de programar acota el MVP.
- Pendiente: stack y plataforma, definición de "oración guiada", contenido inicial, widget y micro-cierre emocional (ver Pendientes).

```
### <tipo/slug> · Título · AAAA-MM-DD
- Entregable: …
- Decisiones: … (enlace al ADR si aplica)
- Aprendí: …
- Pendiente: …
```
