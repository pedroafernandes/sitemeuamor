-- Rodar no SQL Editor do Supabase
-- Aba Calendario: eventos marcados num dia (aniversario, saida, outro)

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

alter table eventos enable row level security;

create policy "allow all eventos" on eventos
  for all using (true) with check (true);
