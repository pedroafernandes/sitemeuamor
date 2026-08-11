"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Bookmark, Loader2, Film } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { adicionarFilmeSerie, type StatusFilme } from "@/lib/filmes";
import type { ResultadoBusca } from "@/lib/tmdb";

interface Props {
  resultado: ResultadoBusca;
  onAdicionado: () => void;
}

export default function ResultadoBuscaCard({ resultado, onAdicionado }: Props) {
  const { usuario } = useUser();
  const [salvando, setSalvando] = useState<StatusFilme | null>(null);

  async function adicionar(status: StatusFilme) {
    if (!usuario || salvando) return;
    setSalvando(status);
    await adicionarFilmeSerie({
      tmdbId: resultado.tmdbId,
      tipo: resultado.tipo,
      titulo: resultado.titulo,
      posterUrl: resultado.posterUrl,
      status,
      usuario,
    });
    onAdicionado();
    setSalvando(null);
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-white/5">
      <div className="relative aspect-2/3 w-full bg-white/10">
        {resultado.posterUrl ? (
          <Image src={resultado.posterUrl} alt={resultado.titulo} fill className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Film className="text-white/30" size={28} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="line-clamp-2 text-sm font-medium text-white">
          {resultado.titulo}
          {resultado.ano && <span className="text-gray-400"> ({resultado.ano})</span>}
        </p>

        <div className="mt-auto flex gap-2">
          <button
            onClick={() => adicionar("assistido")}
            disabled={!!salvando}
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-white/10 px-2 py-1 text-xs text-gray-200 transition-colors hover:bg-green-600 hover:text-white disabled:opacity-50"
          >
            {salvando === "assistido" ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Check size={12} />
            )}
            Já vimos
          </button>
          <button
            onClick={() => adicionar("queremos_ver")}
            disabled={!!salvando}
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-white/10 px-2 py-1 text-xs text-gray-200 transition-colors hover:bg-yellow-600 hover:text-white disabled:opacity-50"
          >
            {salvando === "queremos_ver" ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Bookmark size={12} />
            )}
            Queremos ver
          </button>
        </div>
      </div>
    </div>
  );
}
