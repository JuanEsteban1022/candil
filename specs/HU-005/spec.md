# Spec · HU-005 Ver mi constancia sin culpa

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-005/spec.md`.

## 1. Contexto
El inicio muestra el avance como un anillo de constancia sobre 66 días cumplidos y, cuando la persona retoma tras días sin sesión, un mensaje de gracia. No hay rachas, ni contador de días atrasados, ni castigos: el anillo solo acumula. Historia: `docs/historias/HU-005-ver-constancia-sin-culpa.md`.

## 2. Criterios de aceptación

```gherkin
Escenario: El anillo refleja los días cumplidos
  Dado que Daniela inició su ciclo el 2027-01-04 y ha cumplido 33 días de los 66
  Cuando abre la pantalla de progreso
  Entonces ve el anillo al 50 %
  Y ve el texto "33 / 66 días"

Escenario: Tras fallar tres días, el mensaje es de gracia
  Dado que Daniela cumplió los días 2027-01-04 y 2027-01-05
  Y no cumplió el 2027-01-06, 2027-01-07 ni 2027-01-08
  Cuando abre Candil el 2027-01-09
  Entonces ve el mensaje "Cada día cuenta. Empieza hoy con 15 segundos."
  Y el anillo muestra 2 de 66 días cumplidos (3 %)
  Y no ve ningún contador de días atrasados ni racha en cero

Escenario: Cumplir de nuevo suma sin recuperar días perdidos
  Dado que Daniela tiene 2 de 66 días cumplidos tras fallar tres días
  Cuando cumple el día 2027-01-09 con el nivel de 15 segundos
  Entonces el anillo pasa a 3 de 66 días cumplidos (5 %)
  Y no se le pide "ponerse al día" con los días fallados

Escenario: El anillo no se cierra incompleto aunque pasen más de 66 días calendario
  Dado que Daniela inició su ciclo el 2027-01-04 y el 2027-03-11 (día calendario 67) tiene 50 días cumplidos
  Cuando abre la pantalla de progreso
  Entonces ve el anillo al 76 % y el texto "50 / 66 días"
  Y no ve ningún mensaje de ciclo vencido ni de fracaso

Escenario: El día 66 cumplido completa el anillo
  Dado que Daniela tiene 65 de 66 días cumplidos
  Cuando cumple un día más
  Entonces el anillo muestra 100 % y el texto "66 / 66 días"

Escenario: Un día sin cumplir no reduce el progreso
  Dado que Daniela tiene 10 de 66 días cumplidos el 2027-01-20
  Cuando pasa el 2027-01-21 sin que cumpla el día
  Entonces el anillo sigue mostrando 10 de 66 días cumplidos

Escenario: Cumplió ayer y hoy aún no: no hay mensaje de gracia
  Dado que Daniela cumplió el día 2027-01-08
  Cuando abre Candil el 2027-01-09 sin haber hecho la sesión de hoy
  Entonces no ve ningún mensaje de gracia
  Y ve el botón "Hacer mi sesión de hoy"

Escenario: Si ya cumplió hoy no hay mensaje, aunque antes faltaran días
  Dado que Daniela cumplió el 2027-01-04 y no cumplió el 2027-01-05, el 2027-01-06 ni el 2027-01-07
  Y cumplió hoy, el 2027-01-08
  Cuando abre Candil ese día
  Entonces no ve ningún mensaje de gracia
  Y el anillo muestra 2 de 66 días cumplidos (3 %)

Escenario: Quien nunca hizo una sesión también recibe el mensaje de gracia
  Dado que Daniela configuró su hábito el 2027-01-04 y no ha cumplido ningún día
  Cuando abre Candil el 2027-01-09
  Entonces ve el mensaje "Cada día cuenta. Empieza hoy con 15 segundos."
  Y ve "0 / 66 días" con el anillo al 0 %

Escenario: La pantalla nunca muestra cuántos días faltaron
  Dado que Daniela cumplió los días 2027-01-04 y 2027-01-05 y abre Candil el 2027-01-20
  Cuando ve el mensaje de gracia
  Entonces no ve ningún número de días sin cumplir
  Y no ve las palabras "atrasado", "racha", "perdiste" ni "fallaste"
