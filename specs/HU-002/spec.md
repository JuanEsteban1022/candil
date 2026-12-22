# Spec · HU-002 Hacer mi sesión del día en el nivel que pueda

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-002/spec.md`.
> La historia se construye en dos partes. Esta spec cubre hoy la **parte (a)**: dominio y persistencia de días cumplidos. La parte (b), pantalla de sesión y contenido, se añadirá aquí cuando se planifique.

## 1. Contexto
Cada día el usuario hace una sesión en el nivel que pueda (15 segundos, 1 minuto o 5 minutos) y toca "Terminé". Ese momento registra el día como cumplido, con su nivel, en el dispositivo.
La parte (a) define cómo se registra, cómo se evita contar un día dos veces y cómo se guarda. Todas las historias siguientes (HU-003, HU-004 y HU-005) leen los días cumplidos. Historia: `docs/historias/HU-002-hacer-sesion-diaria.md`.

## 2. Criterios de aceptación

Los escenarios 1, 2, 3, 5, 6 y 7 se prueban en la parte (a). El escenario 4 es de interfaz y se prueba en la parte (b), porque el día solo se registra al tocar "Terminé".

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
```

## 3. Reglas de negocio
- **R1.** Hay tres niveles: "15 segundos", "1 minuto" y "5 minutos". Cualquiera cuenta como día cumplido, incluido el de 15 segundos.
- **R2.** El día se registra al tocar "Terminé", y solo entonces. Abrir o dejar a medias la sesión no registra nada.
- **R3.** El día pertenece a la fecha local del momento en que se toca "Terminé". El día cambia a las 00:00 hora local.
- **R4.** Un día solo cuenta una vez. Si ya está cumplido, **se conserva el nivel del primer registro** y los siguientes registros no cambian nada.
- **R5.** Dos registros del mismo día casi simultáneos (doble toque) dejan un solo día, con el nivel del primero.
- **R6.** Si el almacenamiento falla al guardar, el día no cuenta y se devuelve un error; la app no se cierra.
- **R7.** En la parte (a) no hay tope de días cumplidos. Qué ocurre al completar el ciclo de 66 días es el Should #9, fuera de esta spec.
- **R8.** Los datos solo se guardan en el dispositivo. Si los datos guardados están corruptos, se tratan como vacíos y las entradas inválidas se ignoran.
- **R9 (para la parte b).** El día del ciclo que lee el contenido es **días cumplidos + 1**, no el calendario.

## 4. Contrato

**`registrarDiaCumplido`** (dominio; la fecha la calcula quien llama, al tocar "Terminé")

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| nivel | "15 segundos" \| "1 minuto" \| "5 minutos" | Sí | Uno de los tres (lo garantizan los tipos y la interfaz) |
| hoy | texto AAAA-MM-DD | Sí | Fecha local del momento de "Terminé" |

| Salida | Tipo | Descripción |
|---|---|---|
| día | fecha y nivel | El día que quedó registrado (el del primer registro si ya existía) |
| nuevo | booleano | Verdadero si este registro creó el día; falso si ya estaba cumplido |
| diasCumplidos | número | Total de días cumplidos tras el registro |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| NO_SE_PUDO_GUARDAR | El almacenamiento del dispositivo falla al guardar | "No pudimos guardar tu día. Inténtalo de nuevo" |

**`RepositorioDiasCumplidos`** (interfaz del dominio)
- `obtenerTodos()`: devuelve todos los días cumplidos. También lo usa el planificador de recordatorios de HU-004.
- `guardarSiNoExiste(día)`: guarda el día solo si esa fecha no existe y devuelve el día que quedó (el existente o el nuevo) y si lo creó. Debe ser **atómico**: dos llamadas simultáneas para la misma fecha crean un solo día.

## 5. Fuera de alcance
- La pantalla de sesión, el botón "Terminé" y el texto de cada nivel (parte b).
- El contenido de los 66 días y la interfaz `contenidoDelDia` (parte b y tarea aparte).
- El micro-cierre emocional (HU-003), el anillo de constancia y el mensaje de gracia (HU-005) y el recordatorio (HU-004).
- Qué ocurre al completar el ciclo de 66 días (Should #9).
- Escenario 4 ("salir antes de terminar"), que se prueba en la parte (b).

## 6. Preguntas abiertas
- **Contenido (parte b):** volumen y autor de las 396 piezas, y la firma de `contenidoDelDia(disciplina, nivel, diaDelCiclo)`.
- **Qué muestra la pantalla tras tocar "Terminé" cuando el día ya estaba cumplido** (parte b).
- **Corrupción de datos:** la lectura tolerante evita fallar, pero un dato corrupto se pierde al siguiente guardado. Se acepta en el MVP.
