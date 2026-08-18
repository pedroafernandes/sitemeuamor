"use server";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w342";

export interface ResultadoBusca {
  tmdbId: number;
  tipo: "filme" | "serie";
  titulo: string;
  posterUrl: string | null;
  ano: string | null;
}

interface TmdbItem {
  id: number;
  media_type: "movie" | "tv" | "person";
  title?: string;
  name?: string;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
}

export async function buscarTitulos(query: string): Promise<ResultadoBusca[]> {
  if (!query.trim()) return [];

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("TMDB_API_KEY não configurada em .env.local");
  }

  const url = new URL(`${TMDB_BASE_URL}/search/multi`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "pt-BR");
  url.searchParams.set("query", query);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Erro ao buscar no TMDB: ${res.status}`);
  }

  const data: { results: TmdbItem[] } = await res.json();

  return data.results
    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
    .map((item) => ({
      tmdbId: item.id,
      tipo: item.media_type === "movie" ? "filme" : "serie",
      titulo: (item.title ?? item.name) as string,
      posterUrl: item.poster_path ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}` : null,
      ano: (item.release_date ?? item.first_air_date ?? "").slice(0, 4) || null,
    }));
}

export interface TemporadaInfo {
  numero: number;
  nome: string;
  totalEpisodios: number;
}

export interface DetalhesTitulo {
  generos: string[];
  temporadas: TemporadaInfo[];
}

export async function buscarDetalhes(tmdbId: number, tipo: "filme" | "serie"): Promise<DetalhesTitulo> {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("TMDB_API_KEY não configurada em .env.local");
  }

  const caminho = tipo === "filme" ? "movie" : "tv";
  const url = new URL(`${TMDB_BASE_URL}/${caminho}/${tmdbId}`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "pt-BR");

  const res = await fetch(url.toString());
  if (!res.ok) return { generos: [], temporadas: [] };

  const data: {
    genres?: { id: number; name: string }[];
    seasons?: { season_number: number; name: string; episode_count: number }[];
  } = await res.json();

  return {
    generos: data.genres?.map((g) => g.name) ?? [],
    temporadas: (data.seasons ?? [])
      .filter((s) => s.season_number > 0)
      .map((s) => ({ numero: s.season_number, nome: s.name, totalEpisodios: s.episode_count }))
      .sort((a, b) => a.numero - b.numero),
  };
}
