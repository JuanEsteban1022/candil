# Spec · HU-001 Configurar mi hábito al empezar

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-001/spec.md`.

## 1. Contexto
Es la primera historia del flujo: el usuario elige su disciplina, ancla el hábito a una rutina que ya tiene y fija la hora. No hay cuenta ni login; la configuración se guarda solo en el dispositivo.
Completar este flujo marca el "onboarding completado", base de las métricas del PRD. Historia: `docs/historias/HU-001-configurar-habito.md`.

## 2. Criterios de aceptación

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

## 3. Reglas de negocio
- **R1.** Hay dos disciplinas: "Oración guiada" y "Lectura de un Salmo". Se elige una como **habitual**; el onboarding lo indica con el texto "Esta será tu habitual". Cambiarla después y hacer la otra un día se define en HU-007.
- **R2.** El ancla es una frase completa. Se elige de la lista cerrada ("Después de preparar el café", "Después de lavarme los dientes", "Antes de salir de casa", "Antes de dormir") o se escribe con "Otro...".
- **R3.** La hora del ancla es una hora local. El selector empieza en 07:00 y respeta el formato 12 h o 24 h del sistema del dispositivo. Internamente se guarda como HH:MM. El dominio valida en ejecución que sea una hora real entre 00:00 y 23:59; la disciplina y el ancla de la lista las protegen los tipos y la interfaz.
- **R3b.** El orden de validación es disciplina, ancla y hora. Se muestra solo el primer error.
- **R3c.** Si el almacenamiento del dispositivo falla al guardar, no se marca el onboarding como completado y se muestra un error; la app no se cierra.
- **R4.** Sin disciplina o sin ancla no se puede avanzar. Un "Otro..." vacío, o con solo espacios, cuenta como sin ancla.
- **R5.** El texto libre del ancla admite como máximo 60 caracteres. El campo corta la escritura al llegar a 60 (no hay mensaje de error) y muestra un contador discreto, por ejemplo "42/60".
- **R6.** Al confirmar la hora, la app muestra un aviso previo con el texto "Te recordaremos tu momento a la hora que elegiste. Puedes desactivarlo cuando quieras desde los ajustes de tu teléfono." y dos botones, "Activar recordatorio" y "Ahora no". Solo con "Activar recordatorio" se lanza el aviso nativo de permiso. Si el usuario elige "Ahora no" o rechaza el permiso, el onboarding se completa igual y la app no se bloquea (HU-004 gestiona el estado sin permiso).
- **R7.** Al confirmar se guarda la configuración solo en el dispositivo y se marca el onboarding como completado. No hay cuenta ni login.
- **R8.** El onboarding tiene 3 pasos (disciplina, ancla, hora). No se guarda el progreso parcial: si se cierra la app a mitad, al reabrir empieza desde el paso 1.
- **R9.** La fecha de inicio del ciclo es la fecha local del día en que se confirma el onboarding.
- **R10.** Tras el onboarding la app muestra el día 1 de 66 y el anillo de constancia en 0 %.

## 4. Contrato
| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| disciplina | "Oración guiada" \| "Lectura de un Salmo" | Sí | Debe ser una de las dos |
| ancla | texto (de la lista o libre) | Sí | No vacía; si es "Otro...", el texto no puede estar en blanco ni solo con espacios, y tiene como máximo 60 caracteres |
| hora del ancla | hora local HH:MM | Sí | Hora válida entre 00:00 y 23:59; valor inicial 07:00 |

| Salida | Tipo | Descripción |
|---|---|---|
| Hábito configurado | disciplina, ancla, hora del ancla, fecha de onboarding | Guardado en el dispositivo |
| Onboarding completado | booleano | Verdadero tras confirmar |
| Progreso inicial | "1 de 66", 0 % | Se muestra al terminar |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Disciplina no elegida | Toca "Continuar" sin disciplina | "Elige una disciplina para empezar" |
| Ancla no elegida | Toca "Continuar" sin ancla de la lista | "Elige después de qué rutina vas a abrir Candil" |
| "Otro..." vacío | Toca "Continuar" con "Otro..." y el texto en blanco | "Escribe tu rutina o elige una de la lista" |
| Hora inválida | La hora no es HH:MM entre 00:00 y 23:59 | "Elige una hora válida" |
| No se pudo guardar | El almacenamiento del dispositivo falla al guardar | "No pudimos guardar tu configuración. Inténtalo de nuevo" |

## 5. Fuera de alcance
- Cambiar después la hora, el ancla o el nivel (Should, no es del MVP mínimo).
- El recordatorio en sí (HU-004) y la sesión diaria (HU-002).
- Cuenta, login y sincronización.
- Más de una disciplina habitual o un plan paralelo. Elegir la disciplina de cada día y cambiar la habitual: HU-007.

## 6. Preguntas abiertas
- **Aviso previo ("Ahora no"):** falta definir qué ve el usuario en HU-004 si eligió "Ahora no" en lugar de rechazar el permiso nativo, y si se le vuelve a ofrecer el recordatorio.
