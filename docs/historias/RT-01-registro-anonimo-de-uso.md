# RT-01 · Registro anónimo de uso

**Como** equipo de producto **quiero** recibir, solo de quienes lo aceptan, un registro anónimo de cuántos días cumple cada persona **para** saber si Candil alcanza sus métricas (45 % de constancia y 70 % de recuperación) sin saber quién es nadie ni qué cree.

| Campo | Valor |
|---|---|
| Prioridad | Must (requisito transversal del PRD) |
| Depende de | HU-001, HU-002 |

> **Estado de las decisiones:** destino, foto de uso, opt-in, métricas y jurisdicción están **aprobados** (ADR-0003, aceptado el 2026-12-22). Los primeros usuarios estarán en **Colombia** (referencia: Ley 1581 de 2012). Quedan por cerrar con asesoría jurídica el responsable del tratamiento, la política de privacidad y la transferencia internacional.

## Notas
- **Qué se envía:** una "foto de uso" por ID anónimo: `id`, fecha de onboarding, la lista de días cumplidos (fecha y nivel) y la versión de la app. Nada más.
- **Qué NO se envía nunca:** la disciplina, el ancla, la hora del recordatorio, la emoción del micro-cierre, el nombre ni ningún dato del dispositivo que identifique a la persona.
- **ID anónimo:** se genera una sola vez en el dispositivo (un UUID aleatorio) y se guarda solo ahí. Si la persona reinstala la app, el ID cambia (riesgo aceptado en el PRD).
- **Consentimiento opt-in:** tras el onboarding se pregunta una vez, con "Sí, ayudar" y "No, gracias". Sin respuesta no se envía nada. La app funciona igual en los dos casos. Se puede cambiar de opinión en Ajustes.
- **Foto, no eventos:** la foto completa se reenvía al abrir la app y al cumplir un día; así un envío perdido se recupera en el siguiente y no hace falta una cola de eventos pendientes.
- **Sin ruido:** un fallo al enviar (sin conexión, servidor caído) no se muestra ni bloquea nada.
- **Métricas (definiciones aprobadas):**
  - *Constancia:* semana k (de 1 a 9) = los 7 días que empiezan el día siguiente al onboarding (semana 1: días 1 a 7 después del onboarding). El día del onboarding no cuenta en ninguna semana. Cumple quien tiene al menos 4 días cumplidos en cada una de las 9 semanas; solo se evalúa cuando las 9 semanas ya terminaron.
  - *Recuperación:* un **fallo** empieza en el primer día sin cumplir desde el día siguiente al onboarding, o el primero sin cumplir después de un día cumplido (una racha de días sin cumplir es un solo fallo). **Retoma** quien cumple un día en los 2 días siguientes al inicio del fallo. Solo se cuentan los fallos cuya ventana de 2 días ya cerró. No se puede saber si alguien abandona "por culpa": solo si vuelve.
- Sin cuenta, sin login y sin datos personales.

## Criterios de aceptación

