drop table if exists public.ahp_comparisons, public.assessments, public.alternatives, public.criteria, public.spk_sessions cascade;

create table public.spk_sessions (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 120),
  description text check (description is null or char_length(description) <= 1000),
  created_at timestamptz not null default now()
);

create table public.criteria (
  id bigint generated always as identity primary key,
  session_id bigint not null references public.spk_sessions (id) on delete cascade,
  code text not null check (code ~ '^[A-Za-z0-9_-]{1,10}$'),
  name text not null check (char_length(name) between 1 and 150),
  unit text check (unit is null or char_length(unit) <= 50),
  type text not null check (type in ('benefit', 'cost')),
  description text check (description is null or char_length(description) <= 1000),
  position smallint not null,
  created_at timestamptz not null default now(),
  unique (session_id, code)
);

create table public.alternatives (
  id bigint generated always as identity primary key,
  session_id bigint not null references public.spk_sessions (id) on delete cascade,
  code text not null check (code ~ '^[A-Za-z0-9_-]{1,10}$'),
  name text not null check (char_length(name) between 1 and 150),
  description text check (description is null or char_length(description) <= 1000),
  position smallint not null,
  created_at timestamptz not null default now(),
  unique (session_id, code),
  unique (session_id, name)
);

create table public.assessments (
  id bigint generated always as identity primary key,
  session_id bigint not null references public.spk_sessions (id) on delete cascade,
  alternative_id bigint not null references public.alternatives (id) on delete cascade,
  criterion_id bigint not null references public.criteria (id) on delete cascade,
  value double precision not null check (value >= 0),
  created_at timestamptz not null default now(),
  unique (alternative_id, criterion_id)
);

create table public.ahp_comparisons (
  id bigint generated always as identity primary key,
  session_id bigint not null references public.spk_sessions (id) on delete cascade,
  row_criterion_id bigint not null references public.criteria (id) on delete cascade,
  col_criterion_id bigint not null references public.criteria (id) on delete cascade,
  value text not null check (value in ('1/9','1/8','1/7','1/6','1/5','1/4','1/3','1/2','1','2','3','4','5','6','7','8','9')),
  created_at timestamptz not null default now(),
  unique (row_criterion_id, col_criterion_id),
  check (row_criterion_id <> col_criterion_id)
);

alter table public.spk_sessions enable row level security;
alter table public.criteria enable row level security;
alter table public.alternatives enable row level security;
alter table public.assessments enable row level security;
alter table public.ahp_comparisons enable row level security;

create policy "akses publik demo" on public.spk_sessions for all to anon, authenticated using (true) with check (true);
create policy "akses publik demo" on public.criteria for all to anon, authenticated using (true) with check (true);
create policy "akses publik demo" on public.alternatives for all to anon, authenticated using (true) with check (true);
create policy "akses publik demo" on public.assessments for all to anon, authenticated using (true) with check (true);
create policy "akses publik demo" on public.ahp_comparisons for all to anon, authenticated using (true) with check (true);

grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
