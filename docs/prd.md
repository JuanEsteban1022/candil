# PRD · Candil

## 1. Visión
Que la fe cotidiana se sostenga por gracia y diseño simple, no por culpa ni fuerza de voluntad: convertir la disciplina espiritual en un hábito natural para cualquier persona con una vida ocupada.

## 2. Problema
Los cristianos que quieren cultivar una vida devocional constante abandonan sus hábitos en pocos días. Los planes actuales exigen mucha fuerza de voluntad, son rígidos ante los imprevistos y usan rachas estrictas que generan culpa al fallar un solo día.

Hoy usan apps de contenido bíblico (como YouVersion), devocionales en papel o alarmas en el celular. El patrón de abandono se repite:

1. Una semana caótica les hace saltarse varios días.
2. Se acumulan días atrasados y se rompe la racha.
3. La culpa y la pereza de "ponerse al día" los paralizan.
4. Silencian las notificaciones, desinstalan la app o dejan el libro en la mesa de noche.

El problema no es la falta de contenido espiritual, sino la fricción y la culpa.

## 3. Usuarios
Perfil principal para el MVP (un solo perfil).

| Perfil | Objetivo | Dolor |
|---|---|---|
| **Daniela**, 29 años, analista de operaciones, con un horario laboral exigente y cambiante, a tiempo completo. Sale de casa a las 7:00 a. m. y vuelve cerca de las 7:30 p. m. Su único momento tranquilo antes de las notificaciones es mientras prepara su primer café. | Sostener un encuentro diario y real con Dios (oración breve o lectura de un Salmo) al menos 4 o 5 días por semana, sin importar cuán caótica sea su agenda. Anclaje previsto: "Después de preparar el café, abro Candil". | Este año empezó tres planes devocionales en YouVersion. En el último, una semana de cierres de mes la dejó sin leer de miércoles a viernes: vio 3 días atrasados y la racha en cero el sábado. Sintió tanta culpa y pereza de ponerse al día que silenció las notificaciones y dejó de abrir la app. |

El rango del usuario principal es profesional o universitario cristiano de 25 a 35 años, con trabajo o estudio de tiempo completo y alta carga diaria.

## 4. Métricas de éxito
| Métrica | Valor objetivo | Cómo se mide |
|---|---|---|
| Constancia en el ciclo (principal) | 45 % de los usuarios que completan el onboarding cumple al menos 4 días en cada una de las 9 semanas completas posteriores al onboarding | Proporción de usuarios con al menos 4 días cumplidos en cada una de esas 9 semanas completas, sobre quienes completan el onboarding. Un día cuenta con cualquiera de los 3 niveles. *Método de registro: la foto de uso de RT-01 (ADR-0003).* |
| Recuperación tras un fallo (secundaria) | 70 % retoma en menos de 48 horas después de fallar un día, sin abandonar por culpa | Proporción de fallos tras los cuales el usuario registra un día cumplido antes de 48 horas. *Método de registro: la foto de uso de RT-01 (ADR-0003).* |

## 5. Alcance del MVP
Clasificación MoSCoW. El MVP son los **Must** y cubre el flujo principal de punta a punta: configurar → recibir el recordatorio → hacer la sesión → cerrar con una emoción → ver el progreso.

| Funcionalidad | Prioridad | Historia |
|---|---|---|
| Onboarding: elegir la disciplina habitual (oración guiada o Salmo), definir el ancla ("Después de X, abro Candil") y la hora | Must | HU-001 |
| Sesión diaria con 3 niveles (15 s / 1 min / 5 min), solo texto, con contenido para los 66 días | Must | HU-002 |
| Micro-cierre emocional: un toque al terminar (En paz / Agradecido / Fortalecido) | Must | HU-003 |
| Recordatorio contextual vinculado a la hora del ancla | Must | HU-004 |
| Anillo de constancia sobre 66 días, con mensaje de gracia tras un fallo (sin rachas punitivas ni días atrasados) | Must | HU-005 |
| Registro anónimo de uso para medir las métricas de la sección 4 | Must (requisito transversal RT-01) | — |
| Ajustar hora, ancla o nivel por defecto | Should | — |
| Hacer hoy la otra disciplina con un toque y cambiar la habitual en Ajustes | Should | HU-007 |
| Historial o calendario de días cumplidos | Should | — |
| Cierre del ciclo de 66 días: pantalla final y opción de reiniciar (la disciplina ya se puede cambiar en Ajustes, HU-007) | Should | — |
| Audio en la oración guiada | Could (v2) | — |
| Nota o reflexión escrita tras la sesión | Could | — |

### Requisito transversal RT-01 · Registro anónimo de uso
Sin él no se pueden validar las métricas (45 % y 70 %). Envía solo eventos básicos de uso y retención (onboarding completado, día cumplido y nivel, fallo y retorno) con un ID anónimo generado en el dispositivo. No incluye datos personales, creencias ni el estado emocional del micro-cierre, que se queda solo en el dispositivo. No hay creación de cuenta. Sus criterios se especifican en la fase 3 (spec y arquitectura).

