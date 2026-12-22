# Arquitectura · Candil

Modelo C4 en Mermaid. Mantén el MVP: nada de lo que esté en "Fuera del MVP" (audio, widget, comunidad, rankings, cuenta ni sincronización).

## Nivel 1 · Contexto

```mermaid
flowchart LR
  usuario([Daniela, usuaria principal]) -->|hace su sesion diaria| candil[Candil<br/>app movil]
  candil -->|recordatorio local| so[Sistema de notificaciones<br/>de Android e iOS]
  so -->|aviso a la hora del ancla| usuario
  candil -.->|eventos anonimos RT-01| eventos[(Funcion serverless + base de datos<br/>propuesta, ADR-0003)]
```

Daniela usa Candil en su teléfono, sin cuenta. La app programa los recordatorios en el sistema de notificaciones del dispositivo. El único sistema externo es el servicio que recibe los eventos anónimos de uso (RT-01), cuya definición está propuesta en `docs/adr/0003-registro-anonimo-de-uso.md` (una función serverless con una tabla) y por eso va punteado.

## Nivel 2 · Contenedores

```mermaid
flowchart LR
  usuario([Usuario]) --> app[App movil<br/>React Native con Expo y TypeScript]
  app --> dominio[Dominio<br/>habito, dias cumplidos, ciclo]
  app --> datos[(Almacenamiento local<br/>en el dispositivo)]
  app --> notif[Notificaciones locales]
  app -.-> telemetria[Registro anonimo RT-01]
  contenido[(Contenido de 66 dias<br/>incluido en la app)] --> app
```

- **App móvil:** única aplicación, en React Native con Expo y TypeScript (ADR-0001). Contiene la interfaz, los 3 niveles de sesión y el anillo de constancia.
- **Dominio:** reglas del hábito (día cumplido, ciclo de 66 días, progreso), separado del framework y de la interfaz, para probarlo con TDD.
- **Almacenamiento local y notificaciones locales:** guardan la configuración, los días cumplidos y las emociones solo en el dispositivo, y programan los recordatorios en el sistema operativo.
- **Contenido:** los textos de los 66 días van incluidos en la app (sin servidor de contenido).
- **Registro anónimo (RT-01):** envía, solo con consentimiento, una foto de uso con un ID anónimo (ADR-0003, propuesto); la jurisdicción y la redacción final del consentimiento siguen pendientes (ver `CONTEXT.md`).

No hay backend propio, ni login, ni sincronización en el MVP.
