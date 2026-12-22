# Spec · HU-003 Cerrar la sesión con una emoción

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-003/spec.md`.

## 1. Contexto
Al terminar la sesión (HU-002), un toque opcional deja marcar cómo se siente la persona: "En paz", "Agradecido" o "Fortalecido". Cierra el momento con una recompensa inmediata y se guarda solo en el dispositivo, dentro del día cumplido. Historia: `docs/historias/HU-003-cerrar-con-emocion.md`.

## 2. Criterios de aceptación

```gherkin
Escenario: Daniela cierra con "Agradecido"
  Dado que Daniela terminó la sesión de 1 minuto el jueves 2027-01-07
  Y ve la pregunta "¿Cómo te sientes?" con "En paz", "Agradecido" y "Fortalecido"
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

Escenario: No se pudo guardar la emoción
  Dado que Daniela terminó la sesión de 15 segundos el viernes 2027-01-08
  Y el almacenamiento del dispositivo falla al guardar la emoción
  Cuando toca "Fortalecido"
  Entonces el día 2027-01-08 sigue cumplido
  Y no se guarda ninguna emoción para ese día
  Y Candil muestra el mensaje "No pudimos guardar cómo te sientes. Inténtalo de nuevo"

Escenario: La emoción se guarda en el día que se cumplió
  Dado que Daniela tocó "Terminé" a las 23:59 del 2027-01-10
  Cuando toca "Agradecido" a las 00:01 del 2027-01-11
  Entonces Candil guarda la emoción "Agradecido" para el 2027-01-10
  Y el día 2027-01-11 no tiene ninguna emoción

Escenario: Los días anteriores sin emoción siguen siendo válidos
  Dado que Daniela tiene guardados los días 2027-01-06 y 2027-01-07 sin ninguna emoción
  Cuando abre Candil
  Entonces ambos días siguen contando como cumplidos
  Y ninguno tiene emoción
```

## 3. Reglas de negocio
- **R1.** Hay tres emociones: "En paz", "Agradecido" y "Fortalecido". Se elige una con un solo toque.
- **R2.** El micro-cierre es opcional. El día ya quedó cumplido al tocar "Terminé"; omitirlo o cerrar la app no lo quita.
- **R3.** Una vez guardada, la emoción no se cambia: un segundo toque no tiene efecto y se conserva la primera (misma regla que el nivel en HU-002).
- **R4.** La emoción se guarda en la **fecha del día que se cumplió**, no en la fecha del momento del toque.
- **R5.** Si falla el guardado de la emoción, el día sigue cumplido y se puede reintentar. Un error aquí nunca deshace el día.
- **R6.** La emoción vive solo en el dispositivo y **nunca** se incluye en el registro anónimo de uso (RT-01).
- **R7.** Compatibilidad: el campo `emocion` es opcional en el almacenamiento. Los días guardados antes de esta historia no necesitan migración. Si el valor guardado no es una de las tres emociones, se ignora ese campo y **el día se conserva**.
- **R8.** El guardado de la emoción es atómico y comparte la cola de guardado de los días cumplidos, para que dos toques seguidos no se pisen ni pierdan otros días.
- **R9.** Pantalla: tras terminar la sesión se ve "¿Cómo te sientes?" con las tres opciones. Al elegir una aparece "Gracias por este momento." y las opciones desaparecen. "Volver al inicio" está siempre disponible.
- **R10.** El micro-cierre no se ofrece de nuevo en "Ya cumpliste hoy" ni se muestra allí la emoción elegida.

## 4. Contrato

**`registrarEmocion`** (dominio)

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| fecha | texto AAAA-MM-DD | Sí | Fecha del día que se cumplió (la que devolvió el registro del día), no la de ahora |
| emocion | "En paz" \| "Agradecido" \| "Fortalecido" | Sí | Una de las tres (lo garantizan los tipos y la interfaz) |

| Salida | Tipo | Descripción |
|---|---|---|
| día | fecha, nivel y emoción | El día tal como quedó (con la emoción del primer registro) |
| aplicada | booleano | Verdadero si este toque guardó la emoción; falso si el día ya tenía una |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| DIA_NO_CUMPLIDO | No existe un día cumplido para esa fecha | "No pudimos guardar cómo te sientes. Inténtalo de nuevo" |
| NO_SE_PUDO_GUARDAR_EMOCION | El almacenamiento del dispositivo falla | "No pudimos guardar cómo te sientes. Inténtalo de nuevo" |

**`RepositorioDiasCumplidos`** gana una operación:
- `guardarEmocionSiNoHay(fecha, emocion)`: guarda la emoción solo si ese día existe y todavía no tiene una. Devuelve el día y si la aplicó, o `null` si el día no existe. Es atómico y comparte la cola de `guardarSiNoExiste`.

## 5. Fuera de alcance
- Mostrar la emoción elegida en "Ya cumpliste hoy", en el inicio o en un historial.
- Cambiar una emoción ya guardada y ofrecer el micro-cierre más tarde.
- Cualquier envío de la emoción fuera del dispositivo (RT-01 no la incluye).
- Estadísticas o resúmenes de emociones.

## 6. Preguntas abiertas
- **Historial de emociones:** cuándo y cómo se muestran (con el historial o HU-005).
- **Dato corrupto:** un valor inválido de `emocion` se ignora pero el día se conserva; el siguiente guardado reescribe la entrada sin ese campo.
