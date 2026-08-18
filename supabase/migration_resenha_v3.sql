-- Rodar no SQL Editor do Supabase DEPOIS do migration_resenha_v2.sql
-- 1) nota com meio coracao (passo 0.5, de 0 a 5)
-- 2) resenha/nota/episodios por TEMPORADA pra series (em vez do contador simples)

alter table filme_resenhas drop constraint if exists filme_resenhas_nota_check;
alter table filme_resenhas alter column nota type numeric(2,1) using nota::numeric(2,1);
alter table filme_resenhas add constraint filme_resenhas_nota_check
  check (nota is null or (nota between 0 and 5 and mod(nota * 2, 1) = 0));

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

alter table filme_temporadas_resenhas enable row level security;

create policy "allow all filme_temporadas_resenhas" on filme_temporadas_resenhas
  for all using (true) with check (true);

-- contador simples de temporada/episodio saiu da tela inicial, agora e por usuario+temporada
alter table filmes_series drop column if exists temporada_atual;
alter table filmes_series drop column if exists episodio_atual;
