# HU-007 · Elegir la disciplina de hoy y cambiar mi habitual

**Como** persona que a veces no tiene ánimo de orar y prefiere leer un Salmo (o al revés) **quiero** poder hacer la otra disciplina hoy con un toque, y cambiar mi disciplina habitual cuando quiera **para** no abandonar el hábito en un día en que mi ánimo pide otra cosa.

| Campo | Valor |
|---|---|
| Prioridad | Should (cambia las reglas de HU-001 y HU-002) |
| Depende de | HU-001, HU-002, HU-006 |

> **Estado de las decisiones:** el enfoque (disciplina habitual + cambio de un toque en la sesión de hoy + cambio de la habitual en Ajustes) está **aprobado**. Los puntos marcados como "propuesta" están pendientes de aprobar.

## Notas
- **Una disciplina habitual.** Se elige en el onboarding (el texto "Solo una a la vez" pasa a **"Esta será tu habitual"**) y se puede cambiar en Ajustes. Sigue habiendo una sola disciplina anclada a la rutina; la otra es una elección de un día, nunca un plan paralelo.
- **La disciplina de hoy.** En la pantalla de elegir nivel ("¿Cómo está tu día?") aparece un enlace para hacer hoy la **otra** disciplina: "Hoy prefiero leer un Salmo" si la de hoy es Oración guiada, y "Hoy prefiero orar" si es Lectura de un Salmo. Un toque la cambia solo para esa sesión, y el mismo enlace permite volver a la habitual.
- **Qué recuerda y qué no.** La elección de hoy no se guarda: si se sale sin tocar "Terminé" no queda rastro (HU-002 R14) y mañana la sesión empieza con la habitual. Cuando el día se cumple, el día cumplido **guarda la disciplina con la que se hizo**, para que "Ya cumpliste hoy" muestre el mismo texto que se leyó.
- **Qué no cambia.** El anillo, los días cumplidos, el día del ciclo (cumplidos + 1), el mensaje de gracia, el recordatorio y la hora no dependen de la disciplina. Hacer la otra disciplina un día no cambia la habitual.
- **Cambiar la habitual en Ajustes.** Una sección "Disciplina habitual" con las dos opciones y la actual marcada. Elegir una guarda el cambio al instante; no cambia el progreso, la hora, el ancla ni los avisos. Elegir la que ya es la habitual no hace nada.
- **Contenido.** El día n del ciclo se lee en la disciplina de ese día. Con el contenido real, las dos disciplinas deben tener los 66 días (ya es el plan). Con el contenido de muestra, la semilla del orden aleatorio pasa a depender **solo de la fecha de onboarding**: así cambiar la habitual no reordena los textos ni repite uno ya leído (cambia HU-002 R16 y HU-006 R11).
- **Privacidad (RT-01).** La disciplina, la habitual y la de cada día **nunca se envían**: la foto de uso sigue siendo solo el ID, la fecha de onboarding, los días con su nivel y la versión.
- Sin tono de culpa: ningún texto sugiere que elegir la otra disciplina sea "faltar" a la habitual.
- Funciona sin conexión y sin cuenta.

**Textos nuevos (propuesta, a aprobar):** "Hoy: Lectura de un Salmo" / "Hoy: Oración guiada" (se muestra solo cuando la de hoy no es la habitual), "Disciplina habitual" (título de la sección de Ajustes). Ya aprobados: "Esta será tu habitual", "Hoy prefiero leer un Salmo" y "Hoy prefiero orar". El error al no poder guardar reutiliza "No pudimos guardar tu configuración. Inténtalo de nuevo".

## Criterios de aceptación

