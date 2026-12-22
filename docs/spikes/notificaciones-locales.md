# Spike · Notificaciones locales (HU-004)

> Spike desechable. Objetivo: saber, con dispositivos reales, si los recordatorios locales de HU-004 son fiables con Expo SDK 58 antes de construirla. Código: `src/app/spike-notificaciones.tsx` (solo en desarrollo) y `src/dominio/ventana-recordatorios.ts` (este sí es definitivo).

## 1. Preguntas que debe responder
1. ¿Las notificaciones locales programadas funcionan en **Expo Go** o hace falta una compilación de desarrollo propia?
2. ¿Llegan **a la hora pedida**, con el teléfono bloqueado y con la app cerrada? ¿Con qué retraso?
3. ¿Qué pasa con el **límite de avisos pendientes** (iOS documenta 64) y cómo afecta a la ventana de días?
4. ¿Se puede **cancelar solo el aviso de hoy** cuando el usuario ya cumplió?
5. ¿En Android 13 o superior aparece el **aviso de permiso** sin crear antes un canal? (El código de HU-001 no crea canal.)

## 2. Lo que ya sabemos y lo que no

**Leído en el paquete `expo-notifications` instalado (SDK 58):**
- En **Expo Go para Android** las notificaciones *push* remotas no están disponibles desde el SDK 53, pero el propio paquete dice que **las locales siguen disponibles**. Al importar el módulo solo muestra un aviso en consola: "no está totalmente soportado en Expo Go".
- En Android, la entrega por defecto (`bestEffort`) usa una alarma exacta "si el sistema lo permite": **algunos fabricantes la retrasan varios minutos** para ahorrar batería. Sin el permiso de alarmas exactas, puede llegar más tarde.
- `delivery: 'alarmClock'` no se retrasa por ahorro de batería, pero muestra un icono de alarma en la barra de estado hasta que se entrega y **exige** el permiso `SCHEDULE_EXACT_ALARM` o `USE_EXACT_ALARM`. Android 14 o superior niega `SCHEDULE_EXACT_ALARM` por defecto en apps nuevas.
- El paquete ya declara `POST_NOTIFICATIONS` y `RECEIVE_BOOT_COMPLETED` en Android.
- Un aviso puede llevar un `identifier` propio: sirve para cancelarlo sin guardar nada.

**No lo sabemos (esto es lo que mide el spike):**
- Si el aviso de permiso de Android 13 o superior aparece sin canal previo.
- Qué ocurre exactamente al pasar de 64 avisos pendientes en iOS.
- Si los avisos sobreviven a reiniciar el teléfono y a cerrar la app a la fuerza en Android.
- Cuánto se retrasan en dispositivos reales.
- Si `USE_EXACT_ALARM` es aceptable para una app como Candil en Google Play (esa política suele reservarse a relojes, alarmas y calendarios): **hay que revisarla antes de declararlo**.

## 3. Cómo probarlo

**Entornos, de menor a mayor esfuerzo:**
| Entorno | Qué hace falta | Qué valida |
|---|---|---|
| Expo Go en tu teléfono | `npm start` y escanear el QR | Funcionamiento básico. **No es representativo** de la app final: la identidad de la app y sus permisos son los de Expo Go |
| Compilación de desarrollo en Android | Android Studio o `eas build --profile development` (cuenta de Expo) | Comportamiento real de la app, incluidos permisos propios |
| Compilación de desarrollo en iOS | `eas build` con una cuenta de desarrollador de Apple (99 USD al año). En Windows no se puede compilar con Xcode | Comportamiento real en iPhone |

Empieza con Expo Go. Si el resultado es bueno, se confirma con una compilación de desarrollo antes de la beta.

**Pasos** (en la app: pantalla de inicio → enlace "Spike de notificaciones (solo desarrollo)"):

