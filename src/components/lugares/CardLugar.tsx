"use client";

import { useState } from "react";
import { Check, Bookmark, MapPin } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { atualizarStatusLugar, type Lugar, type StatusLugar } from "@/lib/lugares";

const NOMES: Record<string, string> = { pedro: "Pedro", nicoly: "Nicoly" };
const INICIAIS: Record<string, string> = { pedro: "P", nicoly: "N" };
const CORES: Record<string, string> = { pedro: "bg-blue-600", nicoly: "bg-pink-600" };

interface Props {
  lugar: Lugar;
  onAtualizar: (lugar: Lugar) => void;
}

export default function CardLugar({ lugar, onAtualizar }: Props) {
  const { usuario } = useUser();
  const [salvando, setSalvando] = useState(false);

  async function alternarStatus(novoStatus: StatusLugar) {
    if (!usuario || salvando) return;
    setSalvando(true);
    await atualizarStatusLugar(lugar.id, novoStatus, usuario);
    onAtualizar({ ...lugar, status: novoStatus, atualizado_por: usuario });
    setSalvando(false);
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-white/5 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <MapPin size={16} className="mt-0.5 shrink-0 text-white/40" />
          <div>
            <p className="text-sm font-medium text-white">{lugar.nome}</p>
            {lugar.categoria && <p className="text-xs text-gray-500">{lugar.categoria}</p>}
          </div>
        </div>
        <span
          title={`Adicionado por ${NOMES[lugar.adicionado_por]}`}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${CORES[lugar.adicionado_por]}`}
        >
          {INICIAIS[lugar.adicionado_por]}
        </span>
      </div>

      {lugar.descricao && <p className="text-xs text-gray-400">{lugar.descricao}</p>}

      <div className="mt-1 flex gap-2">
        <button
          onClick={() => alternarStatus("ja_fomos")}
          disabled={salvando}
          className={`flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1 text-xs transition-colors disabled:opacity-50 ${
            lugar.status === "ja_fomos" ? "bg-green-600 text-white" : "bg-white/10 text-gray-300 hover:bg-white/20"
          }`}
        >
          <Check size={12} /> Já fomos
        </button>
        <button
          onClick={() => alternarStatus("queremos_ir")}
          disabled={salvando}
          className={`flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1 text-xs transition-colors disabled:opacity-50 ${
            lugar.status === "queremos_ir" ? "bg-yellow-600 text-white" : "bg-white/10 text-gray-300 hover:bg-white/20"
          }`}
        >
          <Bookmark size={12} /> Queremos ir
        </button>
      </div>

      {lugar.atualizado_por && (
        <p className="text-[10px] text-gray-500">Últ. atualização: {NOMES[lugar.atualizado_por]}</p>
      )}
    </div>
  );
}
