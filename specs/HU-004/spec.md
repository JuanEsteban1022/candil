# Spec · HU-004 Recibir un recordatorio en mi hora ancla

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-004/spec.md`.

## 1. Contexto
Candil avisa a la hora del ancla con una notificación local, sin conexión ni cuenta, y **no avisa si el día ya está cumplido**. Se programan avisos individuales para los próximos 30 días y se recalculan al abrir la app y al cumplir un día (ADR-0002). Historia: `docs/historias/HU-004-recibir-recordatorio.md`.

## 2. Criterios de aceptación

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

## 3. Reglas de negocio
- **R1.** Un aviso por día, a la hora local del ancla, con identificador determinista `recordatorio-AAAA-MM-DD`. **No hay segundo aviso el mismo día.**
- **R2.** El título es "Candil" y el cuerpo es la frase del ancla seguida de ", abre Candil" (por ejemplo, "Antes de dormir, abre Candil").
- **R3.** La ventana es de **30 días contando hoy**. Se omite el día de hoy si la hora del ancla ya pasó (o es la hora exacta) y se omiten los días ya cumplidos.
- **R4.** **Aviso de reactivación:** uno más, el día 31 contando hoy (hoy + 30), a la hora del ancla, con identificador `reactivacion-AAAA-MM-DD` y el texto "Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera." El título también es "Candil".
- **R5.** **Recálculo:** al abrir la app o volver al inicio se cancelan todos los avisos pendientes de Candil y se programan de nuevo los de la ventana. Es idempotente: no depende de lo que quedó programado antes.
- **R6.** **Al tocar "Terminé"** se cancela el aviso de ese día por su identificador, **de inmediato** y sin esperar a volver al inicio. El aviso de reactivación y los de los días siguientes no se tocan.
- **R7.** Los textos nunca mencionan días atrasados, rachas rotas ni pérdidas.
- **R8.** **Permiso.** Hay tres estados: concedido, sin preguntar y denegado.
  - Concedido: se programan los avisos.
  - Sin preguntar o tras "Ahora no": no se programa nada y el inicio ofrece activarlo.
  - Denegado: no se programa nada, se cancelan los pendientes y el inicio muestra el aviso con "Abrir ajustes".
- **R9.** **Inicio.**
  - Sin preguntar: tarjeta fija "¿Quieres un recordatorio?" con "Te avisaremos a las HH:MM, sin insistir." y el botón "Activar recordatorio". No se puede descartar.
  - Denegado: el texto "Activa las notificaciones para recibir tu recordatorio" y el botón "Abrir ajustes".
  - Concedido: no se muestra nada.
- **R10.** Al tocar "Activar recordatorio" se lanza el permiso del sistema; si se concede, se programan los avisos y la tarjeta desaparece; si se rechaza, pasa al estado denegado.
- **R11.** Un fallo al programar, cancelar o consultar el permiso no bloquea la app ni muestra errores: se reintenta la próxima vez que se abre.
- **R12.** En Android los avisos van en el canal `recordatorios` (se crea antes de pedir el permiso). No se piden alarmas exactas. En iOS no hay canales.

## 4. Contrato

| Función | Entrada | Salida |
|---|---|---|
| `textoDelRecordatorio(ancla)` | frase del ancla | `"<ancla>, abre Candil"` |
| `planDeAvisos({ hoy, horaActual, habito, fechasCumplidas, dias = 30 })` | fechas AAAA-MM-DD y horas HH:MM | lista de avisos `{ id, fecha, hora, titulo, texto, tipo }`, con `tipo` `diario` o `reactivacion` (R1 a R4) |
| `sincronizarRecordatorios({ habito, dias, ahora }, { programador })` | los días cumplidos y la fecha y hora de ahora | `{ ok: true, programados, permiso }`, o `{ ok: false }` si falló (R5, R8 y R11); nunca lanza. Devuelve el estado del permiso para que el inicio sepa qué tarjeta mostrar sin consultarlo otra vez |
| `cancelarRecordatorioDelDia(fecha, { programador })` | fecha del día cumplido | cancela `recordatorio-<fecha>` (R6); nunca lanza |

**`ProgramadorDeAvisos`** (interfaz del dominio): `estadoDelPermiso()` (`concedido`, `sin-preguntar` o `denegado`), `cancelarTodos()`, `cancelar(id)` y `programar(aviso)`.

| Estado del inicio | Cuándo | Qué muestra |
|---|---|---|
| Ninguno | Permiso concedido | Nada |
| Oferta | Permiso sin preguntar | "¿Quieres un recordatorio?", "Te avisaremos a las HH:MM, sin insistir." y "Activar recordatorio" |
| Ajustes | Permiso denegado | "Activa las notificaciones para recibir tu recordatorio" y "Abrir ajustes" |

## 5. Fuera de alcance
- Cambiar la hora o el ancla después del onboarding (Should #6).
- Un segundo aviso el mismo día, repeticiones o "posponer".
- Notificaciones remotas (*push*), widget y alarmas exactas de Android.
- La entrega real en Android: no está verificada (ver ADR-0002).

## 6. Preguntas abiertas
- **Supuestos del ADR-0002 pendientes del spike:** límite de 64 avisos de iOS (E), cancelación por identificador (F), versiones de iOS y de Expo Go, y todo en Android.
- **Manejador de avisos con la app abierta:** se propone mostrarlos igualmente como banner; se confirma al probar en un dispositivo.
- **Compilación propia:** comprobar que los avisos locales se comportan igual fuera de Expo Go antes de la beta.
