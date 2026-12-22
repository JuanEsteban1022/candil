// Prueba la migración de RT-01 contra un Postgres real que corre dentro de Node (PGlite), sin Docker.
// Comprueba que reenviar una foto la reemplaza, las restricciones, y que solo service_role puede
// tocar la tabla (los roles anon y authenticated no).
//
// Uso (instala PGlite sin guardarlo en package.json):
//   npm install --no-save @electric-sql/pglite
//   node supabase/probar-migracion.mjs supabase/migrations/20261222000000_uso_anonimo.sql
// Devuelve error si alguna comprobación falla.

import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

const sql = readFileSync(process.argv[2], 'utf8');
const db = new PGlite();
// Los roles que Supabase ya trae
await db.exec('create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;');
await db.exec(sql);

const ok = (n, c) => {
  console.log((c ? 'OK   ' : 'FALLA') + ' ' + n);
  if (!c) process.exitCode = 1;
};

const ID = '3f2b8a40-5c1d-4e7a-9b6c-1d2e3f4a5b6c';
const DIAS = JSON.stringify([{ fecha: '2027-01-05', nivel: '1 minuto' }]);

// Como el servicio: ejecuta la función
await db.query('select public.registrar_uso($1::uuid, $2::date, $3::jsonb, $4)', [ID, '2027-01-04', DIAS, '1.0.0']);
let f = (await db.query('select * from public.uso_anonimo')).rows;
ok('inserta una foto', f.length === 1 && f[0].version === '1.0.0');
const creado = f[0].creado.getTime();

await new Promise((r) => setTimeout(r, 20));
await db.query('select public.registrar_uso($1::uuid, $2::date, $3::jsonb, $4)', [ID, '2027-01-04', JSON.stringify([{ fecha: '2027-01-05', nivel: '1 minuto' }, { fecha: '2027-01-06', nivel: '5 minutos' }]), '1.0.1']);
f = (await db.query('select * from public.uso_anonimo')).rows;
ok('reenviar reemplaza (idempotente, una sola fila)', f.length === 1 && f[0].dias.length === 2 && f[0].version === '1.0.1');
ok('conserva la fecha de creación', f[0].creado.getTime() === creado);
ok('renueva la fecha de actualización', f[0].actualizado.getTime() > creado);

// Restricciones
const falla = async (n, consulta, params) => { try { await db.query(consulta, params); ok(n, false); } catch { ok(n, true); } };
await falla('rechaza dias que no es una lista', 'insert into public.uso_anonimo (id, onboarding, dias, version) values (gen_random_uuid(), $1, $2::jsonb, $3)', ['2027-01-04', '{"a":1}', '1']);
await falla('rechaza version vacía', 'insert into public.uso_anonimo (id, onboarding, dias, version) values (gen_random_uuid(), $1, $2::jsonb, $3)', ['2027-01-04', '[]', '']);
await falla('rechaza version de más de 32', 'insert into public.uso_anonimo (id, onboarding, dias, version) values (gen_random_uuid(), $1, $2::jsonb, $3)', ['2027-01-04', '[]', 'a'.repeat(33)]);
const mil1 = JSON.stringify(Array.from({ length: 1001 }, (_, i) => ({ fecha: '2027-01-05', nivel: '1 minuto', i })));
await falla('rechaza más de 1000 días', 'insert into public.uso_anonimo (id, onboarding, dias, version) values (gen_random_uuid(), $1, $2::jsonb, $3)', ['2027-01-04', mil1, '1']);
await falla('rechaza una fecha de onboarding inexistente', 'insert into public.uso_anonimo (id, onboarding, dias, version) values (gen_random_uuid(), $1, $2::jsonb, $3)', ['2027-02-30', '[]', '1']);

// Permisos: las claves públicas no pueden tocar nada
for (const rol of ['anon', 'authenticated']) {
  await db.exec(`set role ${rol}`);
  await falla(`${rol} no puede leer la tabla`, 'select * from public.uso_anonimo', []);
  await falla(`${rol} no puede escribir en la tabla`, "insert into public.uso_anonimo (id, onboarding, version) values (gen_random_uuid(), '2027-01-04', '1')", []);
  await falla(`${rol} no puede ejecutar registrar_uso`, 'select public.registrar_uso($1::uuid, $2::date, $3::jsonb, $4)', [ID, '2027-01-04', '[]', '1']);
  await db.exec('reset role');
}
await db.exec('set role service_role');
const r = await db.query('select public.registrar_uso($1::uuid, $2::date, $3::jsonb, $4)', ['9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d', '2027-01-04', '[]', '1']);
ok('service_role sí puede ejecutar registrar_uso', r.rows.length === 1);
await db.exec('reset role');

// Borrado por ID y exportación
await db.query('delete from public.uso_anonimo where id = $1', [ID]);
ok('se puede borrar por ID', (await db.query('select count(*)::int n from public.uso_anonimo')).rows[0].n === 1);
const exp = (await db.query("select coalesce(json_agg(json_build_object('id', id, 'onboarding', onboarding, 'dias', dias, 'version', version)), '[]'::json) as fotos from public.uso_anonimo")).rows[0].fotos;
ok('la exportación devuelve una lista con id, onboarding, dias y version', Array.isArray(exp) && exp.length === 1 && Object.keys(exp[0]).sort().join() === 'dias,id,onboarding,version');
console.log('onboarding exportado como:', JSON.stringify(exp[0].onboarding));
