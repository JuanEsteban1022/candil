# Spec · HU-006 Cambiar la hora de mi recordatorio

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-006/spec.md`.

## 1. Contexto
La persona puede cambiar la hora de su recordatorio desde una pantalla de Ajustes, sin repetir el onboarding. Solo cambia la **hora** del hábito: al guardar se recalculan los avisos con las reglas de HU-004 y nada más se toca (ni el progreso ni el texto que toca leer). El ancla y el nivel por defecto quedan para otras historias. Historia: `docs/historias/HU-006-cambiar-hora-del-recordatorio.md`.

## 2. Criterios de aceptación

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

## 3. Reglas de negocio
- **R1.** Solo cambia la hora del hábito. La disciplina, el ancla, la fecha de onboarding, los días cumplidos y el progreso no cambian.
- **R2.** La hora nueva se valida como en HU-001 (`validarHora`, formato HH:MM). Una hora inválida se rechaza con "Elige una hora válida" y no se guarda nada.
- **R3.** Elegir la hora que ya está guardada no es un error ni cambia nada: no se guarda de nuevo ni se tocan los avisos.
- **R4.** Primero se guarda la hora y después se recalculan los avisos. Si no se puede guardar, se muestra "No pudimos guardar tu configuración. Inténtalo de nuevo", se conserva la hora anterior y los avisos no se tocan.
- **R5.** Al guardar se recalculan al instante todos los avisos con la hora nueva (cancelar todos y reprogramar: ventana de 30 días y aviso de reactivación, ADR-0002). El aviso de hoy solo se programa si hoy no está cumplido y la hora nueva aún no pasó (HU-004 R3). No queda ningún aviso con la hora anterior.
- **R6.** Sin permiso de notificaciones la hora se guarda igual y no se programa nada; el inicio muestra la tarjeta de HU-004. Al conceder el permiso, los avisos salen con la hora nueva.
- **R7.** Un fallo al reprogramar los avisos no se muestra ni deshace la hora guardada: se reintenta al abrir la app (HU-004 R11). Si no se pueden leer los días cumplidos, la hora se guarda y no se reprograma nada hasta la próxima apertura (podría avisarse de un día ya cumplido).
- **R8.** Ajustes se abre con un botón en la cabecera del inicio. Muestra "Hora del recordatorio" con la hora guardada, el selector de hora de HU-001 y el botón "Guardar". Salir sin guardar no cambia nada.
- **R9.** Tras guardar, la pantalla se queda en Ajustes mostrando la hora guardada, sin mensaje de éxito. Al volver al inicio se ve el ancla con la hora nueva: el inicio vuelve a leer el hábito cada vez que recupera el foco.
- **R10.** Ningún texto habla de cambios "tardíos", atrasos ni días perdidos (sin culpa).
- **R11 (cambia HU-002 R16).** La semilla del orden aleatorio del contenido de muestra sale de la **fecha de onboarding y la disciplina** (HU-007 la deja solo en la fecha de onboarding). Cambiar la hora (o, más adelante, el ancla) no reordena los textos ni repite uno ya leído.

## 4. Contrato
| Entrada de `cambiarHoraDelRecordatorio` | Tipo | Obligatoria | Validación |
|---|---|---|---|
| habito | Habito | sí | el hábito actual |
| hora | string HH:MM | sí | `validarHora` (R2) |
| dias | DiaCumplido[] o null | sí | null si no se pudieron leer (R7) |
| ahora | { fecha, hora } | sí | fecha y hora local de ahora |
| repositorio | RepositorioHabito | sí | `guardar(habito)` |
| programador | ProgramadorDeAvisos | sí | el de HU-004 |

| Salida | Tipo | Descripción |
|---|---|---|
| ok | true | La hora quedó guardada |
| habito | Habito | El hábito con la hora nueva (el mismo si no cambió) |
| cambio | boolean | false si la hora elegida ya era la guardada (R3) |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| HORA_INVALIDA | La hora no cumple HH:MM | "Elige una hora válida" |
| NO_SE_PUDO_GUARDAR | El repositorio lanza al guardar | "No pudimos guardar tu configuración. Inténtalo de nuevo" |

`semillaDeHabito(habito)`: depende solo de `fechaOnboarding` y `disciplina` (R11); desde HU-007, solo de `fechaOnboarding`.

## 5. Fuera de alcance
- Cambiar el ancla o el nivel por defecto (historias aparte).
- Mensaje de éxito al guardar.
- Cambiar la disciplina o reiniciar el ciclo.

## 6. Preguntas abiertas
- Ninguna. Las decisiones del alcance, la semilla del contenido y los textos nuevos ("Ajustes", "Hora del recordatorio" y "Guardar") quedaron aprobadas con la historia.