```gherkin
Escenario: Se ofrece hacer hoy la otra disciplina
  Dado que la disciplina habitual de Daniela es "Oración guiada" y el 2027-01-05 aún no cumplió el día
  Cuando abre la sesión
  Entonces ve "¿Cómo está tu día?" con los tres niveles
  Y ve el enlace "Hoy prefiero leer un Salmo"
  Y no ve ninguna indicación "Hoy:" porque la de hoy es la habitual

Escenario: Quien tiene el Salmo como habitual ve el enlace de oración
  Dado que la disciplina habitual de Daniela es "Lectura de un Salmo" y el 2027-01-05 aún no cumplió el día
  Cuando abre la sesión
  Entonces ve el enlace "Hoy prefiero orar"

Escenario: Hacer hoy la otra disciplina
  Dado que la habitual de Daniela es "Oración guiada", tiene 2 días cumplidos y el 2027-01-05 aún no cumplió
  Cuando toca "Hoy prefiero leer un Salmo" y elige el nivel de 1 minuto
  Entonces ve "Hoy: Lectura de un Salmo"
  Y ve el texto de 1 minuto del Salmo del día 3 del ciclo
  Y el enlace ahora dice "Hoy prefiero orar"

Escenario: Volver a la habitual antes de empezar
  Dado que Daniela tocó "Hoy prefiero leer un Salmo" y aún no eligió nivel
  Cuando toca "Hoy prefiero orar"
  Entonces deja de ver "Hoy: Lectura de un Salmo"
  Y al elegir un nivel ve el texto de Oración guiada del día 3 del ciclo

Escenario: El día cumplido guarda la disciplina con la que se hizo
  Dado que la habitual de Daniela es "Oración guiada"
  Cuando el 2027-01-05 hace la sesión de 1 minuto en "Lectura de un Salmo" y toca "Terminé"
  Y vuelve a abrir la sesión el mismo día
  Entonces ve "Ya cumpliste hoy" con el texto de 1 minuto del Salmo que leyó
  Y no ve ningún enlace "Hoy prefiero..."

Escenario: Mañana vuelve la habitual
  Dado que Daniela hizo "Lectura de un Salmo" el 2027-01-05 y su habitual es "Oración guiada"
  Cuando abre la sesión el 2027-01-06
  Entonces la sesión empieza con "Oración guiada"
  Y no ve ninguna indicación "Hoy:"

Escenario: Hacer la otra disciplina no cambia la habitual
  Dado que Daniela hizo "Lectura de un Salmo" el 2027-01-05 y su habitual es "Oración guiada"
  Cuando mira el inicio y abre Ajustes
  Entonces el inicio sigue mostrando "Oración guiada"
  Y en Ajustes "Oración guiada" sigue marcada como su disciplina habitual

Escenario: El progreso no depende de la disciplina
  Dado que Daniela cumplió el 2027-01-05 con Oración guiada, el 2027-01-06 con Lectura de un Salmo y el 2027-01-07 con Oración guiada
  Cuando mira el inicio el 2027-01-08
  Entonces ve "3 / 66 días"
  Y hoy le toca el día 4 del ciclo

Escenario: Salir sin terminar no deja rastro
  Dado que Daniela tocó "Hoy prefiero leer un Salmo" y eligió un nivel
  Cuando sale de la sesión sin tocar "Terminé"
  Y vuelve a abrirla el mismo día
  Entonces la sesión empieza con su disciplina habitual
  Y no se registró ningún día cumplido

Escenario: Los días de antes de este cambio se leen como la habitual
  Dado que Daniela tiene un día cumplido el 2027-01-05 guardado sin disciplina, con "Oración guiada" como habitual
  Cuando abre la sesión ese mismo día
  Entonces ve "Ya cumpliste hoy" con el texto de Oración guiada de ese nivel

Escenario: Cambiar la disciplina habitual en Ajustes
  Dado que la habitual de Daniela es "Oración guiada"
  Cuando abre Ajustes y toca "Lectura de un Salmo" en "Disciplina habitual"
  Entonces "Lectura de un Salmo" queda marcada
  Y el inicio muestra "Lectura de un Salmo"
  Y la sesión de mañana empieza con "Lectura de un Salmo"

Escenario: Cambiar la habitual no toca nada más
  Dado que Daniela tiene 12 de 66 días cumplidos, la hora 06:50 y el ancla "Después de preparar el café"
  Cuando cambia su disciplina habitual a "Lectura de un Salmo"
  Entonces sigue viendo "12 / 66 días"
  Y su hora sigue siendo 06:50 y su ancla la misma
  Y sus avisos siguen programados a las 06:50

Escenario: Elegir la que ya es la habitual no hace nada
  Dado que la habitual de Daniela es "Oración guiada"
  Cuando toca "Oración guiada" en "Disciplina habitual"
  Entonces no ve ningún error y no cambia nada

Escenario: No se puede guardar el cambio de habitual
  Dado que el almacenamiento falla
  Cuando Daniela toca "Lectura de un Salmo" en "Disciplina habitual"
  Entonces ve el mensaje "No pudimos guardar tu configuración. Inténtalo de nuevo"
  Y su disciplina habitual sigue siendo "Oración guiada"

Escenario: La disciplina nunca se envía en el registro anónimo
  Dado que Daniela aceptó compartir su uso y su habitual es "Oración guiada"
  Cuando cumple el 2027-01-05 con "Lectura de un Salmo"
  Entonces la foto de uso solo contiene el ID, la fecha de onboarding, los días con su nivel y la versión
  Y no aparece "Oración guiada" ni "Lectura de un Salmo"

Escenario: El onboarding dice que la disciplina es la habitual
  Dado que Daniela está en el primer paso del onboarding
  Cuando ve las dos disciplinas
  Entonces lee "Esta será tu habitual"
  Y no lee "Solo una a la vez"
```

## Revisión INVEST
- [x] Independiente (depende de HU-001, HU-002 y HU-006, ya construidas) · [x] Negociable (el enfoque está aprobado; los textos nuevos y el guardado inmediato en Ajustes son propuestas) · [x] Valiosa (evita abandonar el hábito cuando el ánimo del día pide la otra disciplina) · [x] Estimable · [ ] Pequeña (se construye en dos partes: la disciplina de hoy en la sesión y el cambio de la habitual en Ajustes) · [x] Verificable (datos concretos en cada escenario)
