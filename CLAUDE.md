# CLAUDE.md

> Plantilla. Complétala con `/iniciar-proyecto` o a mano. Mantenla corta: se carga en cada conversación.

## Producto
- Nombre: Candil
- En una frase: app móvil de micro-hábitos espirituales para profesionales y universitarios cristianos de 25 a 35 años; ancla una sola disciplina (oración guiada o lectura de un Salmo) a una rutina existente, con 3 niveles de esfuerzo (15 s / 1 min / 5 min) y un ciclo de 66 días sin rachas punitivas.
- Fuentes de verdad, en este orden: `docs/ficha-idea.md` → `docs/prd.md` → `specs/` → `docs/adr/`.
  Si alguna aún no existe, sáltala.

## Stack y comandos
- Stack: _(p. ej., Next.js + TypeScript; Python + FastAPI; Flutter…)_ · decidido en `docs/adr/0001-stack.md`
- Instalar: `_(comando)_`
- Pruebas: `_(comando)_`
- Lint: `_(comando)_`
- Compilar: `_(comando)_`
- Levantar en local: `_(comando)_`

## Código
- _(dónde va cada cosa; p. ej., el dominio en `src/dominio` sin depender del framework, la UI en `src/app`)_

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
