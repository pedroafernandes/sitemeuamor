-- Schema para o site Pedro & Nicoly
-- Rodar isso no SQL Editor do Supabase (Dashboard > SQL Editor > New query)

-- extensao pra gen_random_uuid()
create extension if not exists pgcrypto;

-- enum fixo dos dois usuarios do site
create type usuario_enum as enum ('pedro', 'nicoly');

-- trigger generico pra manter updated_at atualizado
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- =========================
-- FILMES E SERIES
-- =========================
create table filmes_series (
  id uuid primary key default gen_random_uuid(),
  tmdb_id integer not null,
  tipo text not null check (tipo in ('filme', 'serie')),
  titulo text not null,
  poster_path text,
  status text not null default 'queremos_ver' check (status in ('assistido', 'queremos_ver')),
  temporada_atual integer default 1,
  episodio_atual integer default 1,
  adicionado_por usuario_enum not null,
  atualizado_por usuario_enum,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tmdb_id, tipo)
);

create trigger trg_filmes_series_updated_at
  before update on filmes_series
  for each row execute function set_updated_at();

create index idx_filmes_series_status on filmes_series (status);

-- =========================
-- LUGARES
-- =========================
create table lugares (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text,
  categoria text,
  latitude double precision not null,
  longitude double precision not null,
  status text not null default 'queremos_ir' check (status in ('ja_fomos', 'queremos_ir')),
  adicionado_por usuario_enum not null,
  atualizado_por usuario_enum,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_lugares_updated_at
  before update on lugares
  for each row execute function set_updated_at();

create index idx_lugares_status on lugares (status);

-- =========================
-- RLS
-- =========================
-- Site privado (2 usuarios, sem auth real do Supabase — identidade e so no client).
-- Anon key fica exposta no front, entao RLS aqui so bloqueia acesso de fora
-- que nao tenha a anon key; nao distingue Pedro de Nicoly no banco.
-- Se quiser bloqueio real por pessoa, precisa Supabase Auth de verdade depois.

alter table filmes_series enable row level security;
alter table lugares enable row level security;

create policy "allow all filmes_series" on filmes_series
  for all using (true) with check (true);

create policy "allow all lugares" on lugares
  for all using (true) with check (true);
