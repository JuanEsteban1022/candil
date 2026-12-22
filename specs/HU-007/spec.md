# Spec · HU-007 Elegir la disciplina de hoy y cambiar mi habitual

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-007/spec.md`. Historia: `docs/historias/HU-007-elegir-la-disciplina-de-hoy.md` (aprobada, con sus cuatro decisiones y los textos nuevos).

## 1. Contexto
Hay una disciplina **habitual** (la del onboarding) y cada día se puede hacer la **otra** con un toque en la sesión, sin cambiar la habitual. La habitual se cambia en Ajustes. Se construye en dos partes: **(a)** cambiar la habitual en Ajustes y **(b)** la disciplina de hoy en la sesión. El anillo, los días cumplidos y el día del ciclo no dependen de la disciplina, y la disciplina nunca se envía en RT-01.

## 2. Criterios de aceptación

```gherkin
Escenario: Se ofrece hacer hoy la otra disciplina
  Dado que la disciplina habitual de Daniela es "Oración guiada" y el 2027-01-05 aún no cumplió el día
  Cuando abre la sesión
  Entonces ve "¿Cómo está tu día?" con los tres niveles
  Y ve el enlace "Hoy prefiero leer un Salmo"
  Y no ve ninguna indicación "Hoy:" porque la de hoy es la habitual

Escenario: Quien tiene el Salmo como habitual ve el enlace de oración
  Dado que la disciplina habitual de Daniela es "Lectura de un Salmo" y el 2027-01-05 aún no cumplió el día
  Cuando abre la sesión
  Entonces ve el enlace "Hoy prefiero orar"

Escenario: Hacer hoy la otra disciplina
  Dado que la habitual de Daniela es "Oración guiada", tiene 2 días cumplidos y el 2027-01-05 aún no cumplió
  Cuando toca "Hoy prefiero leer un Salmo" y elige el nivel de 1 minuto
  Entonces ve "Hoy: Lectura de un Salmo"
  Y ve el texto de 1 minuto del Salmo del día 3 del ciclo
  Y el enlace ahora dice "Hoy prefiero orar"

Escenario: Volver a la habitual antes de empezar
  Dado que Daniela tocó "Hoy prefiero leer un Salmo" y aún no eligió nivel
  Cuando toca "Hoy prefiero orar"
  Entonces deja de ver "Hoy: Lectura de un Salmo"
  Y al elegir un nivel ve el texto de Oración guiada del día 3 del ciclo

Escenario: El día cumplido guarda la disciplina con la que se hizo
  Dado que la habitual de Daniela es "Oración guiada"
  Cuando el 2027-01-05 hace la sesión de 1 minuto en "Lectura de un Salmo" y toca "Terminé"
  Y vuelve a abrir la sesión el mismo día
  Entonces ve "Ya cumpliste hoy" con el texto de 1 minuto del Salmo que leyó
  Y no ve ningún enlace "Hoy prefiero..."

Escenario: Mañana vuelve la habitual
  Dado que Daniela hizo "Lectura de un Salmo" el 2027-01-05 y su habitual es "Oración guiada"
  Cuando abre la sesión el 2027-01-06
  Entonces la sesión empieza con "Oración guiada"
  Y no ve ninguna indicación "Hoy:"

Escenario: Hacer la otra disciplina no cambia la habitual
  Dado que Daniela hizo "Lectura de un Salmo" el 2027-01-05 y su habitual es "Oración guiada"
  Cuando mira el inicio y abre Ajustes
  Entonces el inicio sigue mostrando "Oración guiada"
  Y en Ajustes "Oración guiada" sigue marcada como su disciplina habitual

Escenario: El progreso no depende de la disciplina
  Dado que Daniela cumplió el 2027-01-05 con Oración guiada, el 2027-01-06 con Lectura de un Salmo y el 2027-01-07 con Oración guiada
  Cuando mira el inicio el 2027-01-08
  Entonces ve "3 / 66 días"
  Y hoy le toca el día 4 del ciclo