| # | Prueba | Cómo | Resultado esperado |
|---|---|---|---|
| A | Estado | Botón 1 | Anota: Expo Go sí/no, sistema y versión, estado del permiso, alarmas exactas |
| B1 | Permiso sin canal (Android 13+) | Instala limpio, botón 3 | ¿Aparece el aviso del sistema? |
| B2 | Permiso con canal | Botón 2, luego botón 3 | ¿Aparece? |
| C1 | Entrega con la app abierta | Botón 4 | Llega a los 30 s (también queda en el registro) |
| C2 | Entrega con el teléfono bloqueado | Botón 4, bloquea la pantalla | Hora de llegada |
| C3 | Entrega con la app cerrada | Botón 4, cierra la app deslizándola | ¿Llega? |
| D1 | Fecha exacta, pantalla apagada | Botón 5, apaga la pantalla 2 min | Hora real frente a la pedida |
| D2 | Android con ahorro de batería | Activa el ahorro y repite D1 | Retraso |
| D3 | Android `alarmClock` | Botón 6 | ¿Llega a su hora? ¿Pidió permiso? |
| E | Límite de pendientes | Botones 7, 8 y 9, luego 11 | Pedidos 30, 64 y 70: ¿cuántos quedan pendientes? |
| F | Cancelar el de hoy | Botón 7, luego 10, luego 11 | Un aviso menos y el id de hoy ya no está |
| G | Reinicio (Android) | Botón 8, reinicia el teléfono, abre la app, botón 11 | ¿Siguen pendientes? |
| H | Cierre forzado (Android) | Botón 7, "Forzar detención" en Ajustes, botón 11 | ¿Siguen pendientes? |
| I | Una noche | Botón 7 (aviso de las 07:00 del día siguiente) | Hora real de llegada por la mañana |

## 4. Resultados (rellenar)
| Prueba | Android (modelo y versión) | iOS (modelo y versión) | Notas |
|---|---|---|---|
| A · Estado | | | |
| B1 · Permiso sin canal | | | |
| B2 · Permiso con canal | | | |
| C1 · App abierta | | | |
| C2 · Bloqueado | | | |
| C3 · App cerrada | | | |
| D1 · Fecha exacta | | | |
| D2 · Ahorro de batería | | — | |
| D3 · alarmClock | | — | |
| E · Pendientes con 30 / 64 / 70 | | | |
| F · Cancelar el de hoy | | | |
| G · Reinicio | | — | |
| H · Cierre forzado | | — | |
| I · Una noche | | | |

## 5. Estrategia de ventana de días (propuesta)

**Problema.** HU-004 dice "no hay recordatorio si ya cumplió el día". Un aviso diario repetido (un solo aviso pendiente) no se puede saltar un día. Pero iOS limita los avisos pendientes (documentado: 64).

**Propuesta:** avisos **individuales por día** con identificador `recordatorio-AAAA-MM-DD`, en una **ventana de 30 días** (la mitad del límite, con margen):
1. **Al abrir la app, al cumplir un día y al cambiar la hora o el ancla:** se recalcula la ventana con `planificarRecordatorios` (ya hecho y probado) y se reprograma.
2. **Al cumplir un día:** se cancela el aviso de ese día por su identificador.
3. **Hoy:** solo se programa si la hora del ancla aún no llegó.
4. **Si el usuario no abre la app en 30 días,** los avisos se acaban. Es un riesgo real: es justo el usuario que abandona. Opción a decidir: un último aviso de reactivación al terminar la ventana, con un texto sin culpa (el texto lo debes aprobar tú).

**Por qué 30 y no 64:** deja margen si más adelante se añade otro tipo de aviso, y un usuario que no abre la app en 30 días ya abandonó. Si el spike muestra que iOS y Android admiten más, se puede ampliar.

## 6. Decisiones que saldrán del spike
- ¿Alcanza con Expo Go para construir HU-004, o se trabaja con una compilación de desarrollo desde ya?
- ¿Qué retraso máximo es aceptable en Android? (Propuesta: unos 5 minutos con `bestEffort`; más que eso, se evalúa `alarmClock` o el permiso de alarmas exactas.)
- Tamaño de la ventana y si hay aviso de reactivación.
- Si `bestEffort` basta, no se pide ningún permiso de alarmas exactas. Si hace falta, revisar la política de Google Play antes de declarar el permiso.
- Si en Android 13 o superior hace falta un canal para ver el aviso de permiso, **arreglar `src/infraestructura/permiso-notificaciones.ts` de HU-001** (crear el canal antes de pedir el permiso).

## 7. Al terminar
Pasar los resultados a esta tabla, decidir las preguntas de la sección 6 en un ADR corto (`docs/adr/0002-recordatorios-locales.md`) y **eliminar** `src/app/spike-notificaciones.tsx` y el enlace de `src/app/index.tsx`.
