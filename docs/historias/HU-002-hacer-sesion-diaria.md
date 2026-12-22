# HU-002 · Hacer mi sesión del día en el nivel que pueda

**Como** profesional con una agenda caótica **quiero** elegir cada día entre 15 segundos, 1 minuto o 5 minutos **para** cumplir mi hábito incluso en un día pesado.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001 |

## Notas
- Tres niveles por disciplina: 15 s, 1 min y 5 min. Solo texto, sin audio.
- La disciplina de la sesión es la **habitual**, salvo que la persona elija hacer la otra ese día (HU-007). El día cumplido guarda la disciplina con la que se hizo, para releer el mismo texto en "Ya cumpliste hoy".
- Cualquiera de los 3 niveles cuenta como día cumplido, incluido el de 15 segundos.
- El nivel se elige cada día. Un día solo cuenta una vez, aunque se abra la sesión más de una vez. Si el día ya está cumplido, **se conserva el nivel del primer registro** y los siguientes no cambian nada.
- El día del ciclo que lee el contenido es **días cumplidos + 1**, no el calendario: quien falta una semana retoma donde se quedó, sin saltarse contenido.
- El contenido de muestra (14 días por disciplina) se sirve en **orden aleatorio**: cada persona tiene su propio orden, fijo y sin repeticiones dentro de una ronda de 14 textos, ni entre el último de una ronda y el primero de la siguiente. El contenido real de 66 días se servirá en orden secuencial; cambiar de modo no afecta a la pantalla. Quien vuelve a entrar el mismo día ve siempre el mismo texto.
- Un doble toque en "Terminé" no duplica el día. Si el almacenamiento falla al guardar, el día no cuenta y se muestra un error.
- Si el día ya está cumplido, la sesión muestra "Ya cumpliste hoy" con el texto del nivel que hizo, sin botón "Terminé" y con "Volver al inicio". Antes de tocar "Terminé" se puede cambiar de nivel sin que quede nada registrado.
- Textos de la interfaz: "¿Cómo está tu día?", "Hacer mi sesión de hoy", "Terminé", "Día cumplido", "Llevas N de 66 días", "Ya cumpliste hoy" y "Volver al inicio".
- La historia se construye en dos partes: **(a)** dominio y persistencia de días cumplidos y **(b)** pantalla de sesión con los 3 niveles y el contenido.
- Hay contenido distinto para cada día del ciclo de 66 días. Es una dependencia previa a la construcción (ver PRD, sección 5).
- El "día" cambia a las 00:00 hora local. Un día cumplido pertenece a la fecha en que se toca "Terminé".
- La sesión se completa al tocar el botón "Terminé" al final del texto. No hay tiempo mínimo.

## Criterios de aceptación

```gherkin
Escenario: Daniela hace la sesión corta en un día pesado
  Dado que es el miércoles 2027-01-06, día 3 de 66, y Daniela configuró "Oración guiada"
  Cuando abre la sesión y elige el nivel de 15 segundos
  Y toca "Terminé"
  Entonces Candil registra el día 2027-01-06 como cumplido en el nivel de 15 segundos
  Y muestra el mensaje "Día cumplido" con "Llevas 3 de 66 días"

Escenario: Daniela hace la sesión larga un día tranquilo
  Dado que es el sábado 2027-01-09, día 6 de 66, y Daniela configuró "Lectura de un Salmo"
  Cuando elige el nivel de 5 minutos y toca "Terminé"
  Entonces Candil registra el día 2027-01-09 como cumplido en el nivel de 5 minutos

Escenario: Un día no se cuenta dos veces
  Dado que Daniela ya cumplió el día 2027-01-06 con el nivel de 15 segundos
  Cuando abre la sesión de nuevo el mismo día, elige el nivel de 5 minutos y toca "Terminé"
  Entonces Candil sigue mostrando 1 día cumplido para el 2027-01-06
  Y no suma un día extra al ciclo
  Y el nivel registrado del día sigue siendo el de 15 segundos

Escenario: Salir antes de terminar no cuenta el día
  Dado que Daniela inició la sesión de 1 minuto el 2027-01-07
  Cuando cierra la app sin tocar "Terminé"
  Entonces el día 2027-01-07 no queda como cumplido
  Y no se muestra ningún mensaje de culpa ni de fallo

Escenario: La sesión que cruza la medianoche cuenta en la fecha de "Terminé"
  Dado que Daniela inició la sesión de 5 minutos a las 23:58 del 2027-01-10
  Cuando toca "Terminé" a las 00:03 del 2027-01-11
  Entonces Candil registra el día 2027-01-11 como cumplido
  Y el día 2027-01-10 no queda como cumplido

Escenario: Tocar "Terminé" dos veces seguidas no duplica el día
  Dado que Daniela eligió el nivel de 1 minuto el 2027-01-08
  Cuando toca "Terminé" dos veces seguidas en menos de un segundo
  Entonces Candil registra un solo día cumplido para el 2027-01-08
  Y el nivel registrado es el de 1 minuto

Escenario: El dispositivo no puede guardar el día
  Dado que Daniela eligió el nivel de 15 segundos el 2027-01-08
  Y el almacenamiento del dispositivo falla al guardar
  Cuando toca "Terminé"
  Entonces el día 2027-01-08 no queda como cumplido
  Y Candil muestra el mensaje "No pudimos guardar tu día. Inténtalo de nuevo"

Escenario: Volver a la sesión cuando el día ya está cumplido
  Dado que Daniela ya cumplió el día 2027-01-06 con el nivel de 1 minuto
  Cuando abre la sesión de nuevo ese mismo día
  Entonces ve el mensaje "Ya cumpliste hoy" con "Llevas 1 de 66 días"
  Y ve el texto del nivel de 1 minuto para releerlo
  Y no ve el botón "Terminé"
  Y ve el botón "Volver al inicio"

Escenario: El contenido sigue los días cumplidos, no el calendario
  Dado que Daniela configuró "Oración guiada" y cumplió solo 2 días, el 2027-01-04 y el 2027-01-05
  Cuando abre la sesión el 2027-01-12 y elige el nivel de 1 minuto
  Entonces ve el texto del día 3 de la oración guiada para ese nivel
  Y no ve el texto del día 9

Escenario: Cambiar de nivel antes de terminar
  Dado que Daniela eligió el nivel de 5 minutos el 2027-01-06 y está leyendo el texto
  Cuando toca "Cambiar nivel" y elige el nivel de 15 segundos
  Entonces ve el texto del nivel de 15 segundos
  Y el día 2027-01-06 todavía no queda como cumplido

Escenario: El texto de hoy no repite el de ayer
  Dado que Daniela cumplió ayer, el 2027-01-06, y vio un texto de su banco de contenido
  Cuando abre la sesión hoy, el 2027-01-07, y elige el mismo nivel
  Entonces ve un texto distinto del que vio ayer
  Y si vuelve a entrar hoy después de cumplir, ve el mismo texto que hizo
```

## Revisión INVEST
- [x] Independiente (solo necesita la configuración de HU-001) · [x] Negociable · [x] Valiosa · [ ] Estimable · [ ] Pequeña · [x] Verificable

**Observaciones:**
- **Estimable: no.** El esfuerzo depende del contenido de los 66 días, cuyo volumen y autor siguen sin definir.
- **Pequeña: no.** Incluye 3 niveles y 2 disciplinas. Se puede partir por disciplina (oración guiada / Salmo) o por nivel.
