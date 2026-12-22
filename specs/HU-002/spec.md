# Spec · HU-002 Hacer mi sesión del día en el nivel que pueda

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-002/spec.md`.
> La historia se construye en dos partes. La **parte (a)** es el dominio y la persistencia de días cumplidos (ya construida). La **parte (b)** es la pantalla de sesión con los 3 niveles y el contenido de muestra (esta spec la incorpora en las reglas R10 a R17 y en los contratos de la sección 4).

## 1. Contexto
Cada día el usuario hace una sesión en el nivel que pueda (15 segundos, 1 minuto o 5 minutos) y toca "Terminé". Ese momento registra el día como cumplido, con su nivel, en el dispositivo.
La parte (a) define cómo se registra, cómo se evita contar un día dos veces y cómo se guarda. Todas las historias siguientes (HU-003, HU-004 y HU-005) leen los días cumplidos. Historia: `docs/historias/HU-002-hacer-sesion-diaria.md`.

## 2. Criterios de aceptación

**Parte (a), en el dominio:** escenarios 1, 2, 3, 5, 6 y 7. **Parte (b), en pantalla:** escenarios 1, 2, 4, 5, 6, 7, 8, 9 y 10 (el 4, "salir antes de terminar", es de interfaz porque el día solo se registra al tocar "Terminé"). El escenario 3 se cubre en pantalla con el 8: una sesión ya cumplida no permite volver a elegir nivel. **El escenario 11** ("el texto de hoy no repite el de ayer") se prueba con propiedades sobre el orden del contenido (dominio) y sobre el proveedor de contenido (infraestructura); la pantalla lo recibe ya resuelto.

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

## 3. Reglas de negocio
- **R1.** Hay tres niveles: "15 segundos", "1 minuto" y "5 minutos". Cualquiera cuenta como día cumplido, incluido el de 15 segundos.
- **R2.** El día se registra al tocar "Terminé", y solo entonces. Abrir o dejar a medias la sesión no registra nada.
- **R3.** El día pertenece a la fecha local del momento en que se toca "Terminé". El día cambia a las 00:00 hora local.
- **R4.** Un día solo cuenta una vez. Si ya está cumplido, **se conserva el nivel del primer registro** y los siguientes registros no cambian nada.
- **R5.** Dos registros del mismo día casi simultáneos (doble toque) dejan un solo día, con el nivel del primero.
- **R6.** Si el almacenamiento falla al guardar, el día no cuenta y se devuelve un error; la app no se cierra.
- **R7.** En la parte (a) no hay tope de días cumplidos. Qué ocurre al completar el ciclo de 66 días es el Should #9, fuera de esta spec.
- **R8.** Los datos solo se guardan en el dispositivo. Si los datos guardados están corruptos, se tratan como vacíos y las entradas inválidas se ignoran.
- **R9.** El día del ciclo que lee el contenido es **días cumplidos + 1**, no el calendario, con un máximo de 66 (pasado ese punto se repite el texto del día 66; qué ocurre al completar el ciclo es el Should #9). Ese número es una **posición**: qué texto le corresponde lo decide el modo del contenido (R16).

**Parte (b), pantalla de sesión**
- **R10.** La sesión tiene cuatro estados: elegir nivel ("¿Cómo está tu día?", con el enlace para hacer hoy la otra disciplina si el día no está cumplido, HU-007), leer el texto con el botón "Terminé", día completado ("Día cumplido" y "Llevas N de 66 días") y ya cumplido.
- **R11.** "Terminé" calcula la fecha **en el momento del toque**, no al abrir la sesión (R3). El botón queda desactivado mientras se guarda.
- **R12.** Si el día de hoy ya está cumplido, la sesión muestra "Ya cumpliste hoy" con "Llevas N de 66 días" y el texto del nivel registrado (el del primer registro) para releerlo. No hay botón "Terminé"; hay "Volver al inicio". No se pide marcar nada de nuevo.
- **R13.** Antes de tocar "Terminé" se puede tocar "Cambiar nivel" y elegir otro. Cambiar de nivel no registra nada.
- **R14.** Salir de la sesión sin tocar "Terminé" no registra nada y no muestra ningún mensaje de culpa ni de fallo.
- **R15.** El texto de cada sesión sale de `contenidoDelDia(disciplina, nivel, diaDelCiclo)`. La disciplina es la habitual del hábito (HU-001), o la otra si la persona la eligió para ese día (HU-007). El día cumplido guarda la disciplina con la que se hizo; los días guardados antes de HU-007 no la tienen y se leen como la habitual.
- **R16.** El contenido de esta parte es **de muestra**: 14 días × 3 niveles × 2 disciplinas, servido en **modo aleatorio**. El orden es una permutación por rondas de 14 textos con una semilla derivada del hábito (solo la fecha del onboarding: no cambia al editar la hora ni al cambiar la disciplina, HU-006 R11 y HU-007): dentro de una ronda no se repite ningún texto, y el último de una ronda tampoco coincide con el primero de la siguiente. El orden es fijo para cada persona, así que volver a entrar el mismo día da el mismo texto, pero no se puede adivinar el del día siguiente. El contenido real (66 días) se servirá en **modo secuencial** (la posición n es la pieza n). Cambiar de modo es un ajuste de configuración y no afecta a la pantalla ni a sus tests.
- **R16b.** Los tres niveles de un mismo día comparten tema: el nivel solo cambia la extensión, no el texto elegido.
- **R17.** El inicio ofrece "Hacer mi sesión de hoy". Con 0 días cumplidos muestra "0 / 66 días"; con N ≥ 1, "N / 66 días". El porcentaje del círculo es días cumplidos sobre 66, redondeado al entero más cercano (el anillo real es de HU-005).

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

**Funciones del ciclo y del contenido** (parte b, dominio)

| Función | Entrada | Salida |
|---|---|---|
| `diaDelCiclo(diasCumplidos)` | número ≥ 0 | `diasCumplidos + 1`, con máximo 66 |
| `porcentajeDelCiclo(diasCumplidos)` | número ≥ 0 | `diasCumplidos / 66` redondeado al entero más cercano, entre 0 y 100 |
| `contenidoDelDia(disciplina, nivel, diaDelCiclo)` | disciplina, nivel y día del ciclo (1 a 66) | `{ texto }` del nivel; siempre devuelve un texto (R16). En modo aleatorio la posición se traduce con `indiceDelTexto(posicion, total, semilla)`: permutación por rondas, sin repetir dentro de la ronda ni en el límite entre rondas (exige 3 o más textos por disciplina) |

**`RepositorioDiasCumplidos`** (interfaz del dominio)
- `obtenerTodos()`: devuelve todos los días cumplidos. También lo usa el planificador de recordatorios de HU-004.
- `guardarSiNoExiste(día)`: guarda el día solo si esa fecha no existe y devuelve el día que quedó (el existente o el nuevo) y si lo creó. Debe ser **atómico**: dos llamadas simultáneas para la misma fecha crean un solo día.

## 5. Fuera de alcance
- El contenido real de los 66 días (396 piezas): es una tarea aparte; la parte (b) usa contenido de muestra.
- El micro-cierre emocional (HU-003), el anillo de constancia y el mensaje de gracia (HU-005) y el recordatorio (HU-004).
- Qué ocurre al completar el ciclo de 66 días (Should #9).
- El anillo real y el mensaje de gracia (HU-005), el micro-cierre emocional (HU-003) y el recordatorio (HU-004).

## 6. Preguntas abiertas
- **Contenido real:** volumen, autor y versión bíblica definitiva de las 396 piezas. La muestra usa la Reina-Valera 1909 (dominio público) y oraciones guiadas originales.
- **Qué hace el inicio si el contenido de un día no existe** una vez llegue el contenido real: hoy la muestra siempre devuelve un texto.
- **Corrupción de datos:** la lectura tolerante evita fallar, pero un dato corrupto se pierde al siguiente guardado. Se acepta en el MVP.
