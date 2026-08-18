-- Rodar no SQL Editor do Supabase DEPOIS do migration_resenha.sql
-- Move nota/resenha pra tabela separada por usuario (cada um so mexe na propria resenha)

create table if not exists filme_resenhas (
  id uuid primary key default gen_random_uuid(),
  filme_id uuid not null references filmes_series(id) on delete cascade,
  usuario usuario_enum not null,
  nota integer check (nota between 0 and 5),
  texto text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (filme_id, usuario)
);

create trigger trg_filme_resenhas_updated_at
  before update on filme_resenhas
  for each row execute function set_updated_at();

alter table filme_resenhas enable row level security;

create policy "allow all filme_resenhas" on filme_resenhas
  for all using (true) with check (true);

-- migra o que ja foi salvo na coluna antiga (fica atribuido a quem atualizou por ultimo)
insert into filme_resenhas (filme_id, usuario, nota, texto, created_at, updated_at)
select id, atualizado_por, nota, resenha, updated_at, updated_at
from filmes_series
where (nota is not null or resenha is not null) and atualizado_por is not null
on conflict (filme_id, usuario) do nothing;

alter table filmes_series drop column if exists nota;
alter table filmes_series drop column if exists resenha;
