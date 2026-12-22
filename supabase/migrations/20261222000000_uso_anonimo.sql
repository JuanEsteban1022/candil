-- RT-01 · Registro anónimo de uso (docs/adr/0003-registro-anonimo-de-uso.md,
-- specs/RT-01/spec.md sección 4b).
--
-- Una fila por ID anónimo con la "foto de uso": la fecha de onboarding y los días cumplidos con su
-- nivel. NO se debe añadir ninguna columna con datos personales ni sensibles (disciplina, ancla,
-- hora, emoción, nombre, correo, IP...). La función de borde ya rechaza esos campos; esta tabla
-- tampoco tiene dónde guardarlos.

create table public.uso_anonimo (
  id uuid primary key,
  onboarding date not null,
  dias jsonb not null default '[]'::jsonb,
  version text not null,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  constraint uso_anonimo_dias_es_una_lista check (jsonb_typeof(dias) = 'array'),
  constraint uso_anonimo_dias_maximo check (jsonb_array_length(dias) <= 1000),
  constraint uso_anonimo_version_corta check (char_length(version) between 1 and 32)
);

comment on table public.uso_anonimo is
  'Foto de uso anónima de Candil (RT-01). Sin datos personales ni sensibles.';

-- Solo el servicio (clave de servicio) puede tocar la tabla: con la seguridad por filas activada y
-- sin ninguna política, las claves públicas no pueden leerla ni escribirla.
alter table public.uso_anonimo enable row level security;
revoke all on table public.uso_anonimo from anon, authenticated;
grant select, insert, update, delete on table public.uso_anonimo to service_role;

-- Guarda la foto o reemplaza la que ya había con ese ID (idempotente). Conserva la fecha de
-- creación y renueva la de actualización.
create or replace function public.registrar_uso(
  p_id uuid,
  p_onboarding date,
  p_dias jsonb,
  p_version text
) returns void
language sql
security invoker
set search_path = public
as $$
  insert into public.uso_anonimo (id, onboarding, dias, version)
  values (p_id, p_onboarding, p_dias, p_version)
  on conflict (id) do update
    set onboarding = excluded.onboarding,
        dias = excluded.dias,
        version = excluded.version,
        actualizado = now();
$$;

revoke all on function public.registrar_uso(uuid, date, jsonb, text) from public, anon, authenticated;
grant execute on function public.registrar_uso(uuid, date, jsonb, text) to service_role;
