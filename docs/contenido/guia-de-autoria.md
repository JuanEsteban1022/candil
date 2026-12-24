# Guía de autoría · Contenido real de los 66 días

Para quien **escribe** y quien **revisa** los textos de Candil. Las reglas técnicas están en `specs/contenido-real/spec.md`; aquí está lo que necesitas para trabajar.

## Qué hay que escribir
**66 días × 3 niveles × 2 disciplinas = 396 textos**, además de las citas de los Salmos. Cada día tiene un **tema** y tres textos sobre ese mismo tema: el nivel solo cambia la extensión.

| Nivel | Qué es | Extensión sugerida |
|---|---|---|
| 15 segundos | Un respiro breve: una frase para entregar el día | 8 a 40 palabras |
| 1 minuto | Una pausa serena | 30 a 160 palabras |
| 5 minutos | Tiempo profundo: silencio, gratitud y lectura pausada | 60 a 700 palabras |

La extensión sugerida es un **aviso**, no una regla dura: si un texto se sale, el validador lo señala y tú decides.

## Dónde se escribe
Un archivo por disciplina en `src/infraestructura/contenido-real/`:
- `oracion-guiada.json`
- `lectura-de-un-salmo.json`

Cada archivo ya trae los 66 días vacíos. Si hace falta recrearlos: `npm run contenido:plantilla` (nunca sobrescribe lo escrito, salvo con `--forzar`).

Cada día se ve así:

```json
{
  "dia": 1,
  "tema": "Entregar el día",
  "estado": "borrador",
  "referencia": "Salmo 23:1-3",
  "textos": {
    "15 segundos": "…",
    "1 minuto": "…",
    "5 minutos": "…"
  }
}
```

- `dia`: del 1 al 66. El día n del ciclo lee el día n; no cambies el número.
- `tema`: título interno, solo para ordenar el trabajo (la app no lo muestra).
- `estado`: `"borrador"` mientras se escribe; `"revisado"` solo cuando lo marca quien revisa (ver más abajo).
- `referencia` y `versiculoClave`: **solo en los Salmos**. La `referencia` tiene el formato `Salmo N`, `Salmo N:V` o `Salmo N:V-V` (por ejemplo `Salmo 121` o `Salmo 23:1-3`), de los Salmos 1 al 150, y no se repite entre días. El `versiculoClave` es un número entero dentro de esa cita: el versículo que se muestra en el nivel de 15 segundos.
- `textos`: los tres niveles.

## Cómo escribir
- **Tono de gracia.** Nunca culpa, deuda ni exigencia. El producto no tiene rachas ni días atrasados: un texto no debe sugerir que se falló. El validador rechaza, entre otras, "atrasado", "racha", "perdiste", "fallaste", "culpa", "castigo", "no cumpliste" y "te falta…". Sí se acepta la expresión de gracia "sin culpa" o "sin castigo".
- **Que sirva en cualquier día.** Quien retoma después de una semana lee el mismo día que quien nunca faltó. Evita referencias al calendario ("hoy es lunes") o a lo ya leído ("como ayer").
- **Sin marcadores.** No dejes `TODO`, `XXX`, `PENDIENTE`, `lorem ipsum` ni `[...]` en un texto.
- **Salmos.** **No copies el versículo en tu texto.** El texto bíblico lo pone la app, en la versión que la persona elige, a partir de `src/infraestructura/versiculos/`. Tú escribes lo que rodea al versículo (la respiración, la invitación y los pasos) y dejas un **marcador** donde va el pasaje. Ver "Cómo escribir un día de Salmo", más abajo.
- **Sin repetir.** Dos días de una misma disciplina y nivel no pueden tener el mismo texto.

## Cómo escribir un día de Salmo
Cada texto de un Salmo lleva **una sola vez** el marcador de su nivel, y ningún otro:

| Nivel | Marcador | Qué muestra la app |
|---|---|---|
| 15 segundos | `{{versiculo}}` | el versículo clave, con su cita al pie |
| 1 minuto | `{{pasaje}}` | la cita completa, con la cita al pie |
| 5 minutos | `{{pasaje}}` | la cita completa, con la cita al pie |

El pasaje se muestra **sin números de versículo** y con las líneas de la poesía una por renglón. Lo que escribes es lo mismo para todas las versiones; solo cambia el texto bíblico.

```json
{
  "dia": 16,
  "tema": "Descansar en Dios",
  "estado": "borrador",
  "referencia": "Salmo 23:1-3",
  "versiculoClave": 1,
  "textos": {
    "15 segundos": "Descansa en esto.\n\n{{versiculo}}",
    "1 minuto": "Respira hondo una vez.\n\n{{pasaje}}\n\nQuédate con la imagen de las aguas tranquilas.",
    "5 minutos": "…\n\n{{pasaje}}\n\n…"
  }
}
```

- Los marcadores **no cuentan** para las palabras, para la extensión creciente ni para el lenguaje de culpa: se mide lo que tú escribes. Un texto que es solo el marcador cuenta como vacío.
- Oración guiada **no** lleva marcadores.
- El validador avisa si falta el versículo clave, si cae fuera de la cita o si una versión incluida en la app no trae la cita.

## Flujo: de borrador a revisado
1. **Escribir** (autor): completa los textos, y la cita en los Salmos. El día sigue en `"borrador"`.
2. **Revisar** (revisión pastoral): lee los tres niveles de cada día. En los Salmos, comprueba que la cita y el versículo clave son los que corresponden. El texto bíblico de cada versión (`versiculos/<id>.json`) se compara **una vez por versión** contra la edición. Si todo está bien, cambia el estado a `"revisado"`. Si no, lo devuelve con notas y sigue en `"borrador"`.
3. **Validar** (cualquiera): `npm run contenido:validar` muestra el avance y lo que falta.

## Cómo saber cómo vamos
```
npm run contenido:validar
```
Imprime, por disciplina, cuántos textos hay escritos de 66 en cada nivel y cuántos días están revisados; cuenta lo pendiente; y lista cada error con su día. Con `npm run contenido:validar -- --estricto` termina con error si hay alguno (útil antes de dar por cerrado el contenido).

## Cuándo se activa en la app
**Automáticamente**, y solo cuando **todo** está listo: las 396 piezas escritas, las 66 citas, sin ningún error y todos los días en `"revisado"`. Mientras falte algo, la app sigue con el contenido de muestra; nunca mezcla el real con el de muestra ni muestra contenido a medias. Al activarse, la app lo sirve **en orden**: el día n del ciclo lee el tema n.

Los avisos (por ejemplo, un texto demasiado largo) no impiden la activación.
