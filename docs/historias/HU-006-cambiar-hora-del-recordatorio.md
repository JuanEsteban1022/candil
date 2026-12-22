# HU-006 · Cambiar la hora de mi recordatorio

**Como** profesional con un horario cambiante **quiero** cambiar la hora a la que Candil me avisa **para** que el recordatorio siga cayendo en mi rutina cuando mi horario cambia, sin tener que empezar de cero.

| Campo | Valor |
|---|---|
| Prioridad | Should (parte de "Ajustar hora, ancla o nivel por defecto" del PRD) |
| Depende de | HU-001, HU-004 |

## Notas
- **Alcance:** solo la **hora**. Cambiar el ancla y el nivel por defecto del PRD quedan para historias aparte; la pantalla de ajustes se diseña para poder sumarlos después.
- **Dónde se cambia:** un botón de ajustes en la cabecera del inicio abre la pantalla "Ajustes", con la fila "Hora del recordatorio" y la hora actual. Se elige con el mismo selector de hora de HU-001 y se confirma con "Guardar". Salir sin guardar no cambia nada.
- **Qué cambia y qué no:** solo cambia la hora del hábito. No cambia la disciplina, el ancla, la fecha de onboarding, los días cumplidos, el progreso del ciclo ni el texto que toca leer hoy.
- **Recordatorios:** al guardar se recalculan al instante los avisos con la hora nueva, con las mismas reglas de HU-004 (ventana de 30 días y aviso de reactivación). El de hoy solo se programa si el día no está cumplido y la hora nueva aún no pasó.
- **Permiso:** la hora se guarda aunque no haya permiso de notificaciones. Sin permiso no se programa nada y el inicio muestra la tarjeta de HU-004; al concederlo, los avisos salen con la hora nueva.
- **Errores:** si no se puede guardar, se muestra el mensaje "No pudimos guardar tu configuración. Inténtalo de nuevo" y se conserva la hora anterior, con sus avisos. Un fallo al reprogramar los avisos no se muestra ni bloquea: la hora ya quedó guardada y se reintenta al abrir la app (como en HU-004).
- Sin tono de culpa: ningún texto habla de cambios "tardíos" ni de días perdidos.
- **Contenido de muestra (cambio en HU-002 R16):** hoy el orden aleatorio del contenido se calcula con la fecha de onboarding, la disciplina, el ancla **y la hora**; cambiar la hora reordenaría los textos y podría repetir uno ya leído. Con esta historia la semilla usa solo la fecha de onboarding y la disciplina (HU-007 quita después la disciplina: queda solo la fecha de onboarding), así que editar la hora (o, más adelante, el ancla) no altera el contenido.
- Funciona sin conexión y sin cuenta.

## Criterios de aceptación

```gherkin
Escenario: Daniela cambia la hora de su recordatorio
  Dado que Daniela configuró el ancla "Después de preparar el café" a las 06:50
  Cuando abre Ajustes, elige las 07:30 y toca "Guardar"
  Entonces ve "Hora del recordatorio" con 07:30
  Y al volver al inicio ve el ancla "Después de preparar el café · 07:30"
  Y al reabrir Candil sigue viendo las 07:30

Escenario: Los avisos se reprograman con la hora nueva
  Dado que Daniela tiene los avisos programados a las 06:50 y no ha cumplido ningún día
  Cuando el 2027-01-05 a las 06:00 cambia su hora a las 07:30
  Entonces quedan programados los avisos de las 07:30, uno por día, desde el 2027-01-05 hasta el 2027-02-03
  Y un aviso de reactivación el 2027-02-04 a las 07:30
  Y no queda ningún aviso a las 06:50

Escenario: Si la hora nueva de hoy aún no llegó, hoy recibe el aviso a esa hora
  Dado que Daniela no cumplió el día 2027-01-05 y son las 06:00
  Cuando cambia su hora de las 06:50 a las 06:20
  Entonces hoy recibe el aviso a las 06:20

Escenario: Si la hora nueva de hoy ya pasó, hoy no hay aviso y mañana sí
  Dado que Daniela no cumplió el día 2027-01-05 y son las 08:00
  Cuando cambia su hora de las 06:50 a las 07:30
  Entonces hoy no se programa ningún aviso
  Y el aviso del 2027-01-06 queda a las 07:30

Escenario: Si ya cumplió hoy, el cambio solo afecta a los días siguientes
  Dado que Daniela cumplió el día 2027-01-05 a las 06:45
  Cuando cambia su hora a las 07:30
  Entonces no hay aviso el 2027-01-05
  Y el aviso del 2027-01-06 queda a las 07:30

Escenario: Sin permiso de notificaciones la hora se guarda y no se programa nada
  Dado que Daniela negó el permiso de notificaciones
  Cuando cambia su hora a las 07:30
  Entonces la hora queda guardada en 07:30
  Y no se programa ningún aviso
  Y al volver al inicio ve el aviso "Activa las notificaciones para recibir tu recordatorio"

Escenario: Cambiar la hora no toca el progreso ni el contenido
  Dado que Daniela tiene 12 de 66 días cumplidos y hoy le toca el día 13 del ciclo
  Cuando cambia su hora a las 07:30
  Entonces sigue viendo "12 / 66 días"
  Y el texto del día 13 es el mismo que veía antes del cambio

Escenario: Salir de Ajustes sin guardar no cambia nada
  Dado que Daniela tiene la hora en 06:50
  Cuando abre Ajustes, elige las 07:30 y vuelve atrás sin tocar "Guardar"
  Entonces su hora sigue siendo 06:50
  Y sus avisos no cambian

Escenario: Elegir la misma hora no cambia nada
  Dado que Daniela tiene la hora en 06:50
  Cuando abre Ajustes, deja las 06:50 y toca "Guardar"
  Entonces no ve ningún error
  Y sus avisos siguen a las 06:50

Escenario: No se puede guardar la hora
  Dado que Daniela tiene la hora en 06:50 y el almacenamiento falla
  Cuando elige las 07:30 y toca "Guardar"
  Entonces ve el mensaje "No pudimos guardar tu configuración. Inténtalo de nuevo"
  Y su hora sigue siendo 06:50
  Y sus avisos siguen a las 06:50

Escenario: Falla la reprogramación de los avisos
  Dado que Daniela cambió su hora a las 07:30 y el sistema no pudo programar los avisos
  Cuando termina de guardar
  Entonces no ve ningún error
  Y su hora queda en 07:30
  Y al abrir Candil de nuevo se reintenta programar los avisos a las 07:30
```

## Revisión INVEST
- [x] Independiente (solo necesita HU-001 y HU-004, ya construidas) · [x] Negociable (el alcance de ajustes crece en historias aparte) · [x] Valiosa (evita abandonar o desactivar avisos cuando cambia el horario) · [x] Estimable · [x] Pequeña (un caso de uso de dominio, una pantalla y la sincronización ya existente) · [x] Verificable (datos concretos en cada escenario)
