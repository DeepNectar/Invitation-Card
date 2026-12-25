-- Minimal stand-in for Supabase's auth schema, for plain local Postgres only.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create function auth.jwt() returns jsonb language sql stable security definer as
  $$ select jsonb_build_object('email', (select email from auth.users where id = auth.uid())) $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on all functions in schema auth to anon, authenticated;
-- Supabase grants broadly by default; mimic that so the revokes are really tested.
alter default privileges in schema public grant all on tables to anon, authenticated;
