# Servicio del registro anónimo de uso (RT-01)

Guía para publicar, probar y operar el servicio que recibe la **foto de uso** anónima de Candil. Decisión: `docs/adr/0003-registro-anonimo-de-uso.md`. Contrato: `specs/RT-01/spec.md`, sección 4b.

> **Qué está probado y qué no.** El validador (`supabase/functions/_shared/validar-foto.ts`) tiene 83 tests con Jest. La migración SQL se probó contra un Postgres real que corre dentro de Node (PGlite): ver `supabase/probar-migracion.mjs`. **La función de Deno y el despliegue en Supabase no se han ejecutado todavía**: lo comprobarás con los pasos 5 y 6.

## 1. Qué hay en el repositorio
| Archivo | Para qué |
|---|---|
| `supabase/migrations/20261222000000_uso_anonimo.sql` | La tabla `uso_anonimo`, sus restricciones, los permisos y la función `registrar_uso` |
| `supabase/functions/registrar-uso/index.ts` | La función serverless (Deno) que recibe el `POST` |
| `supabase/functions/_shared/validar-foto.ts` | La validación estricta de la foto (sin dependencias; la usan la función y los tests) |
| `supabase/probar-migracion.mjs` | Prueba la migración contra Postgres sin Docker |
| `scripts/calcular-metricas.mjs` | Calcula las métricas de la beta sobre las fotos exportadas |
| `docs/servicio/ejemplo-fotos.json` | Fotos de ejemplo para probar el cálculo |

## 2. Antes de empezar
- Crear la **cuenta** y un **proyecto** en Supabase. Ahí eliges la **región**: depende de la asesoría jurídica (si queda fuera de Colombia, el consentimiento debe mencionar la transferencia internacional; ver el ADR).
- Instalar el **CLI de Supabase** y entrar con `supabase login`.
- Anotar la **referencia del proyecto** (`<REF>`, aparece en la dirección del panel).

## 3. Publicar la base de datos
Desde la raíz del repositorio:

```
supabase init          # solo la primera vez, si no existe supabase/config.toml
supabase link --project-ref <REF>
supabase db push       # aplica supabase/migrations/20261222000000_uso_anonimo.sql
```

Comprueba en el panel (Table editor) que existe `uso_anonimo` con la seguridad por filas activada y **sin políticas**.

## 4. Publicar la función
```
supabase functions deploy registrar-uso --no-verify-jwt
```
`--no-verify-jwt` es necesario: la app no tiene cuenta ni sesión, así que no manda ninguna clave. La protección está en la validación estricta y en que la tabla solo la toca esta función con la clave de servicio, que Supabase ya le pasa (`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`); no hay que configurar secretos.

La dirección del servicio queda así:

```
https://<REF>.supabase.co/functions/v1/registrar-uso
```

## 5. Probar con `curl`
Las fechas deben ser reales y no futuras; estos comandos usan la de hoy (en UTC). En Windows usa Git Bash o WSL.

```
URL=https://<REF>.supabase.co/functions/v1/registrar-uso
HOY=$(date -u +%F)
ID=3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c

# 1) Foto válida: debe responder 204
curl -i -X POST "$URL" -H 'Content-Type: application/json' \
  -d "{\"id\":\"$ID\",\"onboarding\":\"$HOY\",\"dias\":[{\"fecha\":\"$HOY\",\"nivel\":\"1 minuto\"}],\"version\":\"1.0.0\"}"

# 2) Reenviarla no duplica nada: otra vez 204 y sigue habiendo una sola fila

# 3) Con un campo sensible: debe responder 400 {"error":"CAMPO_NO_PERMITIDO"}
curl -i -X POST "$URL" -H 'Content-Type: application/json' \
  -d "{\"id\":\"$ID\",\"onboarding\":\"$HOY\",\"dias\":[],\"version\":\"1.0.0\",\"disciplina\":\"Oración guiada\"}"

# 4) Un ID inválido: 400 {"error":"ID_INVALIDO"}
curl -i -X POST "$URL" -H 'Content-Type: application/json' \
  -d "{\"id\":\"abc\",\"onboarding\":\"$HOY\",\"dias\":[],\"version\":\"1.0.0\"}"

# 5) Un método que no es POST: 405
curl -i "$URL"

# 6) Un cuerpo que no es JSON: 400 {"error":"FORMA_INVALIDA"}
curl -i -X POST "$URL" -d 'no soy json'
```

