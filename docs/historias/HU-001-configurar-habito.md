# HU-001 · Configurar mi hábito al empezar

**Como** profesional con un horario exigente y cambiante **quiero** elegir mi disciplina y anclarla a una rutina que ya tengo **para** empezar en menos de un minuto, sin crear una cuenta.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | ninguna |

## Notas
- Disciplinas disponibles: Oración guiada o Lectura de un Salmo. Se elige una como **habitual** (el onboarding dice "Esta será tu habitual"); se puede cambiar en Ajustes y cada día se puede hacer la otra (HU-007).
- El ancla se elige de una lista cerrada de sugerencias, más la opción "Otro..." con texto libre. Lista: "Después de preparar el café", "Después de lavarme los dientes", "Antes de salir de casa" y "Antes de dormir". Cada ancla es una frase completa, porque la preposición cambia ("después de" / "antes de").
- El ancla tiene una hora asociada.
- No hay cuenta ni login: la configuración se guarda solo en el dispositivo.
- Completar este flujo cuenta como "onboarding completado": es la base de las métricas del PRD.

## Criterios de aceptación

```gherkin
Escenario: Daniela configura su hábito con el café de la mañana
  Dado que Daniela abre Candil por primera vez el lunes 2027-01-04
  Cuando elige la disciplina "Oración guiada"
  Y elige de la lista el ancla "Después de preparar el café"
  Y fija la hora 06:50
  Y confirma
  Entonces Candil guarda la configuración en el dispositivo
  Y marca su onboarding como completado
  Y muestra el día 1 de 66 con el anillo de constancia en 0 %

Escenario: No se puede continuar sin elegir disciplina
  Dado que Daniela está en el paso de la disciplina y no ha elegido ninguna
  Cuando toca "Continuar"
  Entonces Candil no avanza
  Y muestra el mensaje "Elige una disciplina para empezar"

Escenario: Daniela escribe su propia ancla con "Otro..."
  Dado que Daniela eligió "Lectura de un Salmo" y toca "Otro..."
  Cuando escribe "Al llegar a la oficina" y fija la hora 08:15
  Y confirma
  Entonces Candil guarda el ancla "Al llegar a la oficina" a las 08:15
  Y marca su onboarding como completado

Escenario: No se puede continuar sin ancla
  Dado que Daniela eligió "Lectura de un Salmo" y no ha elegido ninguna ancla de la lista
  Cuando toca "Continuar"
  Entonces Candil no avanza
  Y muestra el mensaje "Elige después de qué rutina vas a abrir Candil"

Escenario: "Otro..." con el texto vacío
  Dado que Daniela tocó "Otro..." y dejó el texto en blanco
  Cuando toca "Continuar"
  Entonces Candil no avanza
  Y muestra el mensaje "Escribe tu rutina o elige una de la lista"

Escenario: Una hora inválida no se guarda
  Dado que la configuración llega con la disciplina "Oración guiada", el ancla "Antes de dormir" y la hora "25:99"
  Cuando Candil intenta confirmar
  Entonces Candil no guarda nada
  Y muestra el mensaje "Elige una hora válida"

Escenario: El dispositivo no puede guardar la configuración
  Dado que Daniela completó la disciplina "Oración guiada", el ancla "Después de preparar el café" y la hora 06:50
  Y el almacenamiento del dispositivo falla al guardar
  Cuando confirma
  Entonces Candil no marca el onboarding como completado
  Y muestra el mensaje "No pudimos guardar tu configuración. Inténtalo de nuevo"
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [ ] Pequeña · [x] Verificable

**Observación:** reúne tres decisiones (disciplina, ancla, hora) en un solo flujo. Es manejable, pero si crece (por ejemplo, con un tutorial) conviene partirla.
