-- Local security test. Needs a stub `auth` schema (see auth_stub.sql); do NOT run on Supabase.
\set ON_ERROR_STOP on
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'invited@t.co'),
  ('aaaaaaaa-0000-4000-8000-000000000002', 'stranger@t.co'),
  ('aaaaaaaa-0000-4000-8000-000000000003', 'admin@t.co');
update public.profiles set role = 'admin' where email = 'admin@t.co';

create function public.expect(ok boolean, label text) returns void language plpgsql as $$
begin
  if ok is not true then raise exception 'FAIL: %', label; end if;
  raise notice 'pass: %', label;
end $$;

create function public.expect_denied(stmt text, label text) returns void language plpgsql as $$
begin
  begin execute stmt;
  exception when insufficient_privilege then raise notice 'pass: %', label; return;
  end;
  raise exception 'FAIL (was allowed): %', label;
end $$;

-- anonymous
set role anon; select set_config('test.uid', '', false);
select public.expect_denied('select * from public.invitations', 'anon cannot read invitations table');
select public.expect_denied('select * from public.rsvps', 'anon cannot read rsvps');
select public.expect((select count(*) from public.get_invitation_by_code('nope')) = 0, 'wrong code shows nothing');
select public.expect((select count(*) from public.get_invitation_by_code(' amore2027 ')) = 1, 'right code gives view access');
select public.expect_denied($q$select public.redeem_invite_code('AMORE2027')$q$, 'anon cannot redeem');

-- signed in but not invited
set role authenticated; select set_config('test.uid', 'aaaaaaaa-0000-4000-8000-000000000002', false);
select public.expect((select count(*) from public.invitations) = 0, 'uninvited sees no invitation');
select public.expect((select count(*) from public.rsvps) = 0, 'uninvited sees no rsvps');
select public.expect((select count(*) from public.invite_codes) = 0, 'uninvited cannot list codes');
select public.expect_denied($q$insert into public.rsvps (invitation_id,user_id,name,status) values ('00000000-0000-4000-8000-000000000001', auth.uid(), 'x','confirmed')$q$, 'uninvited cannot rsvp');

-- invited guest
select set_config('test.uid', 'aaaaaaaa-0000-4000-8000-000000000001', false);
select public.expect(public.redeem_invite_code('amore2027'), 'guest redeems code');
select public.expect((select count(*) from public.invitations) = 1, 'invited sees invitation');
insert into public.rsvps (invitation_id,user_id,name,status,guests) values ('00000000-0000-4000-8000-000000000001', auth.uid(), 'Invited','confirmed',2)
  on conflict (user_id) do update set guests = excluded.guests;
insert into public.rsvps (invitation_id,user_id,name,status,guests) values ('00000000-0000-4000-8000-000000000001', auth.uid(), 'Invited','confirmed',3)
  on conflict (user_id) do update set guests = excluded.guests;
select public.expect((select count(*) from public.rsvps) = 1 and (select guests from public.rsvps) = 3, 'guest sees and updates only own rsvp');
select public.expect_denied($q$update public.profiles set role = 'admin' where id = auth.uid()$q$, 'guest cannot promote self');
select public.expect_denied($q$insert into public.rsvps (invitation_id,user_id,name) values ('00000000-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-000000000002','spoof')$q$, 'cannot rsvp as someone else');
with u as (update public.invitations set published = false returning 1)
select public.expect((select count(*) from u) = 0, 'guest cannot unpublish');

-- admin
select set_config('test.uid', 'aaaaaaaa-0000-4000-8000-000000000003', false);
select public.expect((select count(*) from public.rsvps) = 8, 'admin sees all rsvps');
update public.invitations set published = false;

-- after unpublishing
select set_config('test.uid', 'aaaaaaaa-0000-4000-8000-000000000001', false);
select public.expect((select count(*) from public.invitations) = 0, 'unpublished hidden from guest');
select public.expect_denied($q$update public.rsvps set guests = 1$q$, 'no rsvp edits while unpublished');
set role anon;
select public.expect((select count(*) from public.get_invitation_by_code('AMORE2027')) = 0, 'unpublished hidden from code holders');
reset role;
