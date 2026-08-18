"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Cake, Plane, CalendarDays, Trash2, Loader2 } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { NOMES } from "@/lib/usuarios";
import { adicionarEvento, excluirEvento, getEventos, type CategoriaEvento, type Evento } from "@/lib/eventos";

const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

const CATEGORIAS: { valor: CategoriaEvento; rotulo: string; icone: typeof Cake; cor: string }[] = [
  { valor: "aniversario", rotulo: "Aniversário", icone: Cake, cor: "text-pink-400" },
  { valor: "saida", rotulo: "Saída", icone: Plane, cor: "text-yellow-400" },
  { valor: "outro", rotulo: "Outro", icone: CalendarDays, cor: "text-blue-400" },
];

function infoCategoria(categoria: CategoriaEvento) {
  return CATEGORIAS.find((c) => c.valor === categoria) ?? CATEGORIAS[2];
}

export default function CalendarioPage() {
  const { usuario } = useUser();
  const [mesAtual, setMesAtual] = useState(() => new Date());
  const [diaSelecionado, setDiaSelecionado] = useState(() => new Date());
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState<CategoriaEvento>("outro");
  const [salvando, setSalvando] = useState(false);

  async function carregarEventos() {
    const dados = await getEventos();
    setEventos(dados);
  }

  useEffect(() => {
    carregarEventos().finally(() => setCarregando(false));
  }, []);

  const dias = useMemo(() => {
    const inicioGrade = startOfWeek(startOfMonth(mesAtual), { weekStartsOn: 0 });
    const fimGrade = endOfWeek(endOfMonth(mesAtual), { weekStartsOn: 0 });
    return eachDayOfInterval({ start: inicioGrade, end: fimGrade });
  }, [mesAtual]);

  function eventosDoDia(dia: Date) {
    return eventos.filter((e) => isSameDay(new Date(`${e.data}T00:00:00`), dia));
  }

  const eventosSelecionado = eventosDoDia(diaSelecionado);

  async function salvarEvento(e: FormEvent) {
    e.preventDefault();
    if (!usuario || !titulo.trim() || salvando) return;
    setSalvando(true);
    const novo = await adicionarEvento({
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      categoria,
      data: format(diaSelecionado, "yyyy-MM-dd"),
      usuario,
    });
    setEventos((prev) => [...prev, novo]);
    setTitulo("");
    setDescricao("");
    setCategoria("outro");
    setSalvando(false);
  }

  async function excluir(id: string) {
    setEventos((prev) => prev.filter((e) => e.id !== id));
    await excluirEvento(id);
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white md:px-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Calendário</h1>
      <p className="mt-1 text-gray-400">Aniversários, saídas e outros momentos marcados.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMesAtual((m) => subMonths(m, 1))}
              className="rounded-full p-2 text-gray-300 hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft size={20} />
            </button>
            <p className="text-lg font-medium capitalize">{format(mesAtual, "MMMM yyyy", { locale: ptBR })}</p>
            <button
              onClick={() => setMesAtual((m) => addMonths(m, 1))}
              className="rounded-full p-2 text-gray-300 hover:bg-white/10 hover:text-white"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs text-gray-500">
            {DIAS_SEMANA.map((d, i) => (
              <span key={i} className="py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {dias.map((dia) => {
              const doMes = isSameMonth(dia, mesAtual);
              const selecionado = isSameDay(dia, diaSelecionado);
              const evts = eventosDoDia(dia);

              return (
                <button
                  key={dia.toISOString()}
                  onClick={() => setDiaSelecionado(dia)}
                  className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-lg text-sm transition-colors ${
                    selecionado
                      ? "bg-white text-black"
                      : doMes
                        ? "text-white hover:bg-white/10"
                        : "text-gray-600 hover:bg-white/5"
                  } ${isToday(dia) && !selecionado ? "ring-1 ring-pink-400" : ""}`}
                >
                  <span className="tabular-nums">{format(dia, "d")}</span>
                  {evts.length > 0 && (
                    <span className="flex gap-0.5">
                      {evts.slice(0, 3).map((e) => (
                        <span
                          key={e.id}
                          className={`h-1 w-1 rounded-full ${selecionado ? "bg-black" : "bg-pink-400"}`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium capitalize text-white">
              {format(diaSelecionado, "EEEE, d 'de' MMMM", { locale: ptBR })}
            </p>

            <div className="mt-3 flex flex-col gap-2">
              {carregando ? (
                <p className="text-sm text-gray-500">Carregando...</p>
              ) : eventosSelecionado.length === 0 ? (
                <p className="text-sm text-gray-500">Nenhum evento nesse dia.</p>
              ) : (
                eventosSelecionado.map((e) => {
                  const info = infoCategoria(e.categoria);
                  const Icone = info.icone;
                  return (
                    <div key={e.id} className="flex items-start justify-between gap-2 rounded-lg bg-white/5 p-3">
                      <div className="flex items-start gap-2">
                        <Icone size={16} className={`mt-0.5 shrink-0 ${info.cor}`} />
                        <div>
                          <p className="text-sm font-medium text-white">{e.titulo}</p>
                          {e.descricao && <p className="mt-0.5 text-xs text-gray-400">{e.descricao}</p>}
                          <p className="mt-1 text-[10px] text-gray-500">Adicionado por {NOMES[e.adicionado_por]}</p>
                        </div>
                      </div>
                      <button onClick={() => excluir(e.id)} className="shrink-0 text-gray-500 hover:text-red-400">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <form onSubmit={salvarEvento} className="flex flex-col gap-2 rounded-lg bg-white/5 p-3">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Novo evento</p>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Título"
              className="rounded-full bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
            />
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descrição (opcional)"
              rows={2}
              className="resize-none rounded-lg bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
            />
            <div className="flex gap-2">
              {CATEGORIAS.map((c) => (
                <button
                  type="button"
                  key={c.valor}
                  onClick={() => setCategoria(c.valor)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1.5 text-xs transition-colors ${
                    categoria === c.valor ? "bg-white text-black" : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  <c.icone size={12} /> {c.rotulo}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={salvando || !titulo.trim()}
              className="flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
            >
              {salvando && <Loader2 size={14} className="animate-spin" />}
              Adicionar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
