"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Bookmark, Minus, Plus, Film } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { atualizarProgressoFilme, atualizarStatusFilme, type FilmeSerie, type StatusFilme } from "@/lib/filmes";

const NOMES: Record<string, string> = { pedro: "Pedro", nicoly: "Nicoly" };
const INICIAIS: Record<string, string> = { pedro: "P", nicoly: "N" };
const CORES: Record<string, string> = { pedro: "bg-blue-600", nicoly: "bg-pink-600" };

interface Props {
  filme: FilmeSerie;
  onAtualizar: (filme: FilmeSerie) => void;
}

export default function CardFilme({ filme, onAtualizar }: Props) {
  const { usuario } = useUser();
  const [salvando, setSalvando] = useState(false);

  async function alternarStatus(novoStatus: StatusFilme) {
    if (!usuario || salvando) return;
    setSalvando(true);
    await atualizarStatusFilme(filme.id, novoStatus, usuario);
    onAtualizar({ ...filme, status: novoStatus, atualizado_por: usuario });
    setSalvando(false);
  }

  async function ajustarProgresso(campo: "temporada" | "episodio", delta: number) {
    if (!usuario || salvando) return;
    const temporada = campo === "temporada" ? Math.max(1, filme.temporada_atual + delta) : filme.temporada_atual;
    const episodio = campo === "episodio" ? Math.max(1, filme.episodio_atual + delta) : filme.episodio_atual;

    setSalvando(true);
    await atualizarProgressoFilme(filme.id, temporada, episodio, usuario);
    onAtualizar({ ...filme, temporada_atual: temporada, episodio_atual: episodio, atualizado_por: usuario });
    setSalvando(false);
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-white/5">
      <div className="relative aspect-2/3 w-full bg-white/10">
        {filme.poster_path ? (
          <Image src={filme.poster_path} alt={filme.titulo} fill className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Film className="text-white/30" size={28} />
          </div>
        )}

        <span
          title={`Adicionado por ${NOMES[filme.adicionado_por]}`}
          className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${CORES[filme.adicionado_por]}`}
        >
          {INICIAIS[filme.adicionado_por]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="line-clamp-2 text-sm font-medium text-white">{filme.titulo}</p>

        <div className="flex gap-2">
          <button
            onClick={() => alternarStatus("assistido")}
            disabled={salvando}
            className={`flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1 text-xs transition-colors disabled:opacity-50 ${
              filme.status === "assistido" ? "bg-green-600 text-white" : "bg-white/10 text-gray-300 hover:bg-white/20"
            }`}
          >
            <Check size={12} /> Já vimos
          </button>
          <button
            onClick={() => alternarStatus("queremos_ver")}
            disabled={salvando}
            className={`flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1 text-xs transition-colors disabled:opacity-50 ${
              filme.status === "queremos_ver" ? "bg-yellow-600 text-white" : "bg-white/10 text-gray-300 hover:bg-white/20"
            }`}
          >
            <Bookmark size={12} /> Queremos ver
          </button>
        </div>

        {filme.tipo === "serie" && (
          <div className="mt-1 flex items-center justify-between text-xs text-gray-300">
            <div className="flex items-center gap-1">
              <span className="text-gray-500">T</span>
              <button
                onClick={() => ajustarProgresso("temporada", -1)}
                disabled={salvando}
                className="rounded bg-white/10 p-1 hover:bg-white/20 disabled:opacity-50"
              >
                <Minus size={10} />
              </button>
              <span className="w-4 text-center tabular-nums">{filme.temporada_atual}</span>
              <button
                onClick={() => ajustarProgresso("temporada", 1)}
                disabled={salvando}
                className="rounded bg-white/10 p-1 hover:bg-white/20 disabled:opacity-50"
              >
                <Plus size={10} />
              </button>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-gray-500">E</span>
              <button
                onClick={() => ajustarProgresso("episodio", -1)}
                disabled={salvando}
                className="rounded bg-white/10 p-1 hover:bg-white/20 disabled:opacity-50"
              >
                <Minus size={10} />
              </button>
              <span className="w-4 text-center tabular-nums">{filme.episodio_atual}</span>
              <button
                onClick={() => ajustarProgresso("episodio", 1)}
                disabled={salvando}
                className="rounded bg-white/10 p-1 hover:bg-white/20 disabled:opacity-50"
              >
                <Plus size={10} />
              </button>
            </div>
          </div>
        )}

        {filme.atualizado_por && (
          <p className="mt-auto text-[10px] text-gray-500">Últ. atualização: {NOMES[filme.atualizado_por]}</p>
        )}
      </div>
    </div>
  );
}