```

## 3. Reglas de negocio
- **R1.** El anillo es el porcentaje de constancia: días cumplidos sobre 66, redondeado al entero más cercano y con tope de 100 %.
- **R2.** El ciclo se completa al sumar 66 días cumplidos, no al pasar 66 días calendario. El anillo nunca "vence": un día sin cumplir solo deja de sumar y el progreso nunca baja.
- **R3.** **Retomando:** hoy **no** está cumplido y pasó al menos **un día completo** sin sesión desde la referencia. La referencia es el último día cumplido o, si no hay ninguno, el día anterior al onboarding.
  - Cumplió ayer y hoy aún no: no está retomando.
  - Ya cumplió hoy: no está retomando, aunque antes faltaran días.
  - Nunca cumplió y pasó al menos un día completo desde el onboarding: está retomando.
  - El mismo día del onboarding, sin sesiones: no está retomando.
- **R4.** Hay **un solo mensaje de gracia**, "Cada día cuenta. Empieza hoy con 15 segundos.", para todos los casos de retorno. No varía con los días de ausencia.
- **R5.** **Sin culpa por construcción:** el número de días que faltaron no sale del dominio hacia la interfaz. La pantalla recibe el texto del mensaje o nada. Nunca se muestran rachas, contadores de pausa ni palabras como "atrasado", "racha", "perdiste" o "fallaste".
- **R6.** Una fecha cumplida posterior a hoy (por ejemplo, el reloj del teléfono cambiado) cuenta como 0 días de pausa, no como un número negativo.
- **R7.** El anillo es un **arco continuo** (sin huecos que parezcan una racha rota). Es accesible: rol de barra de progreso con valores de 0 a 66 y la etiqueta "N / 66 días". El centro muestra "N %".
- **R8.** El inicio dice "0 / 66 días" con 0 días cumplidos y "N / 66 días" con N ≥ 1 (HU-002, R17). El texto va dentro del anillo, en tipografía monoespaciada; el lector de pantalla sigue anunciando "N de 66 días cumplidos" (R7).
- **R9.** Con 66 días cumplidos solo se muestra el anillo al 100 %. Qué ocurre después es el Should #9.
- **R10.** La situación se calcula con la fecha de hoy **al enfocar el inicio**, para no quedarse vieja si la app se mantiene abierta pasada la medianoche.

## 4. Contrato

| Función | Entrada | Salida |
|---|---|---|
| `diasEntre(desde, hasta)` | dos fechas AAAA-MM-DD | número de días entre ellas, sin depender de la zona horaria (negativo si `hasta` es anterior) |
| `situacionDelCiclo({ hoy, fechaOnboarding, fechasCumplidas })` | fechas AAAA-MM-DD | `{ cumplidoHoy, retomando }` (R3 y R6) |
| `resumenDelInicio({ hoy, fechaOnboarding, dias })` | los días cumplidos del repositorio | `{ diasCumplidos, mensajeDeGracia }`, donde `mensajeDeGracia` es el texto de R4 o `null` |
| `AnilloConstancia({ diasCumplidos })` | número de 0 a 66 | arco continuo, texto central "N %" y etiqueta de accesibilidad "N / 66 días" |

`PantallaInicio` recibe `diasCumplidos` y `mensajeDeGracia` (texto o `null`); no recibe ningún dato de cuántos días faltaron.

## 5. Fuera de alcance
- Qué ocurre al completar el ciclo de 66 días (Should #9).
- El recordatorio y su texto (HU-004).
- Animaciones del anillo, historial o calendario, y mostrar las emociones guardadas.
- Cualquier mensaje distinto según la cantidad de días de ausencia.

## 6. Preguntas abiertas
- **Cambio de zona horaria o de reloj:** las fechas se calculan con la fecha local; un cambio fuerte del reloj puede mostrar o esconder el mensaje de gracia por un día. Se acepta en el MVP.
- **Texto del anillo cuando hay 0 días:** el inicio dice "0 / 66 días"; el anillo muestra "0 %".
