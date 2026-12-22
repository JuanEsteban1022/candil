# ADR-0003 · Registro anónimo de uso con una foto por ID, enviada a una función serverless con base de datos, solo con consentimiento

| Campo | Valor |
|---|---|
| Estado | Aceptado (2026-12-22): destino, foto de uso, métricas, opt-in y jurisdicción (Colombia) confirmados por la persona dueña del producto. Quedan pendientes los puntos jurídicos de "Marco legal" |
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
6. **Jurisdicción:** los primeros usuarios están en **Colombia**; el marco de referencia es la Ley 1581 de 2012 (ver "Marco legal").
7. **Métricas:** las definiciones de constancia y recuperación están en la historia RT-01 y en `specs/RT-01/spec.md`, y como código probado en `src/dominio/metricas-de-uso.ts` (la usa el análisis de la beta, no la app).

## Marco legal (Colombia)
> Esto es un resumen para orientar el diseño, **no es asesoría jurídica**: hay que validarlo con una persona abogada antes de abrir la beta.

- **Norma de referencia:** Ley 1581 de 2012 de protección de datos personales y sus decretos reglamentarios. Pide una autorización previa, expresa e informada para tratar datos personales, para una finalidad clara, y reconoce a la persona los derechos de conocer, actualizar, rectificar y suprimir sus datos o revocar la autorización.
- **Datos sensibles:** las convicciones religiosas son un dato sensible con tratamiento reforzado. Por eso la foto de uso **no incluye la disciplina ni la emoción**, y así lo que se envía no revela creencias.
- **¿Es dato personal?** Un ID aleatorio con fechas busca no identificar a nadie, pero por prudencia se trata como si pudiera serlo: consentimiento opt-in, finalidad explícita y una forma de retirar el permiso.
- **Pendiente con asesoría jurídica:**
  - Quién es el **responsable del tratamiento** y su canal de contacto, que el texto del consentimiento debe nombrar.
  - La **política de tratamiento** y el aviso de privacidad (enlace desde la pantalla de consentimiento).
  - Si hay que **registrar la base de datos** en el Registro Nacional de Bases de Datos (depende del tamaño y la naturaleza del responsable).
  - **Transferencia internacional:** si el servidor queda fuera de Colombia, la autorización debe mencionarlo y hay que revisar si el país de destino cumple lo exigido.
  - **Revocar y suprimir:** con un ID que no se vincula a nadie, la persona solo puede pedir que se borre lo suyo si conoce su ID. Propuesta para la parte (b): mostrar el ID anónimo en Ajustes (con botón para copiarlo) y ofrecer un canal para pedir su borrado.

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
  - Hay puntos jurídicos pendientes (ver "Marco legal") antes de abrir la beta, y la supresión de datos por ID anónimo exige mostrar el ID a la persona.
