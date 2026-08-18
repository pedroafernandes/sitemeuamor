"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Bookmark, Film, Heart } from "lucide-react";
import { useUser, type Usuario } from "@/context/UserContext";
import { NOMES, INICIAIS, CORES } from "@/lib/usuarios";
import {
  atualizarStatusFilme,
  type FilmeSerie,
  type Resenha,
  type StatusFilme,
  type TemporadaResenha,
} from "@/lib/filmes";

const ORDEM_USUARIOS: Usuario[] = ["pedro", "nicoly"];

interface Props {
  filme: FilmeSerie;
  resenhas: Resenha[];
  temporadaResenhas: TemporadaResenha[];
  onAtualizar: (filme: FilmeSerie) => void;
  onAbrir: (filme: FilmeSerie) => void;
}

export default function CardFilme({ filme, resenhas, temporadaResenhas, onAtualizar, onAbrir }: Props) {
  const { usuario } = useUser();
  const [salvando, setSalvando] = useState(false);

  const notaPorUsuario: Partial<Record<Usuario, number>> = {};
  for (const u of ORDEM_USUARIOS) {
    if (filme.tipo === "filme") {
      const nota = resenhas.find((r) => r.usuario === u)?.nota;
      if (nota != null) notaPorUsuario[u] = nota;
    } else {
      const notas = temporadaResenhas.filter((t) => t.usuario === u).map((t) => t.nota).filter((n): n is number => n != null);
      if (notas.length) notaPorUsuario[u] = Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 2) / 2;
    }
  }

  async function alternarStatus(novoStatus: StatusFilme) {
    if (!usuario || salvando) return;
    setSalvando(true);
    await atualizarStatusFilme(filme.id, novoStatus, usuario);
    onAtualizar({ ...filme, status: novoStatus, atualizado_por: usuario });
    setSalvando(false);
    if (novoStatus === "assistido") onAbrir(filme);
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-white/5">
      <button
        onClick={() => onAbrir(filme)}
        className="relative aspect-2/3 w-full bg-white/10 text-left"
      >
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

        {Object.keys(notaPorUsuario).length > 0 && (
          <div className="absolute bottom-2 left-2 flex flex-col gap-1">
            {ORDEM_USUARIOS.map((u) => {
              const nota = notaPorUsuario[u];
              if (nota == null) return null;
              return (
                <span
                  key={u}
                  className="flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs font-medium text-white"
                >
                  {INICIAIS[u]} <Heart size={13} className="fill-pink-500 text-pink-500" /> {nota}
                </span>
              );
            })}
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <button onClick={() => onAbrir(filme)} className="text-left">
          <p className="line-clamp-2 text-base font-medium text-white hover:underline">{filme.titulo}</p>
        </button>

        <div className="flex gap-2">
          <button
            onClick={() => alternarStatus("assistido")}
            disabled={salvando}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm transition-colors disabled:opacity-50 ${
              filme.status === "assistido" ? "bg-green-600 text-white" : "bg-white/10 text-gray-300 hover:bg-white/20"
            }`}
          >
            <Check size={15} /> Já vimos
          </button>
          <button
            onClick={() => alternarStatus("queremos_ver")}
            disabled={salvando}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm transition-colors disabled:opacity-50 ${
              filme.status === "queremos_ver" ? "bg-yellow-600 text-white" : "bg-white/10 text-gray-300 hover:bg-white/20"
            }`}
          >
            <Bookmark size={15} /> Queremos ver
          </button>
        </div>

        {filme.atualizado_por && (
          <p className="mt-auto text-xs text-gray-500">Últ. atualização: {NOMES[filme.atualizado_por]}</p>
        )}
      </div>
    </div>
  );
}
