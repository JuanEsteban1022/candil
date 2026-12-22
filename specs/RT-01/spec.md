# Spec · RT-01 Registro anónimo de uso

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/RT-01/spec.md`.
> Decisión de arquitectura: `docs/adr/0003-registro-anonimo-de-uso.md` (aceptada). Jurisdicción: Colombia (Ley 1581 de 2012). Historia: `docs/historias/RT-01-registro-anonimo-de-uso.md`.

## 1. Contexto
Candil envía, solo si la persona acepta, una **foto de uso** anónima (ID, fecha de onboarding y días cumplidos con su nivel) para calcular las métricas de constancia y recuperación del PRD. Se construye en dos partes: **(a) fundamentos** (esta parte: la foto, su privacidad y las definiciones de las métricas como código probado) y **(b) consentimiento y envío** (pantalla de consentimiento, ID, ajuste, cliente de envío y su configuración).

## 2. Criterios de aceptación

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

## 3. Reglas de negocio

### Parte (a) · Foto de uso y métricas
- **R1.** La foto de uso tiene exactamente estos campos: `id`, `onboarding` (AAAA-MM-DD), `dias` (lista de `{ fecha, nivel }`, ordenada por fecha) y `version`. Ningún otro.
- **R2.** La foto nunca incluye la disciplina, el ancla, la hora, la emoción ni ningún dato del dispositivo, aunque el hábito y los días cumplidos los tengan.
- **R3.** El ID anónimo es un UUID v4. Se genera una vez en el dispositivo y no se deriva de ningún dato de la persona.
- **R4. Constancia.** La semana k (de 1 a 9) son los 7 días que empiezan el día siguiente al del onboarding: la semana 1 va del día +1 al +7 y la semana 9 del +57 al +63. El día del onboarding no cuenta en ninguna semana. Cumple quien tiene al menos 4 días cumplidos en cada una de las 9 semanas.
- **R5.** La constancia solo es evaluable cuando la semana 9 ya terminó: la fecha de evaluación es posterior al día +63.
- **R6. Recuperación.** Un **fallo** empieza en un día D, desde el día siguiente al onboarding, sin día cumplido, cuando D es el primer día después del onboarding o el día anterior (D−1) sí estuvo cumplido. Una racha de días sin cumplir es un solo fallo.
- **R7.** El fallo en D se **recupera** si hay un día cumplido en D+1 o en D+2. Solo se cuentan los fallos cuya ventana ya cerró (D+2 es anterior a la fecha de evaluación). La métrica es los fallos recuperados sobre los contados; sin fallos contados, no está definida.

### Parte (b) · Consentimiento y envío
- **R8.** Tras el onboarding se pregunta una sola vez ("Ayúdanos a mejorar Candil", con "Sí, ayudar" y "No, gracias"). Sin respuesta o con rechazo no se envía nada y no se vuelve a preguntar.
- **R8b.** El texto del consentimiento dice, en lenguaje claro: qué se envía (de forma anónima, cuántos días cumple y en qué nivel), para qué (saber si la app ayuda a mantener el hábito), qué no se envía (su nombre, lo que elige practicar, su rutina, su hora ni cómo se siente) y que puede cambiarlo cuando quiera en Ajustes. **Texto propuesto** (a aprobar, y a completar con el responsable del tratamiento y el enlace a la política de privacidad al cerrar el punto jurídico): "Ayúdanos a mejorar Candil. Si aceptas, Candil enviará de forma anónima cuántos días cumples y en qué nivel, para saber si la app ayuda a mantener el hábito. No enviamos tu nombre, lo que eliges practicar, tu rutina, tu hora ni cómo te sientes. Puedes cambiarlo cuando quieras en Ajustes."
- **R8c.** Si no se puede guardar la respuesta, la app sigue al inicio sin mostrar ningún error y se vuelve a preguntar la próxima vez que se abre. Si no se puede leer el consentimiento guardado, no se pregunta ni se envía nada en esa apertura.
- **R9.** Con consentimiento, la foto se envía al abrir la app y al cumplir un día. Es idempotente: reenviarla no duplica nada.
- **R10.** Un fallo al enviar (sin conexión, error del servidor, tiempo agotado) no se muestra ni bloquea la app. El siguiente envío lleva la foto completa.
- **R11.** El consentimiento se puede cambiar en Ajustes con el interruptor "Compartir uso anónimo". Al apagarlo se deja de enviar (queda como rechazado y no se vuelve a preguntar); al encenderlo se guarda como aceptado y se envía la foto de inmediato.
- **R11b.** Cuando ya existe un ID, Ajustes muestra "Tu ID anónimo" con el ID y el botón "Copiar ID", que lo copia al portapapeles y muestra "ID copiado". Sirve para pedir que se borre lo enviado con ese ID.
- **R12.** Sin dirección del servicio configurada, no se envía nada aunque haya consentimiento. La dirección se configura con la variable `EXPO_PUBLIC_USO_ANONIMO_URL` y solo se acepta si empieza por `https://`.
- **R13.** El ID se crea la primera vez que hace falta (al aceptar) y se conserva aunque se apague y se vuelva a encender el consentimiento. Si el valor guardado no es un UUID v4 válido, se crea uno nuevo. Si no se puede guardar el ID, no se envía nada (un ID distinto en cada envío falsearía las métricas).
- **R14.** El envío es un `POST` con el cuerpo JSON de la foto y el encabezado `Content-Type: application/json`, con un límite de espera de 10 segundos. Cuenta como enviado solo con una respuesta 2xx.

