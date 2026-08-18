"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Mail, Sparkles, Trash2, Loader2, CalendarHeart } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { NOMES } from "@/lib/usuarios";
import {
  adicionarBilheteAgendado,
  adicionarBilheteDiario,
  excluirBilheteAgendado,
  excluirBilheteDiario,
  getBilheteAgendadoDeHoje,
  getBilheteDiarioDeHoje,
  getMeusBilhetesAgendadosFuturos,
  getMeusBilhetesDiariosDisponiveis,
  type BilheteAgendado,
  type BilheteDiario,
} from "@/lib/bilhetes";

function formatarData(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function CartaoBilhete({ rotulo, texto, icone }: { rotulo: string; texto: string; icone: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-600/20 to-purple-600/10 p-6">
      <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-pink-400">
        {icone} {rotulo}
      </p>
      <p className="whitespace-pre-wrap text-lg text-white">{texto}</p>
    </div>
  );
}

export default function BilhetesPage() {
  const { usuario } = useUser();
  const parceiro = usuario === "pedro" ? "nicoly" : usuario === "nicoly" ? "pedro" : null;

  const [carregando, setCarregando] = useState(true);
  const [bilheteAgendadoHoje, setBilheteAgendadoHoje] = useState<BilheteAgendado | null>(null);
  const [bilheteDiarioHoje, setBilheteDiarioHoje] = useState<BilheteDiario | null>(null);

  const [meusDiarios, setMeusDiarios] = useState<BilheteDiario[]>([]);
  const [meusAgendados, setMeusAgendados] = useState<BilheteAgendado[]>([]);

  const [textoDiario, setTextoDiario] = useState("");
  const [salvandoDiario, setSalvandoDiario] = useState(false);

  const [textoAgendado, setTextoAgendado] = useState("");
  const [dataAgendado, setDataAgendado] = useState("");
  const [salvandoAgendado, setSalvandoAgendado] = useState(false);

  async function carregarTudo() {
    if (!usuario || !parceiro) return;
    const [agHoje, diHoje, meusDi, meusAg] = await Promise.all([
      getBilheteAgendadoDeHoje(parceiro),
      getBilheteDiarioDeHoje(parceiro),
      getMeusBilhetesDiariosDisponiveis(usuario),
      getMeusBilhetesAgendadosFuturos(usuario),
    ]);
    setBilheteAgendadoHoje(agHoje);
    setBilheteDiarioHoje(diHoje);
    setMeusDiarios(meusDi);
    setMeusAgendados(meusAg);
  }

  useEffect(() => {
    carregarTudo().finally(() => setCarregando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario]);

  async function enviarDiario(e: FormEvent) {
    e.preventDefault();
    if (!usuario || !textoDiario.trim() || salvandoDiario) return;
    setSalvandoDiario(true);
    await adicionarBilheteDiario(usuario, textoDiario.trim());
    setTextoDiario("");
    setMeusDiarios(await getMeusBilhetesDiariosDisponiveis(usuario));
    setSalvandoDiario(false);
  }

  async function excluirDiario(id: string) {
    setMeusDiarios((prev) => prev.filter((b) => b.id !== id));
    await excluirBilheteDiario(id);
  }

  async function enviarAgendado(e: FormEvent) {
    e.preventDefault();
    if (!usuario || !textoAgendado.trim() || !dataAgendado || salvandoAgendado) return;
    setSalvandoAgendado(true);
    await adicionarBilheteAgendado(usuario, textoAgendado.trim(), dataAgendado);
    setTextoAgendado("");
    setDataAgendado("");
    setMeusAgendados(await getMeusBilhetesAgendadosFuturos(usuario));
    setSalvandoAgendado(false);
  }

  async function excluirAgendado(id: string) {
    setMeusAgendados((prev) => prev.filter((b) => b.id !== id));
    await excluirBilheteAgendado(id);
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white md:px-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Bilhetes</h1>
      <p className="mt-1 text-gray-400">Recadinhos pra vocês dois.</p>

      {!carregando && (
        <div className="mt-6 flex flex-col gap-4">
          {bilheteAgendadoHoje && (
            <CartaoBilhete
              rotulo={`Bilhete agendado de ${NOMES[bilheteAgendadoHoje.autor]}`}
              texto={bilheteAgendadoHoje.texto}
              icone={<CalendarHeart size={14} />}
            />
          )}
          {bilheteDiarioHoje ? (
            <CartaoBilhete
              rotulo={`Bilhete do dia de ${NOMES[bilheteDiarioHoje.autor]}`}
              texto={bilheteDiarioHoje.texto}
              icone={<Sparkles size={14} />}
            />
          ) : (
            !bilheteAgendadoHoje && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-gray-500">
                {parceiro && `${NOMES[parceiro]} ainda não escreveu nenhum bilhete diário. Pede pra ela(e) alimentar o sorteio!`}
              </div>
            )
          )}
        </div>
      )}

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-gray-400">Bilhete diário (sorteio)</h2>
          <p className="text-xs text-gray-500">
            Escreve quantas mensagens quiser. Todo dia uma é sorteada pra {parceiro && NOMES[parceiro]} ver — depois de
            aparecer, some pra sempre.
          </p>

          <form onSubmit={enviarDiario} className="flex flex-col gap-2">
            <textarea
              value={textoDiario}
              onChange={(e) => setTextoDiario(e.target.value)}
              placeholder="Escreve um bilhete..."
              rows={3}
              className="w-full resize-none rounded-lg bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
            />
            <button
              type="submit"
              disabled={salvandoDiario || !textoDiario.trim()}
              className="flex items-center justify-center gap-2 self-end rounded-full bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
            >
              {salvandoDiario && <Loader2 size={14} className="animate-spin" />}
              Adicionar ao sorteio
            </button>
          </form>

          <p className="text-xs text-gray-500">
            {meusDiarios.length} bilhete{meusDiarios.length === 1 ? "" : "s"} esperando o sorteio
          </p>

          <div className="flex flex-col gap-2">
            {meusDiarios.map((b) => (
              <div key={b.id} className="flex items-start justify-between gap-2 rounded-lg bg-white/5 p-3">
                <p className="whitespace-pre-wrap text-sm text-gray-300">{b.texto}</p>
                <button onClick={() => excluirDiario(b.id)} className="shrink-0 text-gray-500 hover:text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-gray-400">Bilhete agendado</h2>
          <p className="text-xs text-gray-500">Escolhe uma data específica pro bilhete aparecer pra {parceiro && NOMES[parceiro]}.</p>

          <form onSubmit={enviarAgendado} className="flex flex-col gap-2">
            <textarea
              value={textoAgendado}
              onChange={(e) => setTextoAgendado(e.target.value)}
              placeholder="Escreve um bilhete..."
              rows={3}
              className="w-full resize-none rounded-lg bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={dataAgendado}
                onChange={(e) => setDataAgendado(e.target.value)}
                className="flex-1 rounded-full bg-white/10 px-4 py-2 text-sm text-white outline-none focus:bg-white/20 [color-scheme:dark]"
              />
              <button
                type="submit"
                disabled={salvandoAgendado || !textoAgendado.trim() || !dataAgendado}
                className="flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
              >
                {salvandoAgendado && <Loader2 size={14} className="animate-spin" />}
                Agendar
              </button>
            </div>
          </form>

          <div className="flex flex-col gap-2">
            {meusAgendados.map((b) => (
              <div key={b.id} className="flex items-start justify-between gap-2 rounded-lg bg-white/5 p-3">
                <div>
                  <p className="text-xs text-pink-400">{formatarData(b.data)}</p>
                  <p className="whitespace-pre-wrap text-sm text-gray-300">{b.texto}</p>
                </div>
                <button onClick={() => excluirAgendado(b.id)} className="shrink-0 text-gray-500 hover:text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {meusAgendados.length === 0 && (
              <p className="flex items-center gap-2 text-xs text-gray-600">
                <Mail size={12} /> Nenhum bilhete agendado ainda.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
