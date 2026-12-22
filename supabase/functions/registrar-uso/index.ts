// Función serverless de RT-01 (Supabase Edge Function, Deno): recibe la foto de uso anónima de la
// app, la valida de forma estricta y la guarda o reemplaza por ID.
// Contrato: specs/RT-01/spec.md, sección 4b. Despliegue: docs/servicio/uso-anonimo.md.
//
// Se despliega sin verificación de JWT (la app no tiene sesión ni cuenta): la protección está en
// la validación estricta y en que la tabla solo la toca esta función con la clave de servicio.
// No registra nada del cuerpo, de la IP ni de los encabezados.

import { createClient } from 'jsr:@supabase/supabase-js@2';

import { TAMANO_MAXIMO_BYTES, validarFotoDeUso } from '../_shared/validar-foto.ts';

function responder(estado: number, cuerpo?: Record<string, string>): Response {
  return new Response(cuerpo ? JSON.stringify(cuerpo) : null, {
    status: estado,
    headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined,
  });
}

Deno.serve(async (peticion: Request): Promise<Response> => {
  if (peticion.method !== 'POST') {
    return responder(405);
  }

  const declarado = Number(peticion.headers.get('content-length') ?? '0');
  if (declarado > TAMANO_MAXIMO_BYTES) {
    return responder(413);
  }
  const texto = await peticion.text();
  if (new TextEncoder().encode(texto).length > TAMANO_MAXIMO_BYTES) {
    return responder(413);
  }

  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return responder(400, { error: 'FORMA_INVALIDA' });
  }

  const hoyEnUtc = new Date().toISOString().slice(0, 10);
  const resultado = validarFotoDeUso(datos, hoyEnUtc);
  if (!resultado.ok) {
    return responder(400, { error: resultado.codigo });
  }

  const cliente = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    { auth: { persistSession: false } },
  );
  const { error } = await cliente.rpc('registrar_uso', {
    p_id: resultado.foto.id,
    p_onboarding: resultado.foto.onboarding,
    p_dias: resultado.foto.dias,
    p_version: resultado.foto.version,
  });
  if (error) {
    // Solo el código del error: nunca el detalle ni la foto.
    console.error('registrar_uso falló', error.code);
    return responder(500, { error: 'NO_SE_PUDO_GUARDAR' });
  }
  return responder(204);
});