Con esa foto de prueba debe aparecer **una sola fila** en `uso_anonimo`. Bórrala al terminar (paso 8).

Después, la prueba de punta a punta: pon la dirección en `.env` (`EXPO_PUBLIC_USO_ANONIMO_URL=https://<REF>.supabase.co/functions/v1/registrar-uso`), reinicia la app (`npx expo start -c`), acepta "Sí, ayudar" y comprueba que aparece una fila con tu ID (el que ves y puedes copiar en Ajustes).

## 6. Si algo falla
- **401** al llamar: falta `--no-verify-jwt` en el despliegue.
- **500 `NO_SE_PUDO_GUARDAR`:** mira los registros de la función en el panel (solo muestran el código del error). Lo más probable es que no se aplicó la migración o falta el permiso de `service_role`.
- **400 `FECHA_FUERA_DE_RANGO`** al probar desde el teléfono: la fecha del teléfono está adelantada. El servicio rechaza fechas futuras a propósito; la app no lo muestra.

## 7. Exportar las fotos y calcular las métricas
En el editor SQL del panel:

```sql
select coalesce(json_agg(json_build_object(
  'id', id, 'onboarding', onboarding, 'dias', dias, 'version', version
)), '[]'::json) as fotos
from public.uso_anonimo;
```

Guarda el resultado (la lista JSON) como `fotos.json` y corre:

```
npm run metricas -- fotos.json --hoy 2027-03-09
```

Imprime la constancia de 9 semanas y la recuperación en 2 días, con la meta del PRD. Ojo: solo cubren a quienes aceptaron compartir su uso, que suelen ser más constantes que el resto. Con `docs/servicio/ejemplo-fotos.json` puedes ver el formato.

## 8. Borrar los datos de una persona
La persona puede copiar su ID anónimo en Ajustes y pedir que se borre lo suyo. Con ese ID:

```sql
delete from public.uso_anonimo where id = '<ID DE LA PERSONA>';
```

Si deja de compartir en Ajustes, deja de enviar, pero **lo ya enviado queda** hasta que se borre así o se cumpla el plazo de retención que se defina.

## 9. Endurecer antes de abrir la beta
Pendiente de decidir; ninguna de estas cosas está hecha:
- **Límite de peticiones:** la función no limita cuántas veces llama una dirección. Antes de una beta abierta conviene poner un límite (por ejemplo con un servicio delante de la función) para que nadie la sature ni falsee métricas.
- **Registros de la plataforma:** el servicio de despliegue puede guardar metadatos de las peticiones (como la IP) por su cuenta. Revisar su retención y declararlo en la política de privacidad.
- **Retención de datos:** definir cuánto tiempo se conservan las fotos tras el fin de la beta.
- **Copias de seguridad y accesos:** quién puede entrar al panel y con qué doble factor.
- **Puntos jurídicos:** responsable del tratamiento, política de privacidad, registro de la base de datos y transferencia internacional (ver el ADR-0003).

## 10. Probar la migración sin desplegar
```
npm install --no-save @electric-sql/pglite
node supabase/probar-migracion.mjs supabase/migrations/20261222000000_uso_anonimo.sql
```
Ejecuta la migración en un Postgres de verdad, dentro de Node, y comprueba: que reenviar una foto la reemplaza, las restricciones y que solo `service_role` puede tocar la tabla. Si cambias la migración, vuelve a correrlo.
