import { supabase } from "./supabase";
import type { Usuario } from "@/context/UserContext";

export type StatusLugar = "ja_fomos" | "queremos_ir";

export interface Lugar {
  id: string;
  nome: string;
  descricao: string | null;
  categoria: string | null;
  latitude: number;
  longitude: number;
  status: StatusLugar;
  adicionado_por: Usuario;
  atualizado_por: Usuario | null;
  created_at: string;
  updated_at: string;
}

export async function getLugares(): Promise<Lugar[]> {
  const { data, error } = await supabase
    .from("lugares")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function adicionarLugar(payload: {
  nome: string;
  descricao: string;
  categoria: string;
  latitude: number;
  longitude: number;
  status: StatusLugar;
  usuario: Usuario;
}) {
  const { error } = await supabase.from("lugares").insert({
    nome: payload.nome,
    descricao: payload.descricao || null,
    categoria: payload.categoria || null,
    latitude: payload.latitude,
    longitude: payload.longitude,
    status: payload.status,
    adicionado_por: payload.usuario,
    atualizado_por: payload.usuario,
  });

  if (error) throw error;
}

export async function atualizarStatusLugar(id: string, status: StatusLugar, usuario: Usuario) {
  const { error } = await supabase
    .from("lugares")
    .update({ status, atualizado_por: usuario })
    .eq("id", id);

  if (error) throw error;
}
