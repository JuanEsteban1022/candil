# ADR-0003 · Registro anónimo de uso con una foto por ID, enviada a una función serverless con base de datos, solo con consentimiento

| Campo | Valor |
|---|---|
| Estado | Propuesto (pendiente de confirmar por la persona dueña del producto, junto con el país de los primeros usuarios) |
| Fecha | 2026-12-22 |

## Contexto
El PRD exige un registro anónimo de uso (RT-01) para validar las dos métricas: constancia (45 % cumple al menos 4 días en cada una de las 9 semanas) y recuperación (70 % retoma en menos de 48 horas). El MVP no tiene backend ni cuenta (ADR-0001). El destino de los eventos, el consentimiento y la jurisdicción seguían sin definir.

Fuerzas que condicionan la decisión:
- Las dos métricas se calculan solo con la **fecha de onboarding** y las **fechas de los días cumplidos** de cada persona. No hace falta saber qué disciplina eligió ni cómo se siente.
- La disciplina y la emoción revelan creencias religiosas: no deben enviarse.
- Un envío que falla (sin conexión, servidor caído) no puede molestar a la persona ni complicar la app con colas.
- No se quiere añadir complejidad al MVP: poca infraestructura, pocas dependencias.

## Decisión
1. **Qué se envía:** una "foto de uso" por ID anónimo: `id`, fecha de onboarding, lista de días cumplidos (fecha y nivel) y versión de la app. Nunca la disciplina, el ancla, la hora, la emoción ni datos del dispositivo.
2. **Cómo:** la foto completa se reenvía al abrir la app y al cumplir un día. Es idempotente (el servidor la guarda sobreescribiendo por ID), así que un envío perdido se recupera en el siguiente y no hay cola de eventos.
3. **Adónde:** una función serverless con una tabla en una base de datos (por ejemplo Supabase, en una región acorde con la jurisdicción), con un solo punto de entrada que valida la forma de la foto y la guarda. Las métricas se calculan con consultas SQL sobre esa tabla. La app solo hace un `POST` y no incorpora ningún SDK de terceros.
4. **Consentimiento opt-in:** una pantalla breve tras el onboarding ("Ayúdanos a mejorar Candil", con "Sí, ayudar" y "No, gracias"). Sin respuesta o con rechazo no se envía nada. Se puede cambiar en Ajustes. La app funciona igual en ambos casos.
5. **ID:** UUID aleatorio generado en el dispositivo y guardado solo ahí.
6. **Métricas:** las definiciones de constancia y recuperación están en la historia RT-01 y en `specs/RT-01/spec.md`, y como código probado en `src/dominio/metricas-de-uso.ts` (la usa el análisis de la beta, no la app).

## Alternativas consideradas
| Alternativa | Por qué no |
|---|---|
| Analítica de terceros con SDK (por ejemplo PostHog) | Añade un SDK que recoge metadatos del dispositivo y la IP (hay que configurarlo y confirmar en su documentación); sus tableros no calculan la métrica de 9 semanas sin consultas propias; menos control sobre qué viaja |
| Beta cerrada sin red (resumen compartido a mano) | Datos incompletos y manuales; no valida 9 semanas ni escala más allá de pocas personas |
| Eventos individuales con cola de envíos pendientes | Más código y más casos de error (orden, duplicados, reintentos) para la misma información que da la foto |
| Hoja de cálculo o formulario externo como destino | Sin garantías de anonimato ni de integridad; frágil y difícil de validar |
| Opt-out (enviar salvo que la persona lo rechace) | Más difícil de defender con las leyes de protección de datos y con el tono de confianza del producto |

## Consecuencias
- **Positivas:** poca infraestructura (un endpoint y una tabla); datos mínimos y bajo control propio; la app sin SDKs nuevos; envíos idempotentes y sin cola; métricas exactas en SQL.
- **Negativas:**
  - Hay que montar y cuidar un servicio, aunque sea pequeño.
  - Un endpoint anónimo se puede saturar o falsear: se acepta para una beta cerrada y se mitiga con validación de forma y límites de tamaño (a decidir al montarlo).
  - **Sesgo del opt-in:** las métricas cubren solo a quienes aceptan, que tienden a ser más constantes; hay que decirlo al interpretarlas.
  - Sin enviar la disciplina no se puede comparar la retención entre oración y Salmos (se podría pedir más adelante con un consentimiento explícito).
  - El ID se pierde al reinstalar (ya aceptado en el PRD).
  - Pendientes: el país de los primeros usuarios (ley de datos aplicable y redacción final del consentimiento) y si se ofrece borrar lo ya enviado, algo difícil con un ID que no se vincula a nadie.
