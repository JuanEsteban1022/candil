# CONTEXT.md

Memoria del proyecto entre sesiones. Un hook inyecta la tabla **Estado actual** al iniciar Claude Code. Mantenla corta (máximo 15 filas).

## Estado actual

| Campo | Valor |
|---|---|
| Producto | Candil |
| Fase | 2 · PRD (completa) |
| Tarea en curso | — |
| Última tarea cerrada | `docs/prd` |
| Fecha | 2026-12-21 |
| Siguiente paso | Fusionar el PR y empezar la fase 3 (spec y arquitectura) con `docs/guias/03-spec-arquitectura.md`; decidir el stack en `docs/adr/0001-stack.md` |

---

## Fases

Guías en [`docs/guias/`](docs/guias/README.md). Marca cada fase al cerrarla.

- [x] 1 · Idea → `docs/ficha-idea.md`
- [x] 2 · PRD → `docs/prd.md` + `docs/historias/`
- [ ] 3 · Spec y arquitectura → `specs/` + `docs/dominio.md` + `docs/arquitectura.md` + `docs/adr/` + esqueleto
- [ ] 4 · Harness y primera historia con TDD
- [ ] 5 · Construcción y calidad (historias en paralelo, revisión de PR, E2E)
- [ ] 6 · Despliegue (CI, contenedor o plataforma, seguridad, observabilidad)

## Stack

_(Resumen de una línea. El detalle y el porqué van en `docs/adr/0001-stack.md`.)_

## Pendientes

Lo que apareció pero no es de la tarea actual.

- Decidir el stack y la plataforma en la fase 3 (nativa, multiplataforma o PWA): `docs/adr/0001-stack.md`. `public/` ya trae iconos y `manifest.json` PWA.
- Insumo clave del ADR-0001: la fiabilidad de los recordatorios locales (HU-004) en una PWA, sobre todo en iOS.
- Definir con precisión la métrica de recuperación (48 h): propuesta de fallo = día sin cumplir y retoma = día cumplido en los 2 días siguientes.
- Definir el método de registro de las métricas y los eventos de RT-01 (sin datos sensibles ni creencias).
- Definir la jurisdicción y el consentimiento para el registro anónimo de uso, y si el evento de la disciplina elegida debe enviarse.
- Definir autor y plazo del contenido de los 66 días: 396 piezas (66 días × 3 niveles × 2 disciplinas). Bloquea HU-002.
- Decidir dónde se pide el permiso de notificaciones (HU-001 o HU-004) y cuántos recordatorios máximos hay por día.
- Decidir si se parten HU-001 y HU-002 (INVEST: no son pequeñas) y si se estima HU-002 cuando el contenido esté definido.
- Validar los supuestos de la ficha (una sola disciplina, ciclo de 66 días sin rachas punitivas, valor del nivel de 15 segundos).

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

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
