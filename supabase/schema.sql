-- Run once in the Supabase SQL editor, then run seed.sql.

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  content jsonb not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.invite_codes (
  code text primary key check (code = upper(code)),
  invitation_id uuid not null references public.invitations on delete cascade,
  max_uses int,
  uses int not null default 0,
  expires_at timestamptz
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  role text not null default 'guest' check (role in ('guest', 'admin')),
  invitation_id uuid references public.invitations on delete set null,
  created_at timestamptz not null default now()
);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations on delete cascade,
  user_id uuid unique references auth.users on delete cascade, -- null = added by hand
  name text not null check (char_length(name) between 1 and 120),
  email text,
  status text not null default 'pending' check (status in ('confirmed', 'declined', 'pending')),
  guests int not null default 1 check (guests between 0 and 10),
  meal text check (char_length(meal) <= 80),
  message text check (char_length(message) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helpers (security definer so policies don't recurse) ---------------------

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function public.my_invitation() returns uuid
language sql stable security definer set search_path = '' as $$
  select invitation_id from public.profiles where id = auth.uid();
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create function public.stamp_rsvp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.user_id is not null and new.user_id = auth.uid() then
    new.email := auth.jwt() ->> 'email';
  end if;
  return new;
end $$;

create trigger rsvps_stamp before insert or update on public.rsvps
for each row execute function public.stamp_rsvp();

-- Invitation codes ----------------------------------------------------------

create function public.check_invite_code(p_code text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.invite_codes
    where code = upper(trim(p_code)) and (expires_at is null or expires_at > now())
  );
$$;

-- View-only access for someone holding a code, without an account.
create function public.get_invitation_by_code(p_code text)
returns table (id uuid, content jsonb)
language sql stable security definer set search_path = '' as $$
  select i.id, i.content
  from public.invite_codes c
  join public.invitations i on i.id = c.invitation_id
  where c.code = upper(trim(p_code))
    and (c.expires_at is null or c.expires_at > now())
    and i.published;
$$;

create function public.redeem_invite_code(p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  c public.invite_codes;
begin
  if auth.uid() is null then return false; end if;

  select * into c from public.invite_codes where code = upper(trim(p_code)) for update;
  if not found or (c.expires_at is not null and c.expires_at <= now()) then return false; end if;

  if exists (select 1 from public.profiles where id = auth.uid() and invitation_id = c.invitation_id) then
    return true;
  end if;
  if c.max_uses is not null and c.uses >= c.max_uses then return false; end if;

  update public.profiles set invitation_id = c.invitation_id where id = auth.uid();
  if not found then return false; end if;
  update public.invite_codes set uses = uses + 1 where code = c.code;
  return true;
end $$;

-- Privileges: start from nothing, grant only what the app uses ---------------

revoke all on public.invitations, public.invite_codes, public.profiles, public.rsvps from anon, authenticated;

grant select on public.invitations to authenticated;
grant update (published, content) on public.invitations to authenticated;
grant select, insert, update, delete on public.invite_codes to authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated; -- never role or invitation_id
grant select, delete on public.rsvps to authenticated;
grant insert (invitation_id, user_id, name, email, status, guests, meal, message) on public.rsvps to authenticated;
grant update (invitation_id, user_id, name, email, status, guests, meal, message) on public.rsvps to authenticated;

revoke execute on function public.redeem_invite_code(text) from public, anon;
grant execute on function public.redeem_invite_code(text) to authenticated;
grant execute on function public.check_invite_code(text), public.get_invitation_by_code(text) to anon, authenticated;

-- Row-level security ----------------------------------------------------------

alter table public.invitations enable row level security;
alter table public.invite_codes enable row level security;
alter table public.profiles enable row level security;
alter table public.rsvps enable row level security;

create policy "invited read published" on public.invitations for select to authenticated
  using (public.is_admin() or (published and id = public.my_invitation()));
create policy "admin updates" on public.invitations for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "admin manages codes" on public.invite_codes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "read own profile" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "edit own name" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "read own rsvp" on public.rsvps for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
-- The subquery runs under RLS, so it only matches a published invitation
-- the caller was invited to.
create policy "invited insert own rsvp" on public.rsvps for insert to authenticated
  with check (
    user_id = auth.uid()
    and invitation_id = public.my_invitation()
    and exists (select 1 from public.invitations i where i.id = invitation_id)
  );
create policy "invited update own rsvp" on public.rsvps for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and invitation_id = public.my_invitation()
    and exists (select 1 from public.invitations i where i.id = invitation_id)
  );
create policy "admin deletes rsvps" on public.rsvps for delete to authenticated
  using (public.is_admin());

-- Make yourself an admin after signing up:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