Escenario: Salir sin terminar no deja rastro
  Dado que Daniela tocó "Hoy prefiero leer un Salmo" y eligió un nivel
  Cuando sale de la sesión sin tocar "Terminé"
  Y vuelve a abrirla el mismo día
  Entonces la sesión empieza con su disciplina habitual
  Y no se registró ningún día cumplido

Escenario: Los días de antes de este cambio se leen como la habitual
  Dado que Daniela tiene un día cumplido el 2027-01-05 guardado sin disciplina, con "Oración guiada" como habitual
  Cuando abre la sesión ese mismo día
  Entonces ve "Ya cumpliste hoy" con el texto de Oración guiada de ese nivel

Escenario: Cambiar la disciplina habitual en Ajustes
  Dado que la habitual de Daniela es "Oración guiada"
  Cuando abre Ajustes y toca "Lectura de un Salmo" en "Disciplina habitual"
  Entonces "Lectura de un Salmo" queda marcada
  Y el inicio muestra "Lectura de un Salmo"
  Y la sesión de mañana empieza con "Lectura de un Salmo"

Escenario: Cambiar la habitual no toca nada más
  Dado que Daniela tiene 12 de 66 días cumplidos, la hora 06:50 y el ancla "Después de preparar el café"
  Cuando cambia su disciplina habitual a "Lectura de un Salmo"
  Entonces sigue viendo "12 / 66 días"
  Y su hora sigue siendo 06:50 y su ancla la misma
  Y sus avisos siguen programados a las 06:50

Escenario: Elegir la que ya es la habitual no hace nada
  Dado que la habitual de Daniela es "Oración guiada"
  Cuando toca "Oración guiada" en "Disciplina habitual"
  Entonces no ve ningún error y no cambia nada

Escenario: No se puede guardar el cambio de habitual
  Dado que el almacenamiento falla
  Cuando Daniela toca "Lectura de un Salmo" en "Disciplina habitual"
  Entonces ve el mensaje "No pudimos guardar tu configuración. Inténtalo de nuevo"
  Y su disciplina habitual sigue siendo "Oración guiada"

Escenario: La disciplina nunca se envía en el registro anónimo
  Dado que Daniela aceptó compartir su uso y su habitual es "Oración guiada"
  Cuando cumple el 2027-01-05 con "Lectura de un Salmo"
  Entonces la foto de uso solo contiene el ID, la fecha de onboarding, los días con su nivel y la versión
  Y no aparece "Oración guiada" ni "Lectura de un Salmo"

Escenario: El onboarding dice que la disciplina es la habitual
  Dado que Daniela está en el primer paso del onboarding
  Cuando ve las dos disciplinas
  Entonces lee "Esta será tu habitual"
  Y no lee "Solo una a la vez"
