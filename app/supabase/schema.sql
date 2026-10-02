-- Run this in Supabase SQL Editor before turning on cloud mode.
create type public.class_type as enum ('RTU', 'Lab', 'Training');
create type public.task_priority as enum ('Low', 'Medium', 'High');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text,
  is_owner boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.approved_emails (
  email text primary key,
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.class_type_targets (
  user_id uuid not null references public.profiles(id) on delete cascade,
  class_type public.class_type not null,
  target numeric(5,1) not null default 75 check (target > 0 and target <= 100),
  primary key (user_id, class_type)
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  code text not null check (length(trim(code)) > 0),
  class_type public.class_type not null,
  attended integer not null check (attended >= 0),
  total integer not null check (total > 0),
  target numeric(5,1) not null default 75 check (target > 0 and target <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (attended <= total)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  note text not null default '',
  priority public.task_priority not null default 'Medium',
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reflections (
  user_id uuid not null references public.profiles(id) on delete cascade,
  entry_date date not null,
  content text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, entry_date)
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.approved_emails where lower(email) = lower(new.email)) then
    raise exception 'This email has not been approved for this private site.';
  end if;
  insert into public.profiles (id, email) values (new.id, lower(new.email));
  insert into public.class_type_targets (user_id, class_type, target)
  values (new.id, 'RTU', 75), (new.id, 'Lab', 75), (new.id, 'Training', 75);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.approved_emails enable row level security;
alter table public.class_type_targets enable row level security;
alter table public.courses enable row level security;
alter table public.tasks enable row level security;
alter table public.reflections enable row level security;

create policy "users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "users manage own targets" on public.class_type_targets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own courses" on public.courses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own tasks" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users manage own reflections" on public.reflections for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Service-role server actions insert approved emails and issue invitations. They never run in the browser.
-- Make yourself the owner after your first invited sign-in:
-- update public.profiles set is_owner = true where email = 'your-email@example.com';
