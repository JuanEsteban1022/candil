# Dominio · Candil

Usa solo términos del PRD. Los términos nuevos van marcados con *(nuevo)*.

## Glosario (lenguaje ubicuo)
| Término | Definición | Ejemplo |
|---|---|---|
| Disciplina | Práctica espiritual que el usuario sostiene. En el MVP hay dos: una es la **habitual** (la del onboarding, que se cambia en Ajustes) y cada día se puede hacer la otra con un toque | "Oración guiada", "Lectura de un Salmo" |
| Ancla | Rutina existente a la que se vincula el hábito, escrita como frase completa | "Después de preparar el café" |
| Hora del ancla | Hora local a la que el usuario hace su rutina y recibe el recordatorio. Se elige en el onboarding y se puede cambiar en Ajustes sin tocar el progreso ni el contenido | 06:50 |
| Ajustes *(nuevo)* | Pantalla a la que se llega desde el inicio para cambiar la hora del recordatorio. Al guardar, los avisos se recalculan al instante con la hora nueva; salir sin guardar no cambia nada | De 06:50 a 07:30 |
| Nivel | Esfuerzo de la sesión del día | 15 segundos, 1 minuto o 5 minutos |
| Sesión | Momento diario en que el usuario lee el texto del nivel elegido. Termina al tocar "Terminé" | Sesión de 1 minuto del 2027-01-07 |
| Disciplina de hoy *(nuevo)* | La que se hace en la sesión de un día: la habitual o, si la persona lo elige con un toque, la otra. No se guarda aparte: queda registrada en el día cumplido y nunca se envía en RT-01 | Habitual "Oración guiada", hoy "Lectura de un Salmo" |
| Día cumplido | Día en que el usuario terminó una sesión, con cualquiera de los 3 niveles y en la disciplina de ese día. Si ya estaba cumplido, se conserva el nivel (y la disciplina) del primer registro | 2027-01-06, nivel de 15 segundos |
| Día | Va de 00:00 a 00:00 hora local y pertenece a la fecha en que se toca "Terminé" | 2027-01-11 |
| Ciclo | Recorrido de 66 días cumplidos. No vence por calendario | 33 de 66 días |
| Banco de contenido *(nuevo)* | Lista de temas de una disciplina; cada tema trae un texto para cada uno de los 3 niveles. El nivel solo cambia la extensión, no el tema | 14 temas de muestra por disciplina |
| Contenido real *(nuevo)* | Los 66 temas por disciplina (396 textos) que escribe el autor y revisa la revisión pastoral, guardados en archivos JSON del repositorio. Solo se activa cuando está completo, válido y revisado; mientras tanto la app usa el contenido de muestra | `oracion-guiada.json` |
| Estado de revisión *(nuevo)* | Cada día del contenido real está en *borrador* o *revisado*. *Revisado* significa que la revisión pastoral aprobó los tres textos y, en los Salmos, comprobó la cita contra la edición Reina-Valera 1909 | Día 12: revisado |
| Modo del contenido *(nuevo)* | Cómo se recorre el banco: *aleatorio* (orden propio de cada persona, por rondas y sin repetir; contenido de muestra) o *secuencial* (la posición n es el tema n; contenido real de 66 días) | Con 14 temas, la ronda 1 recorre los 14 sin repetir ninguno |
| Día del ciclo *(nuevo)* | Posición que lee el contenido: días cumplidos + 1, no el calendario. Quien falta una semana retoma donde se quedó | Con 2 días cumplidos, el siguiente es el día 3 |
| Anillo de constancia | Progreso visual del ciclo: un arco continuo de días cumplidos sobre 66, con el porcentaje entero en el centro. Solo acumula: sin marcas por día ni huecos, y nunca baja | 50 % |
| Retomando *(nuevo)* | Situación en que hoy no está cumplido y pasó al menos un día completo sin sesión desde el último día cumplido (o desde el onboarding si nunca cumplió). Se calcula dentro del dominio y la interfaz nunca ve cuántos días fueron | Cumplió el 2027-01-05 y hoy es el 2027-01-09 |
| Micro-cierre emocional | Toque opcional al terminar la sesión para marcar cómo se siente el usuario. Se guarda en el día que se cumplió, la primera emoción gana y solo vive en el dispositivo | "Agradecido" |
| Emoción | Una de tres opciones del micro-cierre | En paz, Agradecido, Fortalecido |
| Recordatorio | Notificación local a la hora del ancla, con el título "Candil" y la frase del ancla seguida de ", abre Candil". Hay uno por día y nunca un segundo aviso; no se envía si el día ya está cumplido y se cancela en cuanto se toca "Terminé" | "Antes de dormir, abre Candil" |
| Ventana de avisos *(nuevo)* | Los recordatorios de los próximos 30 días, contando hoy, cada uno con identificador `recordatorio-AAAA-MM-DD`. Se cancela todo y se reprograma al abrir la app, al volver al primer plano y al cumplir un día; no depende de lo que quedó programado antes | Del 2027-01-05 al 2027-02-03 |
| Aviso de reactivación *(nuevo)* | Un último aviso, 30 días después de hoy y a la hora del ancla, para quien no abre la app durante la ventana. Su texto es "Aquí sigues tú. Abre Candil cuando quieras: tu progreso te espera." | `reactivacion-2027-02-04` |
| Estado del permiso *(nuevo)* | Situación del permiso de notificaciones: concedido (se programan los avisos), sin preguntar o tras "Ahora no" (el inicio ofrece activarlo) o denegado (el inicio lleva a los ajustes). Un rechazo que aún permite preguntar cuenta como denegado | "denegado" |
| Mensaje de gracia | Texto de retorno tras días sin cumplir, sin culpa ni contadores | "Cada día cuenta. Empieza hoy con 15 segundos." |
| Onboarding | Configuración inicial: disciplina, ancla y hora | Daniela, 2027-01-04 |
| Registro anónimo de uso (RT-01) | Registro de uso y retención con un ID anónimo, sin datos sensibles y solo con el consentimiento de la persona. Se envía como una *foto de uso* (ADR-0003) | Foto de uso |
| ID anónimo | Identificador (UUID aleatorio) generado una vez en el dispositivo, que no se deriva de ningún dato de la persona. Cambia si reinstala la app | 3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c |
| Consentimiento de uso *(nuevo)* | Respuesta de la persona a "Ayúdanos a mejorar Candil": *aceptado* o *rechazado*. Se pregunta una sola vez tras el onboarding y se puede cambiar en Ajustes ("Compartir uso anónimo"). Sin respuesta o con rechazo no se envía nada | Daniela tocó "Sí, ayudar" |
| Foto de uso *(nuevo)* | Lo único que se envía en RT-01: ID anónimo, fecha de onboarding, días cumplidos con su nivel y versión de la app. Nunca la disciplina, el ancla, la hora ni la emoción. Se reenvía completa al abrir la app y al cumplir un día | Onboarding 2027-01-04, días 2027-01-05 y 2027-01-06 |
| Constancia de 9 semanas *(nuevo)* | Métrica principal: al menos 4 días cumplidos en cada una de las 9 semanas que empiezan el día siguiente al onboarding. Solo se evalúa cuando la semana 9 ya terminó | Semana 1: del 2027-01-05 al 2027-01-11 |
| Fallo y recuperación *(nuevo)* | Métrica secundaria: un fallo empieza en el primer día sin cumplir tras el onboarding o tras un día cumplido (una racha es un solo fallo). Se recupera si se cumple un día en los 2 días siguientes. Solo cuentan los fallos con la ventana ya cerrada | Fallo el 2027-01-06, recuperado el 2027-01-08 |
| Hábito *(nuevo)* | Configuración y progreso de una persona: disciplina habitual, ancla, hora y días cumplidos. Es la raíz del dominio | El hábito de Daniela |
| Día sin cumplir *(nuevo)* | Día transcurrido sin sesión terminada. Se deduce al abrir la app; no resta progreso | 2027-01-06 |
| Marcador de versículo *(nuevo)* | Señal que el autor deja en el texto de un Salmo donde la app inserta el versículo de la versión elegida: `{{versiculo}}` (el versículo clave, en 15 segundos) o `{{pasaje}}` (la cita completa, en 1 y 5 minutos). No cuenta en palabras ni en extensión | "Descansa en esto. {{versiculo}}" |
| Versículo clave *(nuevo)* | El versículo de la cita de un día de Salmo que se muestra en el nivel de 15 segundos. Es un entero dentro de la cita | Día 16, Salmo 23:1-3, clave 1 |
| Versión bíblica *(nuevo)* | Edición del texto bíblico en la que la persona lee el Salmo del día. Solo hay versiones de dominio público, incluidas en la app; la por defecto es la Reina-Valera 1909. Se elige en Ajustes cuando hay dos o más, cambia solo el texto del Salmo y nunca se envía en RT-01 (ADR-0004) | Reina-Valera 1909 |

