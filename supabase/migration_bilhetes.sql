-- Rodar no SQL Editor do Supabase
-- Aba Bilhetes: recadinhos diarios (sorteados 1 por dia, somem depois de aparecer) + agendados (data marcada)

create table bilhetes_diarios (
  id uuid primary key default gen_random_uuid(),
  autor usuario_enum not null,
  texto text not null,
  usado_em date,
  created_at timestamptz not null default now()
);

create index idx_bilhetes_diarios_autor_usado on bilhetes_diarios (autor, usado_em);

create table bilhetes_agendados (
  id uuid primary key default gen_random_uuid(),
  autor usuario_enum not null,
  texto text not null,
  data date not null,
  created_at timestamptz not null default now(),
  unique (autor, data)
);

create index idx_bilhetes_agendados_data on bilhetes_agendados (data);

alter table bilhetes_diarios enable row level security;
alter table bilhetes_agendados enable row level security;

create policy "allow all bilhetes_diarios" on bilhetes_diarios
  for all using (true) with check (true);

create policy "allow all bilhetes_agendados" on bilhetes_agendados
  for all using (true) with check (true);