## 4. Contrato (parte a)
| Entrada de `construirFotoDeUso` | Tipo | Descripción |
|---|---|---|
| id | string | UUID v4 anónimo |
| habito | Habito | solo se usa `fechaOnboarding` |
| dias | DiaCumplido[] | solo se usan `fecha` y `nivel` |
| version | string | versión de la app |

| Salida | Tipo | Descripción |
|---|---|---|
| FotoDeUso | { id, onboarding, dias, version } | R1 y R2 |

## 4b. Contrato del servicio (para quien lo monte)
`POST <dirección>` con el cuerpo JSON de la foto de uso (`{ id, onboarding, dias: [{ fecha, nivel }], version }`).
- Guarda o reemplaza la foto por `id` (idempotente) y responde **204**.
- Solo acepta el método `POST` (otro método: 405) y un cuerpo de hasta **32 KB** (más: 413). Un cuerpo que no es JSON se rechaza con 400.
- **Validación estricta** (cualquier incumplimiento: 400, con un código y sin repetir datos de la persona):
  - La foto es un objeto con **exactamente** `id`, `onboarding`, `dias` y `version`. Un campo de más (por ejemplo `disciplina`, `ancla`, `hora` o `emocion`) se rechaza, para que un error de la app nunca guarde algo sensible (`CAMPO_NO_PERMITIDO`).
  - `id`: UUID v4 en minúsculas (`ID_INVALIDO`).
  - `onboarding` y cada `fecha`: fechas reales AAAA-MM-DD (`FECHA_INVALIDA`), desde 2026-01-01 y hasta mañana en UTC (`FECHA_FUERA_DE_RANGO`); ningún día anterior al onboarding (`DIA_ANTERIOR_AL_ONBOARDING`).
  - `dias`: una lista de hasta 1000 elementos (`DIAS_INVALIDOS`), cada uno con exactamente `fecha` y `nivel`, sin fechas repetidas (`DIA_REPETIDO`).
  - `nivel`: "15 segundos", "1 minuto" o "5 minutos" (`NIVEL_INVALIDO`).
  - `version`: de 1 a 32 caracteres entre letras, números y `.+_-` (`VERSION_INVALIDA`).
  - Cualquier otra forma (no es un objeto, tipos equivocados): `FORMA_INVALIDA`.
- El acceso a la tabla es **solo del servicio**: las claves públicas no pueden leerla ni escribirla.
- **No guarda nada más** que la foto y las marcas de creación y actualización: ni IP, ni encabezados, ni el cuerpo en registros. No responde con datos de nadie.
- Las fechas futuras se rechazan, así que quien adelanta la fecha de su teléfono para probar no actualiza su foto (el rechazo no se muestra en la app).

| Función de métricas | Entrada | Salida |
|---|---|---|
| `evaluarConstancia(foto, hoy)` | foto y fecha de evaluación | `{ evaluable, cumple }` |
| `fallosDeLaFoto(foto, hoy)` | foto y fecha de evaluación | lista de `{ inicio, recuperado }` (solo ventanas cerradas) |
| `proporcionDeConstancia(fotos, hoy)` | lista de fotos | `{ evaluables, cumplen, proporcion }` |
| `proporcionDeRecuperacion(fotos, hoy)` | lista de fotos | `{ fallos, recuperados, proporcion }` |

`proporcion` es null si no hay evaluables o fallos. Las funciones de métricas las usa el análisis de la beta; no las importa la app.

## 5. Fuera de alcance
- Crear la cuenta del servicio y elegir su región (depende de la asesoría jurídica): el código y la guía de despliegue están en `supabase/` y `docs/servicio/uso-anonimo.md`.
- Borrar datos ya enviados (pendiente de la jurisdicción).
- Medir si alguien abandona "por culpa" (solo se mide si vuelve).
- Qué ocurre con los fallos después de completar el ciclo de 66 días cumplidos (Should #9 del PRD).

## 6. Preguntas abiertas
- Con asesoría jurídica (Ley 1581 de 2012): responsable del tratamiento y canal de contacto, política de tratamiento, registro de la base de datos y transferencia internacional si el servidor queda fuera de Colombia.
- Revocar y suprimir: propuesta de mostrar el ID anónimo en Ajustes (con botón para copiarlo) y ofrecer un canal para pedir su borrado. A decidir al construir la parte (b).
- Aprobar el texto "ID copiado" y las etiquetas "Compartir uso anónimo", "Tu ID anónimo" y "Copiar ID" (propuestas en R11 y R11b).
