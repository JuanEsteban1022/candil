# ADR-0002 · Recordatorios con avisos locales individuales en una ventana de 30 días

| Campo | Valor |
|---|---|
| Estado | Aceptado (confirmado en el spike en iOS; quedan pendientes Android y la compilación propia, ver "Verificación y supuestos") |
| Fecha | 2026-12-22 |

## Contexto
HU-004 pide que Candil avise a la hora del ancla y que **no avise si el día ya está cumplido**. El MVP no tiene backend ni cuenta (ADR-0001), así que el aviso debe funcionar sin conexión.

Las fuerzas que condicionan la decisión:
- Un aviso diario repetido ocupa un solo lugar pendiente, pero **no se puede saltar un día concreto**: no cumple la regla de "no avisar si ya cumplió".
- iOS limita los avisos locales pendientes a 64 (confirmado en el spike).
- Quien más necesita el recordatorio es quien más puede dejar de abrir la app: si los avisos dependen de abrirla, se acaban justo en el caso que importa.
- En Android 13 o superior el aviso del sistema solo aparece si ya existe un canal de notificaciones (PR #11).

Evidencia del spike (`docs/spikes/notificaciones-locales.md`, iPhone con iOS 18.2 y Expo Go 58.0.0, 2026-12-22):
- Los avisos locales programados **llegan con la app abierta, con el teléfono bloqueado y con la app cerrada** (prueba C).
- Un aviso con fecha exacta a 2 minutos, con la pantalla apagada, **llegó** (prueba D).
- **iOS conserva como máximo 64 avisos pendientes:** al pedir 30 quedaron 30, al pedir 64 quedaron 64 y al pedir 70 quedaron 64 (prueba E).
- **Cancelar un aviso por su identificador quita exactamente uno:** de 30 pendientes pasó a 29 (prueba F).
- **Android no se ha verificado:** no hay dispositivo disponible.

## Decisión
Usar **notificaciones locales de `expo-notifications`**, sin servidor, con **un aviso individual por día** en una **ventana de 30 días**:

1. **Un aviso por día** con identificador determinista `recordatorio-AAAA-MM-DD` y disparador por fecha exacta (hora local del ancla). La lista de avisos sale de la función pura `planificarRecordatorios` (`src/dominio/ventana-recordatorios.ts`): omite los días ya cumplidos y el de hoy si la hora del ancla ya pasó.
2. **La ventana se recalcula** al abrir la app o al volver al inicio, y **al cumplir un día**. En cada recálculo se cancelan los avisos pendientes de Candil y se programan de nuevo los 30: es idempotente y no depende de qué quedó programado antes.
3. **Al tocar "Terminé"** se cancela el aviso de ese día **en el mismo momento**, no al volver al inicio: si la persona cierra la app justo después de terminar, el aviso de esa hora no debe sonar.
4. **Aviso de reactivación:** un último aviso al terminar la ventana, a la hora del ancla, para quien no abre la app en 30 días. Su texto, sin culpa, se define y aprueba al construir HU-004.
5. **Texto del recordatorio:** la frase del ancla seguida de ", abre Candil" (por ejemplo, "Antes de dormir, abre Candil"). Nunca menciona días atrasados, rachas ni pérdidas.
6. **Un solo recordatorio por día:** no hay segundo aviso. Es coherente con el tono de gracia y evita insistir.
7. **Android:** los avisos se programan en el canal `recordatorios` (importancia por defecto), que se crea antes de pedir el permiso (`CANAL_RECORDATORIOS`). **No se pide el permiso de alarmas exactas** ni se declara `USE_EXACT_ALARM`: se acepta la entrega aproximada del sistema.
8. **Sin permiso concedido** no se programa nada. Se muestra un aviso en el inicio y, si la persona no respondió o eligió "Ahora no", se le ofrece activarlo (detalle en la spec de HU-004).
9. **Expo Go basta para desarrollar y probar en iOS.** Antes de la beta se confirma con una compilación propia, sobre todo en Android.

## Alternativas consideradas
| Alternativa | Por qué no |
|---|---|
| Un aviso diario repetido (un solo aviso pendiente) | No puede saltarse el día ya cumplido: incumple la regla de HU-004 |
| Ventana de 64 días (el límite de iOS) | Con el aviso de reactivación serían 65, por encima del límite confirmado de 64, y no quedaría margen para otro tipo de aviso |
| Avisos remotos (*push*) desde un servidor | Exige backend, cuenta y datos de la persona; fuera del MVP (sin cuenta, datos solo en local) |
| `alarmClock` y alarmas exactas en Android | Exige un permiso especial que Android 14 niega por defecto y que Google Play reserva a relojes y calendarios; para un recordatorio amable no compensa |
| Sin aviso de reactivación | Quien deja de abrir la app se queda sin avisos a los 30 días, que es exactamente quien más los necesita |

## Consecuencias
- **Positivas:**
  - Funciona sin conexión y sin cuenta, y cumple "no avisar si ya cumplió" con la cancelación por identificador.
  - La lógica de qué avisar está en una función pura y probada; la parte de Expo solo programa y cancela.
  - Cancelar todo y reprogramar es simple y no deja avisos huérfanos.
- **Negativas y riesgos:**
  - Si la persona no abre la app en 30 días, los avisos se acaban; el aviso de reactivación lo mitiga solo en parte.
  - Cada recálculo reprograma hasta 31 avisos; es barato, pero hay que evitar recalcular en bucle.
  - En Android la entrega puede retrasarse por el ahorro de batería de algunos fabricantes: **no medido**.
  - Los modos de concentración o "no molestar" del teléfono pueden silenciar los avisos; no es controlable desde la app.
  - La importancia de un canal de Android ya creado no se puede subir desde la app.
  - Si se piden más de 64 avisos, iOS conserva 64 (no se anotó cuáles descarta). No afecta: la ventana usa como máximo 31 (30 diarios y el de reactivación).

## Verificación y supuestos
**Confirmado en el spike (iPhone):**
1. El límite de 64 avisos pendientes de iOS (prueba E). La ventana de 31 avisos queda muy por debajo.
2. Cancelar un aviso por su identificador quita exactamente uno (prueba F).
3. Versión de iOS y de Expo Go de la prueba: iOS 18.2 y Expo Go 58.0.0.

**Pendiente de verificar:**
1. **Android:** entrega, retraso, permiso (con el canal creado) y supervivencia a reinicios y cierres forzados. Sin dispositivo disponible.
2. **Compilación propia:** que los avisos locales se comporten igual fuera de Expo Go, antes de la beta.
3. **Una noche completa** (prueba I): que el aviso del día siguiente llegue a su hora. No se ha corrido.
