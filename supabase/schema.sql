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

-- resenha por usuario (filmes): cada um so grava/edita a propria (nota em coracoes 0-5, passo 0.5)
create table filme_resenhas (
  id uuid primary key default gen_random_uuid(),
  filme_id uuid not null references filmes_series(id) on delete cascade,
  usuario usuario_enum not null,
  nota numeric(2,1) check (nota is null or (nota between 0 and 5 and mod(nota * 2, 1) = 0)),
  texto text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (filme_id, usuario)
);

create trigger trg_filme_resenhas_updated_at
  before update on filme_resenhas
  for each row execute function set_updated_at();

-- resenha por usuario+temporada (series): nota, texto e quais episodios ja foram vistos
create table filme_temporadas_resenhas (
  id uuid primary key default gen_random_uuid(),
  filme_id uuid not null references filmes_series(id) on delete cascade,
  usuario usuario_enum not null,
  temporada integer not null,
  nota numeric(2,1) check (nota is null or (nota between 0 and 5 and mod(nota * 2, 1) = 0)),
  texto text,
  episodios_vistos integer[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (filme_id, usuario, temporada)
);

create trigger trg_filme_temporadas_resenhas_updated_at
  before update on filme_temporadas_resenhas
  for each row execute function set_updated_at();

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
-- CALENDARIO
-- =========================
create table eventos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  categoria text not null default 'outro' check (categoria in ('aniversario', 'saida', 'outro')),
  data date not null,
  adicionado_por usuario_enum not null,
  created_at timestamptz not null default now()
);

create index idx_eventos_data on eventos (data);

-- =========================
-- BILHETES
-- =========================
-- diario: eu escrevo varios, 1 e sorteado por dia pra aparecer pro parceiro e some pra sempre depois
create table bilhetes_diarios (
  id uuid primary key default gen_random_uuid(),
  autor usuario_enum not null,
  texto text not null,
  usado_em date,
  created_at timestamptz not null default now()
);

create index idx_bilhetes_diarios_autor_usado on bilhetes_diarios (autor, usado_em);

-- agendado: bilhete pra aparecer numa data especifica
create table bilhetes_agendados (
  id uuid primary key default gen_random_uuid(),
  autor usuario_enum not null,
  texto text not null,
  data date not null,
  created_at timestamptz not null default now(),
  unique (autor, data)
);

create index idx_bilhetes_agendados_data on bilhetes_agendados (data);

-- =========================
-- RLS
-- =========================
-- Site privado (2 usuarios, sem auth real do Supabase — identidade e so no client).
-- Anon key fica exposta no front, entao RLS aqui so bloqueia acesso de fora
-- que nao tenha a anon key; nao distingue Pedro de Nicoly no banco.
-- Se quiser bloqueio real por pessoa, precisa Supabase Auth de verdade depois.

alter table filmes_series enable row level security;
alter table filme_resenhas enable row level security;
alter table filme_temporadas_resenhas enable row level security;
alter table lugares enable row level security;
alter table eventos enable row level security;
alter table bilhetes_diarios enable row level security;
alter table bilhetes_agendados enable row level security;

create policy "allow all filmes_series" on filmes_series
  for all using (true) with check (true);

create policy "allow all filme_resenhas" on filme_resenhas
  for all using (true) with check (true);

create policy "allow all eventos" on eventos
  for all using (true) with check (true);

create policy "allow all filme_temporadas_resenhas" on filme_temporadas_resenhas
  for all using (true) with check (true);

create policy "allow all lugares" on lugares
  for all using (true) with check (true);

create policy "allow all bilhetes_diarios" on bilhetes_diarios
  for all using (true) with check (true);

create policy "allow all bilhetes_agendados" on bilhetes_agendados
  for all using (true) with check (true);
