import { supabase } from "./supabase";
import type { Usuario } from "@/context/UserContext";

export type StatusFilme = "assistido" | "queremos_ver";
export type TipoFilme = "filme" | "serie";

export interface FilmeSerie {
  id: string;
  tmdb_id: number;
  tipo: TipoFilme;
  titulo: string;
  poster_path: string | null;
  status: StatusFilme;
  adicionado_por: Usuario;
  atualizado_por: Usuario | null;
  created_at: string;
  updated_at: string;
}

export interface Resenha {
  id: string;
  filme_id: string;
  usuario: Usuario;
  nota: number | null;
  texto: string | null;
  created_at: string;
  updated_at: string;
}

export interface TemporadaResenha {
  id: string;
  filme_id: string;
  usuario: Usuario;
  temporada: number;
  nota: number | null;
  texto: string | null;
  episodios_vistos: number[];
  created_at: string;
  updated_at: string;
}

export async function getFilmesSeries(): Promise<FilmeSerie[]> {
  const { data, error } = await supabase
    .from("filmes_series")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function adicionarFilmeSerie(payload: {
  tmdbId: number;
  tipo: TipoFilme;
  titulo: string;
  posterUrl: string | null;
  status: StatusFilme;
  usuario: Usuario;
}) {
  const { error } = await supabase.from("filmes_series").upsert(
    {
      tmdb_id: payload.tmdbId,
      tipo: payload.tipo,
      titulo: payload.titulo,
      poster_path: payload.posterUrl,
      status: payload.status,
      adicionado_por: payload.usuario,
      atualizado_por: payload.usuario,
    },
    { onConflict: "tmdb_id,tipo" },
  );

  if (error) throw error;
}

export async function atualizarStatusFilme(id: string, status: StatusFilme, usuario: Usuario) {
  const { error } = await supabase
    .from("filmes_series")
    .update({ status, atualizado_por: usuario })
    .eq("id", id);

  if (error) throw error;
}

export async function getResenhas(): Promise<Resenha[]> {
  const { data, error } = await supabase.from("filme_resenhas").select("*");
  if (error) throw error;
  return data ?? [];
}

export async function getResenhasDoFilme(filmeId: string): Promise<Resenha[]> {
  const { data, error } = await supabase.from("filme_resenhas").select("*").eq("filme_id", filmeId);
  if (error) throw error;
  return data ?? [];
}

export async function salvarResenha(
  filmeId: string,
  usuario: Usuario,
  nota: number | null,
  texto: string | null,
): Promise<Resenha> {
  const { data, error } = await supabase
    .from("filme_resenhas")
    .upsert(
      { filme_id: filmeId, usuario, nota, texto },
      { onConflict: "filme_id,usuario" },
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getTemporadaResenhas(): Promise<TemporadaResenha[]> {
  const { data, error } = await supabase.from("filme_temporadas_resenhas").select("*");
  if (error) throw error;
  return data ?? [];
}

export async function salvarTemporadaResenha(
  filmeId: string,
  usuario: Usuario,
  temporada: number,
  nota: number | null,
  texto: string | null,
  episodiosVistos: number[],
): Promise<TemporadaResenha> {
  const { data, error } = await supabase
    .from("filme_temporadas_resenhas")
    .upsert(
      { filme_id: filmeId, usuario, temporada, nota, texto, episodios_vistos: episodiosVistos },
      { onConflict: "filme_id,usuario,temporada" },
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}