```

## 3. Reglas de negocio

### Parte (a) · La habitual
- **R1.** `habito.disciplina` es la disciplina **habitual**. El onboarding lo dice con el texto "Esta será tu habitual" (antes, "Solo una a la vez").
- **R2.** Ajustes tiene la sección "Disciplina habitual" con las dos opciones ("Oración guiada" y "Lectura de un Salmo") y la actual marcada. Tocar una opción distinta de la actual **la guarda al instante**, sin botón. Tocar la que ya es la habitual no hace nada ni muestra ningún error.
- **R3.** Cambiar la habitual solo cambia la disciplina del hábito: no toca el ancla, la hora, la fecha de onboarding, los días cumplidos ni los avisos (que no se reprograman, porque no dependen de la disciplina).
- **R4.** Si no se puede guardar, se muestra "No pudimos guardar tu configuración. Inténtalo de nuevo", la habitual sigue siendo la anterior y la opción marcada vuelve a ser la guardada.
- **R5.** Mientras se guarda un cambio de Ajustes (la hora o la disciplina), otro cambio de Ajustes se ignora, para que dos guardados seguidos no se pisen. Después de cambiar la disciplina, guardar la hora conserva la disciplina nueva, y al revés.

### Parte (b) · La disciplina de hoy
- **R6.** En el estado "¿Cómo está tu día?", y solo si el día de hoy no está cumplido, se ofrece un enlace para hacer hoy la **otra** disciplina de la que se está mostrando: "Hoy prefiero leer un Salmo" si la otra es "Lectura de un Salmo" y "Hoy prefiero orar" si la otra es "Oración guiada".
- **R7.** Al tocar el enlace, la disciplina de hoy pasa a ser la otra. Mientras la de hoy no sea la habitual se muestra "Hoy: <disciplina>" ("Hoy: Lectura de un Salmo" u "Hoy: Oración guiada"); si es la habitual, no se muestra. El enlace ofrece siempre la otra, así que permite volver a la habitual.
- **R8.** La disciplina de hoy decide el texto (`contenidoDelDia(disciplinaDeHoy, nivel, diaDelCiclo)`, HU-002 R15) y la cabecera de la lectura. "Cambiar nivel" conserva la elección de hoy. La elección **no se guarda**: salir de la sesión sin tocar "Terminé" no deja rastro (HU-002 R14) y la próxima vez la sesión empieza con la habitual.
- **R9.** Al tocar "Terminé" el día cumplido guarda la disciplina con la que se hizo. Como el nivel, **gana el primer registro**: si el día ya estaba cumplido, no cambia.
- **R10.** "Ya cumpliste hoy" muestra el texto de la disciplina guardada en ese día y no ofrece ningún enlace "Hoy prefiero…". Un día guardado sin disciplina (anterior a HU-007) se lee como la habitual.
- **R11.** La disciplina no influye en el anillo, los días cumplidos, el día del ciclo (cumplidos + 1), el mensaje de gracia, los recordatorios ni la hora.
- **R12.** La semilla del orden aleatorio del contenido de muestra sale **solo de la fecha de onboarding** (cambia HU-002 R16 y HU-006 R11): cambiar la habitual no reordena los textos ni repite uno ya leído.
- **R13.** La disciplina (la habitual y la de cada día) nunca se envía en el registro anónimo (RT-01): la foto de uso sigue teniendo solo ID, fecha de onboarding, días con fecha y nivel, y versión.
- **R14.** Al leer los días guardados, una disciplina que no sea una de las dos se ignora y el día se conserva (como una emoción inválida).

## 4. Contrato
| Función | Entrada | Salida |
|---|---|---|
| `cambiarDisciplinaHabitual({ habito, disciplina }, { repositorio })` | el hábito y la disciplina elegida | `{ ok: true, habito, cambio }` (`cambio` es false si ya era la habitual) o `{ ok: false, error, mensaje }` |
| `registrarDiaCumplido({ nivel, disciplina? }, { repositorio, hoy })` | nivel y, opcionalmente, la disciplina del día | el resultado de siempre; el día lleva `disciplina` si se dio |
| `otraDisciplina(disciplina)` | una disciplina | la otra |
| `disciplinaDelDia(dia, habito)` | un día cumplido y el hábito | `dia.disciplina` o, si no la tiene, la habitual |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| DISCIPLINA_NO_ELEGIDA | La disciplina no es una de las dos | "Elige una disciplina para empezar" |
| NO_SE_PUDO_GUARDAR | El repositorio lanza al guardar | "No pudimos guardar tu configuración. Inténtalo de nuevo" |

**Textos:** "Esta será tu habitual", "Disciplina habitual", "Hoy prefiero leer un Salmo", "Hoy prefiero orar", "Hoy: Lectura de un Salmo" y "Hoy: Oración guiada".

`DiaCumplido` gana el campo opcional `disciplina`. En el almacenamiento, cada día guarda `{ nivel, disciplina?, emocion? }` sin migración.

## 5. Fuera de alcance
- Recordar la elección de hoy entre aperturas de la sesión.
- Cambiar la disciplina de un día ya cumplido.
- Elegir la disciplina desde el inicio (solo en la sesión) o una tercera disciplina.
- Medir cuántas veces se elige la otra (RT-01 no envía la disciplina).

## 6. Preguntas abiertas
- Ninguna. El enfoque, los cuatro puntos de decisión y los textos nuevos quedaron aprobados con la historia.
