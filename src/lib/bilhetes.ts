import { supabase } from "./supabase";
import type { Usuario } from "@/context/UserContext";

export interface BilheteDiario {
  id: string;
  autor: Usuario;
  texto: string;
  usado_em: string | null;
  created_at: string;
}

export interface BilheteAgendado {
  id: string;
  autor: Usuario;
  texto: string;
  data: string;
  created_at: string;
}

function hojeISO() {
  const agora = new Date();
  const offset = agora.getTimezoneOffset();
  return new Date(agora.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export async function adicionarBilheteDiario(autor: Usuario, texto: string) {
  const { error } = await supabase.from("bilhetes_diarios").insert({ autor, texto });
  if (error) throw error;
}

export async function getMeusBilhetesDiariosDisponiveis(autor: Usuario): Promise<BilheteDiario[]> {
  const { data, error } = await supabase
    .from("bilhetes_diarios")
    .select("*")
    .eq("autor", autor)
    .is("usado_em", null)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function excluirBilheteDiario(id: string) {
  const { error } = await supabase.from("bilhetes_diarios").delete().eq("id", id);
  if (error) throw error;
}

// Sorteia (na primeira leitura do dia) e retorna o bilhete diario de hoje escrito por `autor`.
// Depois de sorteado fica marcado com usado_em e nunca mais aparece.
export async function getBilheteDiarioDeHoje(autor: Usuario): Promise<BilheteDiario | null> {
  const hoje = hojeISO();

  const { data: jaSorteado, error: erroBusca } = await supabase
    .from("bilhetes_diarios")
    .select("*")
    .eq("autor", autor)
    .eq("usado_em", hoje)
    .maybeSingle();
  if (erroBusca) throw erroBusca;
  if (jaSorteado) return jaSorteado;

  const { data: disponiveis, error: erroLista } = await supabase
    .from("bilhetes_diarios")
    .select("*")
    .eq("autor", autor)
    .is("usado_em", null);
  if (erroLista) throw erroLista;
  if (!disponiveis || disponiveis.length === 0) return null;

  const sorteado = disponiveis[Math.floor(Math.random() * disponiveis.length)];
  const { data: atualizado, error: erroUpdate } = await supabase
    .from("bilhetes_diarios")
    .update({ usado_em: hoje })
    .eq("id", sorteado.id)
    .is("usado_em", null)
    .select()
    .maybeSingle();
  if (erroUpdate) throw erroUpdate;

  // corrida rara: outra aba ja sorteou entre a leitura e o update
  if (!atualizado) return getBilheteDiarioDeHoje(autor);
  return atualizado;
}

export async function adicionarBilheteAgendado(autor: Usuario, texto: string, data: string) {
  const { error } = await supabase.from("bilhetes_agendados").insert({ autor, texto, data });
  if (error) throw error;
}

export async function getBilheteAgendadoDeHoje(autor: Usuario): Promise<BilheteAgendado | null> {
  const { data, error } = await supabase
    .from("bilhetes_agendados")
    .select("*")
    .eq("autor", autor)
    .eq("data", hojeISO())
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getMeusBilhetesAgendadosFuturos(autor: Usuario): Promise<BilheteAgendado[]> {
  const { data, error } = await supabase
    .from("bilhetes_agendados")
    .select("*")
    .eq("autor", autor)
    .gte("data", hojeISO())
    .order("data", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function excluirBilheteAgendado(id: string) {
  const { error } = await supabase.from("bilhetes_agendados").delete().eq("id", id);
  if (error) throw error;
}
