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
- Qué ocurre al completar el día 66 (pantalla final, reiniciar o cambiar de disciplina) es un Should fuera del alcance de esta historia. Aquí solo se muestra el anillo al 100 %.

## Criterios de aceptación

```gherkin
Escenario: El anillo refleja los días cumplidos
  Dado que Daniela inició su ciclo el 2027-01-04 y ha cumplido 33 días de los 66
  Cuando abre la pantalla de progreso
  Entonces ve el anillo al 50 %
  Y ve el texto "33 de 66 días"

Escenario: Tras fallar tres días, el mensaje es de gracia
  Dado que Daniela cumplió los días 2027-01-04 y 2027-01-05
  Y no cumplió el 2027-01-06, 2027-01-07 ni 2027-01-08
  Cuando abre Candil el 2027-01-09
  Entonces ve el mensaje "Cada día cuenta. Empieza hoy con 15 segundos."
  Y el anillo muestra 2 de 66 días (3 %)
  Y no ve ningún contador de días atrasados ni racha en cero

Escenario: Cumplir de nuevo suma sin recuperar días perdidos
  Dado que Daniela tiene 2 de 66 días cumplidos tras fallar tres días
  Cuando cumple el día 2027-01-09 con el nivel de 15 segundos
  Entonces el anillo pasa a 3 de 66 días (5 %)
  Y no se le pide "ponerse al día" con los días fallados

Escenario: El anillo no se cierra incompleto aunque pasen más de 66 días calendario
  Dado que Daniela inició su ciclo el 2027-01-04 y el 2027-03-11 (día calendario 67) tiene 50 días cumplidos
  Cuando abre la pantalla de progreso
  Entonces ve el anillo al 76 % y el texto "50 de 66 días"
  Y no ve ningún mensaje de ciclo vencido ni de fracaso

Escenario: El día 66 cumplido completa el anillo
  Dado que Daniela tiene 65 de 66 días cumplidos
  Cuando cumple un día más
  Entonces el anillo muestra 100 % y el texto "66 de 66 días"

Escenario: Un día sin cumplir no reduce el progreso
  Dado que Daniela tiene 10 de 66 días cumplidos el 2027-01-20
  Cuando pasa el 2027-01-21 sin que cumpla el día
  Entonces el anillo sigue mostrando 10 de 66 días
```

## Revisión INVEST
- [ ] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable

**Observación:** depende de los días cumplidos que produce HU-002, así que no es independiente. Además, el criterio de fin de ciclo (calendario o 66 cumplidos) debe resolverse antes de estimarla con precisión.
