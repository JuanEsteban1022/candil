# ADR-0001 · Usar React Native con Expo para la app móvil de Candil

| Campo | Valor |
|---|---|
| Estado | Aceptado |
| Fecha | 2026-12-21 |

## Contexto
Candil es una app móvil de micro-hábitos espirituales (ver `docs/prd.md`). Las fuerzas que condicionan el stack son:

- **Android e iOS desde el MVP.** El usuario principal (profesional de 25 a 35 años) usa ambas plataformas.
- **Recordatorios locales fiables (HU-004).** Todo el valor depende de que el aviso llegue a la hora del ancla, sin conexión y sin cuenta.
- **Datos solo en el dispositivo, sin login** y registro anónimo de uso (RT-01) sin datos sensibles.
- **Validar primero con una beta cerrada** y subir después a las tiendas.
- **Alcance pequeño:** una disciplina, 3 niveles de texto, un anillo de progreso. Sin audio, widget, comunidad ni cuenta.

## Decisión
Construir la app con **React Native y Expo**, con **TypeScript**, para Android e iOS desde una sola base de código.

- Recordatorios con notificaciones locales programadas en el dispositivo.
- Datos guardados localmente en el dispositivo (la tecnología concreta de almacenamiento se decide en el esqueleto).
- Beta cerrada con compilaciones de prueba de Expo, y publicación posterior en Google Play y App Store.
- No hay backend propio en el MVP. El destino del registro anónimo (RT-01) queda por definir (ver `docs/arquitectura.md`).

## Alternativas consideradas
| Alternativa | Por qué no |
|---|---|
| PWA (web instalable) | Los recordatorios locales fiables y programados son limitados en iOS, y HU-004 depende de ellos. Fue el criterio que descartó esta opción |
| Flutter | Cubre Android e iOS y también tiene notificaciones locales, pero se decidió usar React Native con Expo. No se detectó una ventaja decisiva de Flutter para este alcance |
| Nativo (Kotlin y Swift) | Dos bases de código y doble trabajo para un MVP de alcance pequeño |

## Consecuencias
- **Positivas:**
  - Una sola base de código para Android e iOS.
  - Expo simplifica la configuración, las compilaciones de prueba para la beta cerrada y el paso posterior a las tiendas.
  - Las notificaciones locales funcionan sin conexión y sin cuenta, coherente con el MVP.
  - Los iconos del proyecto ya estaban preparados para Expo y ahora viven en `assets/`, referenciados desde `app.json`.
- **Negativas y riesgos:**
  - La regla "no hay recordatorio si ya cumplió el día" obliga a programar los avisos por adelantado y cancelar el de hoy al cumplir. Los sistemas operativos limitan cuántas notificaciones pendientes admite una app (en iOS, 64), así que hay que programar una ventana de días y reprogramar al abrir la app.
  - En Android la entrega puntual puede depender del ahorro de batería del fabricante y de los permisos de alarmas. **Debe verificarse con un spike** en dispositivos reales antes de construir HU-004.
  - Algunas funciones nativas (notificaciones locales programadas) pueden no funcionar en el cliente de pruebas genérico de Expo y requerir una compilación de desarrollo propia. Verificar en el esqueleto.
  - La cuenta de desarrollador de Apple cuesta 99 USD al año y la de Google Play 25 USD una vez; se necesitan para la beta en iOS y para publicar.
  - El widget en pantalla de bloqueo (fuera del MVP) sería más costoso en React Native que en nativo.
