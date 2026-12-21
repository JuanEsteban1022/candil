# CONTEXT.md

Memoria del proyecto entre sesiones. Un hook inyecta la tabla **Estado actual** al iniciar Claude Code. Mantenla corta (máximo 15 filas).

## Estado actual

| Campo | Valor |
|---|---|
| Producto | Candil |
| Fase | 1 · Idea (ficha aprobada) |
| Tarea en curso | `docs/iniciar-proyecto`: ficha de la idea, `CLAUDE.md` y `CONTEXT.md` |
| Última tarea cerrada | — |
| Fecha | 2026-12-21 |
| Siguiente paso | Cerrar la tarea con `/cerrar-tarea` y empezar la fase 2 (PRD) con `docs/guias/02-prd.md` |

---

## Fases

Guías en [`docs/guias/`](docs/guias/README.md). Marca cada fase al cerrarla.

- [x] 1 · Idea → `docs/ficha-idea.md`
- [ ] 2 · PRD → `docs/prd.md` + `docs/historias/`
- [ ] 3 · Spec y arquitectura → `specs/` + `docs/dominio.md` + `docs/arquitectura.md` + `docs/adr/` + esqueleto
- [ ] 4 · Harness y primera historia con TDD
- [ ] 5 · Construcción y calidad (historias en paralelo, revisión de PR, E2E)
- [ ] 6 · Despliegue (CI, contenedor o plataforma, seguridad, observabilidad)

## Stack

_(Resumen de una línea. El detalle y el porqué van en `docs/adr/0001-stack.md`.)_

## Pendientes

Lo que apareció pero no es de la tarea actual.

- La carpeta aún no es un repositorio git: hacer `git init` y crear la rama de tarea antes del commit.
- Decidir el stack (app móvil) en la fase 3: `docs/adr/0001-stack.md`.
- Validar los supuestos de la ficha (una sola disciplina, ciclo de 66 días sin rachas punitivas, valor del nivel de 15 segundos).
- Revisar `public/` (iconos y `manifest.json` PWA ya presentes): decidir en la fase 3 si la PWA es parte del MVP.

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

```
### <tipo/slug> · Título · AAAA-MM-DD
- Entregable: …
- Decisiones: … (enlace al ADR si aplica)
- Aprendí: …
- Pendiente: …
```