```gherkin
Escenario: Se pregunta una sola vez tras el onboarding
  Dado que Daniela terminó su onboarding el 2027-01-04
  Cuando llega al inicio por primera vez
  Entonces ve la pregunta "Ayúdanos a mejorar Candil" con los botones "Sí, ayudar" y "No, gracias"
  Y no se ha enviado nada todavía

Escenario: El consentimiento explica qué se envía, para qué y cómo cambiarlo
  Dado que Daniela ve la pregunta "Ayúdanos a mejorar Candil"
  Entonces el texto dice que se envía de forma anónima cuántos días cumple y en qué nivel, para saber si la app ayuda a mantener el hábito
  Y dice que no se envía su nombre, lo que elige practicar, su rutina, su hora ni cómo se siente
  Y dice que puede cambiarlo cuando quiera en Ajustes

Escenario: Daniela acepta y se envía su foto de uso
  Dado que Daniela terminó su onboarding el 2027-01-04 y aún no cumple ningún día
  Cuando toca "Sí, ayudar"
  Entonces se envía una foto con su ID anónimo, la fecha de onboarding 2027-01-04 y ninguna fecha cumplida

Escenario: Daniela rechaza y no se envía nada nunca
  Dado que Daniela tocó "No, gracias"
  Cuando cumple los días 2027-01-05 y 2027-01-06
  Entonces no se envía ninguna foto
  Y no se le vuelve a preguntar
  Y la app funciona igual que para quien aceptó

Escenario: La foto no lleva nada sensible
  Dado que Daniela eligió "Lectura de un Salmo", el ancla "Antes de dormir" a las 22:30
  Y marcó la emoción "En paz" el 2027-01-05
  Cuando se envía su foto de uso
  Entonces la foto solo contiene el ID, la fecha de onboarding, los días cumplidos con su nivel y la versión de la app
  Y no aparece "Lectura de un Salmo", "Antes de dormir", "22:30" ni "En paz"

Escenario: Al cumplir un día se actualiza la foto
  Dado que Daniela aceptó compartir su uso
  Cuando termina su sesión de 1 minuto el 2027-01-05
  Entonces se envía una foto con el día 2027-01-05 en el nivel de 1 minuto

Escenario: Sin conexión no pasa nada y el siguiente envío lo recupera
  Dado que Daniela aceptó y no tiene conexión
  Cuando cumple el día 2027-01-05
  Entonces no ve ningún error
  Y cuando abre la app con conexión el 2027-01-06 se envía la foto con el día 2027-01-05

Escenario: Un fallo del servidor no se muestra
  Dado que Daniela aceptó y el servidor responde con un error
  Cuando se intenta enviar su foto
  Entonces no ve ningún error ni se bloquea nada

Escenario: El ID se genera una vez y es anónimo
  Dado que Daniela aceptó compartir su uso
  Cuando abre la app tres veces
  Entonces usa siempre el mismo ID
  Y el ID es un identificador aleatorio que no se deriva de su hábito ni de su dispositivo

Escenario: Daniela cambia de opinión en Ajustes
  Dado que Daniela aceptó compartir su uso
  Cuando apaga "Compartir uso anónimo" en Ajustes
  Entonces deja de enviarse su foto
  Y puede volver a activarlo cuando quiera

Escenario: Daniela puede ver y copiar su ID anónimo
  Dado que Daniela aceptó compartir su uso
  Cuando abre Ajustes
  Entonces ve "Tu ID anónimo" con su ID
  Y puede tocar "Copiar ID" para copiarlo y ve "ID copiado"

Escenario: Una persona cumple la constancia de las 9 semanas
  Dado que una persona hizo su onboarding el 2027-01-04
  Y cumplió al menos 4 días en cada una de las 9 semanas que van del 2027-01-05 al 2027-03-08
  Cuando se evalúa el 2027-03-09
  Entonces cumple la métrica de constancia

Escenario: Una semana floja deja fuera de la constancia
  Dado que una persona cumplió 4 días en 8 semanas y solo 3 en la semana 5
  Cuando se evalúa el 2027-03-09
  Entonces no cumple la métrica de constancia

Escenario: Aún no se puede evaluar la constancia
  Dado que una persona hizo su onboarding el 2027-01-04
  Cuando se evalúa el 2027-03-08, antes de que termine la semana 9
  Entonces su constancia aún no es evaluable

Escenario: Quien vuelve en los 2 días siguientes a un fallo se recupera
  Dado que una persona cumplió el 2027-01-05 y no cumplió el 2027-01-06
  Cuando cumple el 2027-01-08
  Entonces el fallo del 2027-01-06 cuenta como recuperado

Escenario: Quien tarda más de 2 días no se recupera
  Dado que una persona cumplió el 2027-01-05 y no cumplió desde el 2027-01-06
  Cuando vuelve a cumplir el 2027-01-09
  Entonces el fallo del 2027-01-06 no cuenta como recuperado

Escenario: Una racha de días sin cumplir es un solo fallo
  Dado que una persona cumplió el 2027-01-05 y no cumplió el 2027-01-06, el 2027-01-07 ni el 2027-01-08
  Cuando se cuentan sus fallos
  Entonces tiene un solo fallo, que empieza el 2027-01-06
```

## Revisión INVEST
- [x] Independiente (solo necesita HU-001 y HU-002) · [x] Negociable · [x] Valiosa (sin ella no se validan las dos métricas del PRD) · [x] Estimable · [ ] Pequeña (se construye en dos partes: fundamentos y métricas, luego consentimiento y envío) · [x] Verificable (datos concretos en cada escenario)
