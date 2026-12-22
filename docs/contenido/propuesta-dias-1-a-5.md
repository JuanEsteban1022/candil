# Propuesta · Tono y estructura de los días 1 a 5

Borrador para que lo revises **antes** de cargar nada en los JSON. Sigue `docs/contenido/guia-de-autoria.md`. Todo está en estado `borrador`: la redacción final y la revisión pastoral son tuyas.

## 1. Tono (lo que propongo mantener)
- **Segunda persona, tuteo** ("respira", "quédate"), como el contenido de muestra.
- **Oración dirigida a "Señor"**, en primera persona y sin fórmulas cargadas ("Señor, hoy tengo…").
- **Gracia, nunca exigencia:** invitar ("puedes", "si quieres"), no ordenar; nada que sugiera que hay que "ponerse al día".
- **Que sirva cualquier día:** sin referencias al calendario ni a lo leído ayer.
- **Frases cortas** y un ritmo pausado; el nivel largo se organiza en pasos numerados.
- **Los Salmos van literales** de la Reina-Valera 1909, con la ortografía actual que ya usa la guía. La edición escribe el nombre divino como "Jehová": propongo **respetar la edición tal cual** y no modernizarlo.

## 2. Estructura de cada nivel
| Nivel | Oración guiada | Lectura de un Salmo |
|---|---|---|
| 15 segundos | Una sola frase para entregar el día | Un versículo y una frase para quedarse con él |
| 1 minuto | Respirar, nombrar lo que hay en la cabeza y entregarlo | El pasaje corto y una pregunta para pensar un momento |
| 5 minutos | Pasos numerados: respirar, nombrar, entregar, pedir, silencio, amén | El pasaje completo del día, una lectura pausada en pasos y un cierre de gracias |

En los Salmos, el campo `referencia` es el **pasaje completo del nivel de 5 minutos**; los niveles cortos citan un subconjunto, y cada texto termina con su cita (por ejemplo, "Salmo 23:1-3").

## 3. Temas de los días 1 a 5
Un arco suave de entrada: de entregar el día a bendecir a alguien.

| Día | Oración guiada (tema) | Lectura de un Salmo (referencia · tema) |
|---|---|---|
| 1 | Entregar el día | Salmo 23:1-3 · El pastor que cuida |
| 2 | Gratitud por lo pequeño | Salmo 121:1-3 · De dónde viene mi ayuda |
| 3 | Calma en lo urgente | Salmo 46:1-3 · Refugio en la tormenta |
| 4 | Soltar la preocupación | Salmo 62:1-2 · Descanso para el alma |
| 5 | Bendecir a alguien | Salmo 100:1-3 · Entrar con gratitud |

## 4. Día 1 completo, como muestra de tono

### Oración guiada · "Entregar el día"
**15 segundos** (13 palabras)
> Señor, te entrego este día. Dame calma para empezar y paz para seguir.

**1 minuto** (unas 60 palabras)
> Respira hondo una vez.
>
> Señor, este día apenas comienza y ya tengo cosas en la cabeza. Te las entrego una por una: lo que me preocupa, lo que tengo por hacer y lo que no sé cómo resolver. No tengo que cargarlo todo yo. Dame calma para empezar, claridad para elegir y paciencia con las personas.
>
> Amén.

**5 minutos** (unas 170 palabras)
> Busca un lugar donde puedas estar quieto unos minutos.
>
> 1. Respira hondo tres veces, despacio. Suelta los hombros.
> 2. Piensa en lo que te espera hoy. Nómbralo en voz baja, sin ordenarlo: el trabajo, las personas, lo que te inquieta.
> 3. Entrégalo: "Señor, esto es tuyo. Yo hago mi parte y lo demás lo pongo en tus manos."
> 4. Pide lo que necesitas hoy: calma para empezar, claridad cuando te confundas y paciencia con quien tengas cerca.
> 5. Quédate un minuto en silencio. No tienes que decir nada más.
> 6. Termina con una palabra de gracias, por pequeña que sea.
>
> Amén.

### Lectura de un Salmo · Salmo 23:1-3 · "El pastor que cuida"
Los versículos quedan **marcados para pegarlos desde tu edición de la Reina-Valera 1909**, porque no los voy a escribir de memoria. La marca "PENDIENTE" hace que `npm run contenido:validar` no deje activar el texto hasta que se reemplace.

**15 segundos**
> PENDIENTE: pegar aquí el Salmo 23:1 (Reina-Valera 1909).
>
> Quédate con esa frase hoy.
>
> Salmo 23:1

**1 minuto**
> PENDIENTE: pegar aquí el Salmo 23:1-3 (Reina-Valera 1909).
>
> Lee otra vez, más despacio. ¿Qué parte de tu día te gustaría que Dios cuidara hoy? Quédate un momento en silencio con esa pregunta.
>
> Salmo 23:1-3

**5 minutos**
> PENDIENTE: pegar aquí el Salmo 23:1-3 (Reina-Valera 1909).
>
> Para quedarte en él:
> 1. Lee otra vez, más despacio, y detente donde algo te llame la atención.
> 2. Piensa en una cosa de hoy que necesite cuidado y ponla delante del Pastor.
> 3. Quédate un minuto en silencio con esa frase.
> 4. Termina con una palabra de gracias, por pequeña que sea.
>
> Salmo 23:1-3

## 5. Lo que necesito que decidas
1. ¿Te gusta el **tono** (tuteo, "Señor", invitación y no exigencia)?
2. ¿Los **temas** de los 5 días y el arco de entrada?
3. En los Salmos, ¿**respetamos "Jehová"** como lo escribe la edición?
4. ¿Quieres que redacte **los días 2 a 5 de Oración guiada** con este mismo molde (15 textos), para que los revises? Los de los Salmos los dejo con la reflexión escrita y los versículos pendientes de pegar.

Cuando apruebes el tono, el siguiente paso es cargar los textos en `oracion-guiada.json` y `lectura-de-un-salmo.json` en estado `borrador` y correr `npm run contenido:validar` para ver el avance.
