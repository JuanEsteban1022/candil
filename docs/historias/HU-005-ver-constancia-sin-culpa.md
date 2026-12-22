# HU-005 · Ver mi constancia sin culpa

**Como** usuaria con semanas caóticas **quiero** ver mi avance como un anillo de constancia sobre 66 días, con un mensaje de gracia cuando fallo **para** retomar sin sentir que perdí todo.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-002 |

## Notas
- El progreso es un anillo con un porcentaje de constancia: días cumplidos sobre 66.
- El ciclo se completa al **sumar 66 días cumplidos**, no al pasar 66 días calendario. El anillo nunca "vence" incompleto: un fallo solo deja de sumar. (La métrica del PRD sí se mide sobre los primeros 66 días calendario desde el onboarding.)
- No hay racha que vuelva a cero, ni contador de días atrasados, ni castigos.
- Tras uno o más días sin cumplir, el mensaje de bienvenida es de gracia y anima a retomar con el nivel más corto: "Cada día cuenta. Empieza hoy con 15 segundos."
- El porcentaje se redondea al entero más cercano (supuesto).
- **Retomando:** hoy no está cumplido y pasó al menos un día completo sin sesión desde la referencia, que es el último día cumplido o, si no hay ninguno, el día del onboarding. Si cumplió ayer, o ya cumplió hoy, no hay mensaje.
- Hay **un solo mensaje de gracia** para todos los casos de retorno, sin escalar según los días de ausencia. Quien nunca hizo una sesión lo recibe tras uno o más días completos desde el onboarding.
- **Sin culpa por construcción:** la interfaz recibe el texto del mensaje o nada, nunca cuántos días faltaron, y el anillo depende solo del total de días cumplidos.
- El anillo es un arco continuo (sin huecos que parezcan una racha rota). Con 0 días cumplidos el inicio dice "Día 1 de 66"; con N ≥ 1, "N de 66 días cumplidos".
- Qué ocurre al completar el día 66 (pantalla final, reiniciar o cambiar de disciplina) es un Should fuera del alcance de esta historia. Aquí solo se muestra el anillo al 100 %.

## Criterios de aceptación

```gherkin
Escenario: El anillo refleja los días cumplidos
  Dado que Daniela inició su ciclo el 2027-01-04 y ha cumplido 33 días de los 66
  Cuando abre la pantalla de progreso
  Entonces ve el anillo al 50 %
  Y ve el texto "33 de 66 días cumplidos"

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
  Entonces ve el anillo al 76 % y el texto "50 de 66 días cumplidos"
  Y no ve ningún mensaje de ciclo vencido ni de fracaso

Escenario: El día 66 cumplido completa el anillo
  Dado que Daniela tiene 65 de 66 días cumplidos
  Cuando cumple un día más
  Entonces el anillo muestra 100 % y el texto "66 de 66 días cumplidos"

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
  Y ve "Día 1 de 66" con el anillo al 0 %

Escenario: La pantalla nunca muestra cuántos días faltaron
  Dado que Daniela cumplió los días 2027-01-04 y 2027-01-05 y abre Candil el 2027-01-20
  Cuando ve el mensaje de gracia
  Entonces no ve ningún número de días sin cumplir
  Y no ve las palabras "atrasado", "racha", "perdiste" ni "fallaste"
```

## Revisión INVEST
- [ ] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable

**Observación:** depende de los días cumplidos que produce HU-002, así que no es independiente. Además, el criterio de fin de ciclo (calendario o 66 cumplidos) debe resolverse antes de estimarla con precisión.