## Entidades y objetos de valor
| Nombre | Tipo (entidad / valor) | Atributos |
|---|---|---|
| Hábito | entidad | disciplina, ancla, hora del ancla, fecha de onboarding, días cumplidos |
| Día cumplido | entidad | fecha, nivel, disciplina (opcional: los días anteriores a HU-007 no la tienen y se leen como la habitual), emoción (opcional) |
| Disciplina | valor | "Oración guiada" o "Lectura de un Salmo" |
| Ancla | valor | frase completa (de la lista o texto libre) |
| Hora del ancla | valor | hora y minutos, hora local |
| Nivel | valor | 15 segundos, 1 minuto o 5 minutos |
| Emoción | valor | En paz, Agradecido o Fortalecido |
| Progreso del ciclo | valor | días cumplidos, total 66, porcentaje entero |

## Agregados
| Raíz | Contiene | Regla que protege |
|---|---|---|
| Hábito | Días cumplidos, disciplina, ancla, hora del ancla | Hay una sola disciplina habitual; la de cada día es la habitual o, por elección de ese día, la otra. Un día solo se cuenta una vez y se conserva el nivel del primer registro. La emoción es opcional, se guarda una sola vez (la primera gana) y un error al guardarla nunca deshace el día. El progreso es días cumplidos sobre 66 y nunca baja. No hay racha ni días atrasados |

## Eventos de dominio
En pasado: `AlgoOcurrido`.
- `OnboardingCompletado`
- `DiaCumplido` (incluye el nivel, nunca la emoción)
- `EmocionRegistrada` (solo en local; no se envía en RT-01)
- `DiaSinCumplirDetectado` *(nuevo)* (deducido al abrir la app)
- `HabitoRetomado` *(nuevo)* (primer día cumplido tras uno o más días sin cumplir)
- `CicloCompletado` (al llegar a 66 días cumplidos)

## Contextos delimitados
Uno solo en el MVP. El registro anónimo de uso (RT-01) es un servicio periférico que solo recibe `OnboardingCompletado`, `DiaCumplido`, `DiaSinCumplirDetectado` y `HabitoRetomado`.
