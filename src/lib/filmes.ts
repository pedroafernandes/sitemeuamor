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
  temporada_atual: number;
  episodio_atual: number;
  adicionado_por: Usuario;
  atualizado_por: Usuario | null;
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

export async function atualizarProgressoFilme(
  id: string,
  temporadaAtual: number,
  episodioAtual: number,
  usuario: Usuario,
) {
  const { error } = await supabase
    .from("filmes_series")
    .update({ temporada_atual: temporadaAtual, episodio_atual: episodioAtual, atualizado_por: usuario })
    .eq("id", id);

  if (error) throw error;
}
