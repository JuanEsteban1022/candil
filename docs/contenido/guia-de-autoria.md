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
- `referencia`: **solo en los Salmos**, con el formato `Salmo N`, `Salmo N:V` o `Salmo N:V-V` (por ejemplo `Salmo 121` o `Salmo 23:1-3`). Salmos del 1 al 150, y no se repite la misma referencia entre días.
- `textos`: los tres niveles.

## Cómo escribir
- **Tono de gracia.** Nunca culpa, deuda ni exigencia. El producto no tiene rachas ni días atrasados: un texto no debe sugerir que se falló. El validador rechaza, entre otras, "atrasado", "racha", "perdiste", "fallaste", "culpa", "castigo", "no cumpliste" y "te falta…". Sí se acepta la expresión de gracia "sin culpa" o "sin castigo".
- **Que sirva en cualquier día.** Quien retoma después de una semana lee el mismo día que quien nunca faltó. Evita referencias al calendario ("hoy es lunes") o a lo ya leído ("como ayer").
- **Sin marcadores.** No dejes `TODO`, `XXX`, `PENDIENTE`, `lorem ipsum` ni `[...]` en un texto.
- **Salmos.** El texto bíblico va en la **Reina-Valera 1909** (dominio público), con ortografía actual. En el campo `referencia` va la cita; dentro del texto, la palabra del Salmo y, si corresponde, una breve invitación a quedarse con ella.
- **Sin repetir.** Dos días de una misma disciplina y nivel no pueden tener el mismo texto.

## Flujo: de borrador a revisado
1. **Escribir** (autor): completa los textos, y la cita en los Salmos. El día sigue en `"borrador"`.
2. **Revisar** (revisión pastoral): lee los tres niveles de cada día. En los Salmos, **comprueba la cita palabra por palabra contra la edición Reina-Valera 1909** (hoy ninguna cita está verificada). Si todo está bien, cambia el estado a `"revisado"`. Si no, lo devuelve con notas y sigue en `"borrador"`.
3. **Validar** (cualquiera): `npm run contenido:validar` muestra el avance y lo que falta.

## Cómo saber cómo vamos
```
npm run contenido:validar
```
Imprime, por disciplina, cuántos textos hay escritos de 66 en cada nivel y cuántos días están revisados; cuenta lo pendiente; y lista cada error con su día. Con `npm run contenido:validar -- --estricto` termina con error si hay alguno (útil antes de dar por cerrado el contenido).

## Cuándo se activa en la app
**Automáticamente**, y solo cuando **todo** está listo: las 396 piezas escritas, las 66 citas, sin ningún error y todos los días en `"revisado"`. Mientras falte algo, la app sigue con el contenido de muestra; nunca mezcla el real con el de muestra ni muestra contenido a medias. Al activarse, la app lo sirve **en orden**: el día n del ciclo lee el tema n.

Los avisos (por ejemplo, un texto demasiado largo) no impiden la activación.
