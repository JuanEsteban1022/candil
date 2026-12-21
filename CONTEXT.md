# CONTEXT.md

Memoria del proyecto entre sesiones. Un hook inyecta la tabla **Estado actual** al iniciar Claude Code. Mantenla corta (máximo 15 filas).

## Estado actual

| Campo | Valor |
|---|---|
| Producto | Candil |
| Fase | 1 · Idea (completa) |
| Tarea en curso | — |
| Última tarea cerrada | `docs/iniciar-proyecto` |
| Fecha | 2026-12-21 |
| Siguiente paso | Fusionar el PR y empezar la fase 2 (PRD) con `docs/guias/02-prd.md` |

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

- `main` local contiene por error el commit de la ficha: tras fusionar el PR, sincronizar `main` con `origin/main`.
- Decidir el stack y la plataforma en la fase 3 (nativa, multiplataforma o PWA): `docs/adr/0001-stack.md`. `public/` ya trae iconos y `manifest.json` PWA.
- Validar los supuestos de la ficha (una sola disciplina, ciclo de 66 días sin rachas punitivas, valor del nivel de 15 segundos).
- Definir en el PRD qué es una "oración guiada": texto breve, audio pregrabado o ambos en los 3 niveles.
- Definir el origen y el volumen del contenido inicial para cubrir 66 días sin monotonía.
- Decidir si el widget de pantalla de bloqueo entra en el MVP (depende de la plataforma).
- Decidir si el micro-cierre emocional (En paz / Agradecido / Fortalecido) entra en el alcance y, si entra, añadirlo a la ficha.

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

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
