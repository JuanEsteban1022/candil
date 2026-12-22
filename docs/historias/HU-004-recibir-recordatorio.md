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
- **Un solo recordatorio por día:** no hay segundo aviso. El título de la notificación es "Candil".
- Se programan avisos individuales para los **próximos 30 días**, y se recalculan al abrir la app y al cumplir un día (ADR-0002). Al terminar la ventana hay un aviso de reactivación sin culpa: "Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera."
- **Al tocar "Terminé"** el aviso de ese día se cancela al instante, aunque la persona cierre la app enseguida.
- **Permiso:** concedido, se programa; sin preguntar (o tras "Ahora no"), el inicio ofrece activarlo con una tarjeta fija, sin forma de descartarla; denegado, el inicio muestra el aviso con el botón "Abrir ajustes".
- Un fallo al programar los avisos no bloquea la app ni muestra errores: se reintenta la próxima vez que se abre.
- Android: los avisos van en el canal `recordatorios`. La entrega en Android no está verificada.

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
  Y ve el botón "Abrir ajustes"

Escenario: El recordatorio no culpa tras días sin cumplir
  Dado que Daniela no cumplió los días 2027-01-06, 2027-01-07 y 2027-01-08
  Cuando recibe el recordatorio del 2027-01-09
  Entonces el texto no menciona "atrasado", "racha" ni "perdiste"

Escenario: Se programan los avisos de los próximos 30 días
  Dado que Daniela configuró el ancla "Después de preparar el café" a las 06:50
  Y no ha cumplido ningún día
  Cuando abre Candil a las 06:00 del 2027-01-05
  Entonces quedan programados los avisos de las 06:50, uno por día, desde el 2027-01-05 hasta el 2027-02-03
  Y un aviso de reactivación el 2027-02-04 a las 06:50

Escenario: Al terminar la sesión se cancela el aviso de hoy al instante
  Dado que Daniela tiene programado el aviso de las 06:50 del 2027-01-05
  Cuando toca "Terminé" a las 06:45 del 2027-01-05 y cierra la app enseguida
  Entonces el aviso del 2027-01-05 queda cancelado
  Y los avisos de los días siguientes siguen programados

Escenario: La ventana se renueva al abrir la app
  Dado que Daniela abrió Candil por última vez el 2027-01-05 y no volvió en 10 días
  Cuando abre Candil el 2027-01-15 a las 06:00
  Entonces quedan programados los avisos desde el 2027-01-15 hasta el 2027-02-13
  Y un aviso de reactivación el 2027-02-14 a las 06:50

Escenario: El aviso de reactivación no culpa
  Dado que Daniela no abre Candil durante 30 días
  Cuando llega el aviso de reactivación
  Entonces recibe el texto "Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera."
  Y el texto no menciona "atrasado", "racha" ni "perdiste"

Escenario: Quien eligió "Ahora no" puede activar el recordatorio después
  Dado que Daniela eligió "Ahora no" al configurar su hábito a las 06:50
  Cuando abre Candil
  Entonces ve "¿Quieres un recordatorio?" y "Te avisaremos a las 06:50, sin insistir."
  Y al tocar "Activar recordatorio" se le pide el permiso
  Y si lo concede, se programan los avisos y la tarjeta desaparece

Escenario: Al conceder el permiso desde los ajustes se programan los avisos
  Dado que Daniela había negado el permiso y lo activa en los ajustes del teléfono
  Cuando vuelve a abrir Candil
  Entonces ya no ve el aviso de activar las notificaciones
  Y quedan programados los avisos de los próximos 30 días

Escenario: Un fallo al programar los avisos no bloquea la app
  Dado que el sistema falla al programar los avisos
  Cuando Daniela abre Candil
  Entonces ve su inicio con normalidad, sin ningún mensaje de error
  Y Candil lo reintenta la próxima vez que abra la app
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
