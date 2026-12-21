# HU-002 · Hacer mi sesión del día en el nivel que pueda

**Como** profesional con una agenda caótica **quiero** elegir cada día entre 15 segundos, 1 minuto o 5 minutos **para** cumplir mi hábito incluso en un día pesado.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001 |

## Notas
- Tres niveles por disciplina: 15 s, 1 min y 5 min. Solo texto, sin audio.
- Cualquiera de los 3 niveles cuenta como día cumplido, incluido el de 15 segundos.
- El nivel se elige cada día. Un día solo cuenta una vez, aunque se abra la sesión más de una vez.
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

Escenario: Daniela hace la sesión larga un día tranquilo
  Dado que es el sábado 2027-01-09, día 6 de 66, y Daniela configuró "Lectura de un Salmo"
  Cuando elige el nivel de 5 minutos y toca "Terminé"
  Entonces Candil registra el día 2027-01-09 como cumplido en el nivel de 5 minutos

Escenario: Un día no se cuenta dos veces
  Dado que Daniela ya cumplió el día 2027-01-06 con el nivel de 15 segundos
  Cuando abre la sesión de nuevo el mismo día, elige el nivel de 5 minutos y toca "Terminé"
  Entonces Candil sigue mostrando 1 día cumplido para el 2027-01-06
  Y no suma un día extra al ciclo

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
```

## Revisión INVEST
- [x] Independiente (solo necesita la configuración de HU-001) · [x] Negociable · [x] Valiosa · [ ] Estimable · [ ] Pequeña · [x] Verificable

**Observaciones:**
- **Estimable: no.** El esfuerzo depende del contenido de los 66 días, cuyo volumen y autor siguen sin definir.
- **Pequeña: no.** Incluye 3 niveles y 2 disciplinas. Se puede partir por disciplina (oración guiada / Salmo) o por nivel.
