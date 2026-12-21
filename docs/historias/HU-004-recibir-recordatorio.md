# HU-004 · Recibir un recordatorio en mi hora ancla

**Como** profesional con muchas notificaciones **quiero** que Candil me avise a la hora de mi ancla **para** acordarme de mi hábito justo cuando empieza mi rutina.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001 |

## Notas
- El recordatorio usa la hora y el ancla configuradas en HU-001. El texto es la frase del ancla seguida de ", abre Candil".
- No se envía si el día ya está cumplido.
- Sin tono de culpa: nunca habla de días atrasados ni de rachas rotas.
- Funciona sin conexión y sin cuenta (notificación local del dispositivo).
- **Por confirmar:** si se envía un segundo aviso más tarde en el mismo día y cuántos recordatorios máximos hay por día.

## Criterios de aceptación

```gherkin
Escenario: Daniela recibe el recordatorio a la hora de su ancla
  Dado que Daniela configuró el ancla "Después de preparar el café" a las 06:50
  Y no ha cumplido el día 2027-01-05
  Cuando son las 06:50 del 2027-01-05
  Entonces recibe una notificación con el texto "Después de preparar el café, abre Candil"

Escenario: El texto sigue la preposición del ancla elegida
  Dado que Daniela cambió su ancla a "Antes de dormir" a las 22:30
  Cuando son las 22:30 del 2027-01-05 y no ha cumplido el día
  Entonces recibe una notificación con el texto "Antes de dormir, abre Candil"

Escenario: No hay recordatorio si ya cumplió el día
  Dado que Daniela cumplió el día 2027-01-05 a las 06:45
  Cuando son las 06:50 del 2027-01-05
  Entonces no recibe ninguna notificación ese día

Escenario: Daniela rechazó el permiso de notificaciones
  Dado que Daniela negó el permiso de notificaciones al configurar su hábito
  Cuando son las 06:50 del 2027-01-05
  Entonces no se envía ninguna notificación
  Y al abrir Candil ve el aviso "Activa las notificaciones para recibir tu recordatorio"

Escenario: El recordatorio no culpa tras días sin cumplir
  Dado que Daniela no cumplió los días 2027-01-06, 2027-01-07 y 2027-01-08
  Cuando recibe el recordatorio del 2027-01-09
  Entonces el texto no menciona "atrasado", "racha" ni "perdiste"
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
