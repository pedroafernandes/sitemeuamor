"use server";

// Busca de lugares via Nominatim (OpenStreetMap) - gratis, sem chave.
// Politica de uso: https://operations.osmfoundation.org/policies/nominatim/
// (uso baixo volume, User-Agent identificando o app)

const CATEGORIAS_PT: Record<string, string> = {
  restaurant: "Restaurante",
  cafe: "Café",
  bar: "Bar",
  fast_food: "Fast food",
  hotel: "Hotel",
  cinema: "Cinema",
  park: "Parque",
  museum: "Museu",
  supermarket: "Supermercado",
  shop: "Loja",
  bakery: "Padaria",
  pub: "Pub",
  attraction: "Atração turística",
  place_of_worship: "Templo",
  hospital: "Hospital",
  school: "Escola",
  university: "Universidade",
  beach: "Praia",
};

export interface ResultadoLugar {
  nome: string;
  endereco: string;
  categoria: string | null;
  lat: number;
  lng: number;
}

export async function buscarLugares(query: string): Promise<ResultadoLugar[]> {
  if (!query.trim()) return [];

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("accept-language", "pt-BR");
  url.searchParams.set("limit", "8");

  const res = await fetch(url.toString(), {
    headers: {
      "User-Agent": "sitemeuamor/1.0 (site pessoal, contato: pedro27filho@gmail.com)",
    },
  });

  if (!res.ok) {
    throw new Error(`Erro ao buscar lugar: ${res.status}`);
  }

  const data: {
    display_name: string;
    name?: string;
    type?: string;
    lat: string;
    lon: string;
  }[] = await res.json();

  return data.map((item) => {
    const nome = item.name?.trim() || item.display_name.split(",")[0];
    return {
      nome,
      endereco: item.display_name,
      categoria: item.type ? (CATEGORIAS_PT[item.type] ?? item.type.replace(/_/g, " ")) : null,
      lat: Number(item.lat),
      lng: Number(item.lon),
    };
  });
}
