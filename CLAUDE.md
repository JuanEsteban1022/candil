# CLAUDE.md

> Plantilla. Complétala con `/iniciar-proyecto` o a mano. Mantenla corta: se carga en cada conversación.

## Producto
- Nombre: Candil
- En una frase: app móvil de micro-hábitos espirituales para profesionales y universitarios cristianos de 25 a 35 años; ancla una sola disciplina (oración guiada o lectura de un Salmo) a una rutina existente, con 3 niveles de esfuerzo (15 s / 1 min / 5 min) y un ciclo de 66 días sin rachas punitivas.
- Fuentes de verdad, en este orden: `docs/ficha-idea.md` → `docs/prd.md` → `specs/` → `docs/adr/`.
  Si alguna aún no existe, sáltala.

## Stack y comandos
- Stack: React Native con Expo y TypeScript (Android e iOS) · decidido en `docs/adr/0001-stack.md`
- Instalar: `npm install`. Para añadir paquetes, usa `npx expo install <paquete>` (resuelve versiones compatibles con el SDK)
- Pruebas: `npm test` (Jest con `jest-expo`)
- Lint: `npm run lint`
- Compilar: `npm run build` (typecheck con `tsc --noEmit` y bundle de Android con `expo export`)
- Levantar en local: `npm start` (o `npm run android` / `npm run ios`)
- Typecheck solo: `npm run typecheck`

## Código
- `src/dominio`: reglas del hábito (día cumplido, ciclo de 66 días, progreso). TypeScript puro: **no importa React, React Native ni Expo**, para probarlo con TDD.
- `src/app`: **solo rutas** de Expo Router (cada archivo es una pantalla; `_layout.tsx` define la navegación). Sin lógica ni componentes reutilizables.
- `src/componentes`: componentes de interfaz (React Native), agrupados por pantalla o flujo. Muestran los mensajes que decide el dominio; no duplican reglas.
- `src/tema`: tokens del rediseño (colores, espaciado, radios y tipografía), carga de fuentes y cálculo de contraste. Salen de las maquetas de `design/`; una prueba comprueba que los pares de colores cumplan WCAG. No uses `fontWeight` con estas fuentes: el peso ya viene en cada familia.
- `src/componentes/ui`: componentes base del rediseño (`Texto`, `Icono`, `Logo`, `Boton`, `BotonDeIcono`, `Tarjeta`, `Opcion` y `Chip`) que usan el tema. Las pantallas usan estos componentes en lugar de estilos sueltos.
- `src/pruebas`: ayudantes compartidos solo para las pruebas (por ejemplo, un programador de avisos en memoria). El código de la app no los importa.
- `src/infraestructura`: almacenamiento local (AsyncStorage), permiso y notificaciones locales, ayudantes de fecha y el contenido de las sesiones. Implementa lo que necesita el dominio.
- Contenido de las sesiones: `crearContenidoDelDia(banco, { modo, semilla })` (en `src/infraestructura/contenido.ts`) convierte un banco en la función `ContenidoDelDia` que usa la pantalla. El banco de muestra está en `contenido-de-muestra.ts`. El contenido real de 66 días vive en `src/infraestructura/contenido-real/*.json` (guía de autoría en `docs/contenido/guia-de-autoria.md`, reglas en `specs/contenido-real/spec.md`); `crearContenidoActivo(habito)` (en `contenido-activo.ts`) lo usa en modo secuencial solo cuando está completo, válido y revisado, y si no, usa la muestra. `npm run contenido:validar` muestra el avance. La pantalla y sus tests no cambian.
- Registro anónimo de uso (RT-01): `src/dominio/compartir-uso.ts` (consentimiento, ID y envío, sin red) y `src/infraestructura/uso-anonimo-app.ts` (cableado real); la dirección del servicio sale de `EXPO_PUBLIC_USO_ANONIMO_URL` (ver `.env.example`) y sin ella no se envía nada. Decisión en `docs/adr/0003-registro-anonimo-de-uso.md`. El servicio que recibe la foto vive en `supabase/` (migración SQL, función de Deno y validador `validar-foto.ts`, que no importa nada para probarse con Jest); su guía de despliegue está en `docs/servicio/uso-anonimo.md`, y `npm run metricas -- fotos.json` calcula las métricas de la beta.
- Pruebas: el dominio y la infraestructura con Jest; los componentes con `@testing-library/react-native` (v14: `render` y `userEvent` son asíncronos). Los componentes reciben el repositorio y el permiso por propiedades, para probarlos sin dispositivo.
- `assets/`: iconos y splash (los referencia `app.json`).
- Las reglas de negocio salen de `specs/` y los términos de `docs/dominio.md` (lenguaje ubicuo).
- El generador de Expo trajo un `AGENTS.md` con guías para agentes: léelo antes de tocar APIs de Expo o React Native. La navegación usa Expo Router, como pide ese archivo.
- Las carpetas `ios/` y `android/` se generan solas (no se editan a mano). Para comportamiento nativo, usa `app.json` y plugins de configuración.
- En una versión nueva del SDK, consulta la documentación de la versión instalada: tus recuerdos de la API pueden estar desactualizados.

## Cómo trabajamos
- Explica antes de cambiar código: qué harás y por qué.
- Si el cambio toca varios archivos, propón un plan y espera mi "ok".
- Trabaja solo en la tarea actual (ver "Estado actual" en `CONTEXT.md`). Lo que no sea de esta tarea, anótalo en "Pendientes" y no lo hagas.
- No inventes requisitos: si algo no está en el PRD o la spec, pregúntame.
- Las historias se construyen con TDD: un test por escenario Gherkin, en rojo primero. Nunca cambies un test para que pase.

## Git
- Trabaja en una rama de tarea: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `test/…`. Nunca hagas commit en `main`.
- Commits pequeños, en español, con prefijo: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- No hagas merge ni push a `main`: los PR los fusiono yo.

## Idioma
Español, Markdown limpio.
