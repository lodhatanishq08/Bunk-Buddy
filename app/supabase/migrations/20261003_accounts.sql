-- Apply in Supabase SQL Editor before deploying username login.
-- Works on a fresh project or after the original schema.sql. Keeps existing data.
begin;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text,
  is_owner boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists username text;
create unique index if not exists profiles_username_unique on public.profiles (username);
alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles add constraint profiles_username_format
  check (username is null or username ~ '^[a-z0-9][a-z0-9_]{2,29}$');
create table if not exists public.approved_emails (
  email text primary key,
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.approved_emails where lower(email) = lower(new.email)) then
    raise exception 'This email has not been approved for this private site.';
  end if;
  insert into public.profiles (id, email, username)
    values (new.id, lower(new.email), nullif(lower(trim(new.raw_user_meta_data->>'username')), ''));
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Keep username lookup aligned if an email is changed through Auth.
create or replace function public.sync_profile_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = lower(new.email) where id = new.id;
  return new;
end;
$$;
drop trigger if exists on_auth_email_changed on auth.users;
create trigger on_auth_email_changed after update of email on auth.users
  for each row execute function public.sync_profile_email();

-- Backfill already-created Auth accounts without assigning them another person's name.
insert into public.profiles (id, email)
  select id, lower(email) from auth.users where email is not null on conflict (id) do nothing;
alter table public.profiles enable row level security;
alter table public.approved_emails enable row level security;
drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "users update own profile" on public.profiles;
-- Users must never grant themselves owner access, rename themselves, or change email mappings.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
revoke all on public.approved_emails from anon, authenticated;
grant all on public.profiles, public.approved_emails to service_role;

create table if not exists public.login_attempts (
  bucket text primary key,
  started_at timestamptz not null,
  attempts integer not null
);
alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;
create or replace function public.allow_login_attempt(bucket text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare total integer;
begin
  delete from public.login_attempts where started_at < now() - interval '1 day';
  insert into public.login_attempts as a (bucket, started_at, attempts) values (allow_login_attempt.bucket, now(), 1)
  on conflict on constraint login_attempts_pkey do update set
    attempts = case when a.started_at < now() - interval '10 minutes' then 1 else a.attempts + 1 end,
    started_at = case when a.started_at < now() - interval '10 minutes' then now() else a.started_at end
  returning attempts into total;
  return total <= 10;
end;
$$;
revoke all on function public.allow_login_attempt(text) from public, anon, authenticated;
grant execute on function public.allow_login_attempt(text) to service_role;
commit;
