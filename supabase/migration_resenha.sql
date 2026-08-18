-- Rodar no SQL Editor do Supabase pra add resenha + nota (coracoes 0-5) em filmes ja existentes
alter table filmes_series add column if not exists nota integer check (nota between 0 and 5);
alter table filmes_series add column if not exists resenha text;
