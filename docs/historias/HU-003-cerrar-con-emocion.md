# HU-003 · Cerrar la sesión con una emoción

**Como** usuaria que acaba de orar o leer **quiero** marcar con un toque cómo me siento **para** cerrar el momento con una recompensa inmediata y reconocer lo que viví.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-002 |

## Notas
- Tres opciones: En paz, Agradecido, Fortalecido. Se elige una con un solo toque.
- El micro-cierre es opcional y no condiciona el día cumplido: omitirlo, o cerrar la app después de terminar la sesión, no quita el día. El día se registra al tocar "Terminé" (HU-002), antes del micro-cierre.
- La emoción se guarda solo en el dispositivo. No se envía en el registro anónimo de uso (RT-01), porque revela información sensible.

## Criterios de aceptación

```gherkin
Escenario: Daniela cierra con "Agradecido"
  Dado que Daniela terminó la sesión de 1 minuto el jueves 2027-01-07
  Cuando toca "Agradecido"
  Entonces Candil guarda la emoción "Agradecido" para el 2027-01-07
  Y muestra el mensaje "Gracias por este momento."
  Y el día 2027-01-07 queda como cumplido

Escenario: Daniela omite el micro-cierre cerrando la app
  Dado que Daniela tocó "Terminé" en la sesión de 15 segundos el viernes 2027-01-08
  Cuando cierra la app sin tocar ninguna emoción
  Entonces el día 2027-01-08 queda como cumplido
  Y no se guarda ninguna emoción para ese día

Escenario: Solo se permite una emoción por sesión
  Dado que Daniela tocó "En paz" al terminar la sesión del 2027-01-08
  Cuando intenta tocar "Fortalecido" en la misma sesión
  Entonces Candil mantiene "En paz" como la emoción de ese día
```

## Revisión INVEST
- [ ] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable

**Observación:** no es independiente, porque aparece al final de la sesión de HU-002. Se implementa justo después de esa historia, pero se puede probar por separado.
