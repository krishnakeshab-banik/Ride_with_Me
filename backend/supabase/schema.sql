-- Ride With Me schema for Supabase Postgres.
-- Run this in the Supabase SQL editor if the tables are not created yet.
-- The API uses these tables automatically once they exist. Until then it
-- persists the same records in the private Storage bucket `ride-with-me`.

create table if not exists public.profiles (
  id uuid primary key,
  phone text,
  first_name text not null default '',
  last_name text not null default '',
  photo_data_url text,
  community text not null default 'general',
  university_name text,
  degree_label text,
  programme_label text,
  academic_year text,
  email text not null default '',
  email_verified boolean not null default false,
  onboarding_complete boolean not null default false,
  about text not null default '',
  preferences jsonb not null default '{}'::jsonb,
  locations jsonb not null default '[]'::jsonb,
  location_enabled boolean not null default false,
  notifications_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.travel_requests (
  id uuid primary key,
  user_id uuid not null,
  name text not null,
  photo_data_url text,
  community text not null,
  university_name text,
  email_verified boolean not null default false,
  programme_label text,
  academic_year text,
  phone text,
  pickup text not null,
  destination text not null,
  date text not null,
  departure text not null,
  flexibility_minutes integer not null default 15,
  seats integer not null default 1,
  transport text,
  created_at bigint not null
);

create table if not exists public.match_searches (
  id uuid primary key,
  user_id uuid not null,
  request_id uuid not null,
  status text not null,
  radius_km numeric not null,
  started_at bigint not null,
  stage_started_at bigint not null,
  expires_at bigint not null,
  candidates jsonb not null default '[]'::jsonb,
  message text not null default ''
);

create table if not exists public.invitations (
  id uuid primary key,
  from_user_id uuid not null,
  to_user_id uuid not null,
  to_request_id uuid not null,
  from_request_id uuid not null,
  status text not null,
  created_at bigint not null,
  responded_at bigint
);

create table if not exists public.travel_groups (
  id uuid primary key,
  name text not null,
  host_user_id uuid not null,
  status text not null,
  pickup text not null,
  destination text not null,
  date text not null,
  departure text not null,
  seats integer not null,
  created_at bigint not null,
  confirmed_at bigint
);

create table if not exists public.group_members (
  group_id uuid not null references public.travel_groups(id) on delete cascade,
  user_id uuid not null,
  request_id uuid not null,
  role text not null,
  joined_at bigint not null,
  primary key (group_id, user_id)
);

create table if not exists public.group_messages (
  id uuid primary key,
  group_id uuid not null references public.travel_groups(id) on delete cascade,
  user_id uuid not null,
  body text not null,
  created_at bigint not null
);

create table if not exists public.contact_requests (
  id uuid primary key,
  group_id uuid not null references public.travel_groups(id) on delete cascade,
  from_user_id uuid not null,
  to_user_id uuid not null,
  status text not null,
  created_at bigint not null,
  responded_at bigint
);

create table if not exists public.trips (
  group_id uuid primary key,
  member_ids jsonb not null default '[]'::jsonb,
  status text not null,
  started_at bigint,
  completed_at bigint,
  cancelled_at bigint,
  cancel_reason text,
  split jsonb,
  ratings jsonb not null default '[]'::jsonb
);

alter table public.profiles enable row level security;
alter table public.travel_requests enable row level security;
alter table public.match_searches enable row level security;
alter table public.invitations enable row level security;
alter table public.travel_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_messages enable row level security;
alter table public.contact_requests enable row level security;
alter table public.trips enable row level security;

grant select, insert, update, delete on public.profiles to service_role;
grant select, insert, update, delete on public.travel_requests to service_role;
grant select, insert, update, delete on public.match_searches to service_role;
grant select, insert, update, delete on public.invitations to service_role;
grant select, insert, update, delete on public.travel_groups to service_role;
grant select, insert, update, delete on public.group_members to service_role;
grant select, insert, update, delete on public.group_messages to service_role;
grant select, insert, update, delete on public.contact_requests to service_role;
grant select, insert, update, delete on public.trips to service_role;