### Decisiones del MVP
- **Oración guiada:** solo texto breve estructurado en los 3 niveles. Sin audio.
- **Datos:** se guardan solo en el dispositivo, sin login ni cuenta, para tener fricción cero en el onboarding.
- **Disciplina:** una habitual a la vez (se elige en el onboarding y se cambia en Ajustes). Un día cualquiera se puede hacer la otra con un toque, sin cambiar la habitual (HU-007).
- **Ciclo:** se completa al sumar 66 días cumplidos (no 66 días calendario). La métrica se mide sobre los primeros 66 días calendario desde el onboarding.
- **Día:** cambia a las 00:00 hora local y pertenece a la fecha en que se toca "Terminé".
- **Micro-cierre emocional:** opcional; omitirlo no quita el día cumplido.
- **Ancla:** lista cerrada de sugerencias ("Después de preparar el café", "Después de lavarme los dientes", "Antes de salir de casa", "Antes de dormir") más "Otro..." con texto libre.

### Dependencia previa a la construcción
- **Contenido de los 66 días:** es un bloqueo antes de construir la sesión diaria (HU-002). Para validar el MVP se usarán textos breves de dominio público (Salmos) y oraciones guiadas originales estructuradas en los 3 niveles. Falta definir el volumen exacto y quién lo escribe.

## 6. Fuera del MVP
- **Audio en la oración guiada:** encarece la producción y no es necesario para validar el hábito (Could en v2).
- **Widget en pantalla de bloqueo:** depende del stack nativo y no bloquea la validación de los 66 días (Won't por ahora, Could en v2).
- **Comunidad, feed o chat:** Candil no es una red social cristiana (ver "Qué NO es" en la ficha).
- **Rankings, medallas competitivas y castigos por perder un día:** contradice el enfoque de gracia sin culpa.
- **Varias disciplinas activas a la vez y planes largos:** dispersan al usuario y suben la fricción; el MVP tiene una disciplina habitual, y la otra es solo una elección de un día, nunca un plan paralelo.
- **Cuenta, login y sincronización entre dispositivos:** el MVP guarda los datos solo en local.

## 7. Supuestos y riesgos
| Supuesto o riesgo | Impacto | Cómo validarlo o mitigarlo |
|---|---|---|
| Una disciplina habitual anclada a una rutina basta para sostener el hábito, y los usuarios aceptan una habitual con la otra a un toque cuando el ánimo del día lo pide | Alto: es el núcleo del producto | Medir la métrica principal en el MVP; revisar con entrevistas a los primeros usuarios. Como RT-01 no envía la disciplina, cuántas veces eligen la otra solo se sabe preguntando |
| El ciclo de 66 días sin rachas punitivas retiene más que las rachas; algunos usuarios podrían querer una racha visible | Alto | Comparar la retención con la meta del 45 %; preguntar a quienes abandonan |
| Un día de 15 segundos construye hábito real y no solo cumple la métrica | Medio: la métrica podría cumplirse sin valor real | Revisar la distribución de niveles usados; entrevistas |
| **Contenido de los 66 días:** son 396 piezas de texto (66 días × 3 niveles × 2 disciplinas) y su autor aún no está definido | Alto: bloquea HU-002 | Definir autor y plazo antes de la fase 4; empezar con Salmos de dominio público y oraciones originales |
| **Métrica principal estricta:** se exige al menos 4 días cumplidos en cada una de las 9 semanas completas posteriores al onboarding, así que una sola semana floja deja fuera al usuario | Medio: el 45 % puede ser difícil de alcanzar | Decisión tomada. Revisar la meta con datos reales de los primeros usuarios |
| **Definición ambigua de la métrica secundaria:** "retoma en menos de 48 horas tras fallar un día" no dice desde cuándo se cuentan las 48 h ni qué pasa con quien no vuelve | Alto | Decisión tomada (RT-01, ADR-0003): un fallo empieza en el primer día sin cumplir tras el onboarding o tras un día cumplido; retoma = día cumplido en D+1 o D+2; solo cuentan los fallos con la ventana cerrada |
| **Ciclo y métrica con ventanas distintas:** el anillo cierra a los 66 días cumplidos, pero la métrica mira 66 días calendario. A 4 de 7 días, el anillo estaría cerca del 58 % al cabo de los 66 días calendario | Medio: puede confundir al usuario y al análisis | Mostrar el anillo sin plazo y medir aparte. Revisar tras los primeros usuarios |
| **Datos sensibles:** la disciplina elegida y las emociones revelan información de creencias religiosas. RT-01 envía eventos con un ID anónimo | Alto: privacidad y normativa de protección de datos | Decisión tomada: la emoción se queda solo en local y RT-01 no envía datos sensibles ni creencias. Decisión tomada (RT-01, ADR-0003): jurisdicción Colombia (Ley 1581 de 2012), consentimiento opt-in y la disciplina elegida no se envía. Pendiente: responsable del tratamiento y política de privacidad, con asesoría jurídica |
| **Datos solo en el dispositivo:** si el usuario cambia de teléfono o reinstala, pierde su ciclo y su ID anónimo, lo que distorsiona las métricas | Medio | Aceptado en el MVP; documentar el riesgo y medir bajas por reinstalación en la fase 3 |
| **Recordatorios locales:** su fiabilidad depende de la plataforma (en una PWA, sobre todo en iOS, puede ser limitada) | Alto: HU-004 depende de ello | Decidir el stack en la fase 3 sabiendo esta restricción (ADR-0001) |
| El botón "Terminé" permite contar un día sin leer | Bajo: es un hábito de confianza | Aceptado en el MVP; no se añade tiempo mínimo |
| Aún no se ha definido dónde se pide el permiso de notificaciones (HU-001 o HU-004) | Medio | Decidir en la fase 3 al especificar el onboarding |
