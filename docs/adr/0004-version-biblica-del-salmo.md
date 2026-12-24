# ADR-0004 · Versión bíblica elegible para los Salmos, con el texto incluido en la app y solo de dominio público

| Campo | Valor |
|---|---|
| Estado | Aceptado (2026-12-24): origen del texto, versiones permitidas y alcance confirmados por la persona dueña del producto |
| Fecha | 2026-12-24 |

## Contexto
Lectura de un Salmo muestra el texto bíblico del Salmo del día. Hasta ahora el contenido real usaba una sola edición (Reina-Valera 1909). Se quiere que la persona pueda **elegir la versión** del texto entre las disponibles. Las biblias en español de API.Bible, con sus derechos, son: Reina Valera 1909 (dominio público), *The Holy Bible in Simple Spanish* (CC0), *Palabra de Dios para ti* (CC BY), *Versión Biblia Libre* (CC BY-SA 4.0) y Nueva Traducción Viviente (con copyright).

Fuerzas que condicionan la decisión:
- La app funciona **sin conexión** y sin cuentas (ADR-0001); un texto que no se puede leer por falta de red rompe el momento de la sesión.
- Una clave de API metida en la app se puede extraer; un servidor intermedio añade infraestructura que el MVP no tiene.
- Guardar y mostrar un texto con derechos exige cumplir licencias que aún no se han leído.
- Los Salmos pasan por revisión pastoral: cada versión nueva añade texto que revisar.

## Decisión
1. **El texto se descarga antes y se incluye en la app.** Un script baja los pasajes de cada versión desde API.Bible y se guardan en el repositorio, uno por versión. La app no llama a ninguna API en tiempo de ejecución y la clave de API nunca viaja en ella.
2. **Solo versiones de dominio público** (Reina-Valera 1909 y, de las demás, solo las que lo sean de verdad, como una CC0). Las de Creative Commons con condiciones y la NTV quedan fuera hasta leer sus términos.
3. **La versión por defecto es la Reina-Valera 1909.** Si la versión guardada ya no existe, se usa la por defecto sin avisar de ningún error.
4. **La elección vive en Ajustes** y se guarda en el dispositivo. Cambia solo el texto bíblico del Salmo: la invitación y los pasos de cada nivel se escriben una vez y no dependen de la versión.
5. **El selector solo se ofrece si hay dos o más versiones incluidas.** Con una sola no aparece, y la estructura queda lista para sumar otra con un archivo más.
6. **La versión elegida nunca se envía** en el registro anónimo de uso (RT-01).

## Alternativas consideradas
| Alternativa | Por qué no |
|---|---|
| Consultar la API en tiempo real | Exige conexión y poner la clave en la app o montar un servidor intermedio; rompe el modo sin conexión |
| Incluir también las versiones con licencia Creative Commons o con copyright | Exigen atribución, compartir igual o permiso expreso; hay que leer y cumplir sus términos antes |
| Una sola versión fija | No da a la persona la elección que se pide |

## Consecuencias
- **Positivas:** funciona sin conexión; sin claves ni servidores nuevos; sin riesgo de derechos; el selector se activa solo cuando hay una segunda versión.
- **Negativas:**
  - El texto bíblico pasa a ser un archivo por versión que hay que mantener y revisar.
  - El texto descargado viene con la ortografía original: hay que modernizarlo antes de usarlo, con revisión.
  - Los textos de Lectura de un Salmo se escriben sobre un molde nuevo, con un marcador donde va el versículo (ver `specs/version-biblica/spec.md`).
  - Cada versión nueva suma revisión pastoral y la comprobación de que la numeración de las citas coincide.
