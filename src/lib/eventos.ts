import { supabase } from "./supabase";
import type { Usuario } from "@/context/UserContext";

export type CategoriaEvento = "aniversario" | "saida" | "outro";

export interface Evento {
  id: string;
  titulo: string;
  descricao: string | null;
  categoria: CategoriaEvento;
  data: string;
  adicionado_por: Usuario;
  created_at: string;
}

export async function getEventos(): Promise<Evento[]> {
  const { data, error } = await supabase.from("eventos").select("*").order("data", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function adicionarEvento(payload: {
  titulo: string;
  descricao: string;
  categoria: CategoriaEvento;
  data: string;
  usuario: Usuario;
}): Promise<Evento> {
  const { data, error } = await supabase
    .from("eventos")
    .insert({
      titulo: payload.titulo,
      descricao: payload.descricao || null,
      categoria: payload.categoria,
      data: payload.data,
      adicionado_por: payload.usuario,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function excluirEvento(id: string) {
  const { error } = await supabase.from("eventos").delete().eq("id", id);
  if (error) throw error;
}
