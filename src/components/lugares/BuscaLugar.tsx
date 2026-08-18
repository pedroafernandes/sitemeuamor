"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Search, Loader2, MapPin } from "lucide-react";
import { buscarLugares, type ResultadoLugar } from "@/lib/nominatim";

interface Props {
  onSelecionar: (resultado: ResultadoLugar) => void;
}

export default function BuscaLugar({ onSelecionar }: Props) {
  const [query, setQuery] = useState("");
  const [resultados, setResultados] = useState<ResultadoLugar[]>([]);
  const [buscando, startBusca] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function buscar(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setErro(null);
    startBusca(async () => {
      try {
        const dados = await buscarLugares(query);
        setResultados(dados);
      } catch (err) {
        setErro(err instanceof Error ? err.message : "Erro ao buscar lugar");
      }
    });
  }

  function selecionar(r: ResultadoLugar) {
    onSelecionar(r);
    setResultados([]);
    setQuery("");
  }

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={buscar} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar lugar (ex: K Sushi)..."
          className="flex-1 rounded-full bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
        />
        <button
          type="submit"
          disabled={buscando}
          className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-opacity disabled:opacity-50"
        >
          {buscando ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
          Buscar
        </button>
      </form>

      {erro && <p className="text-xs text-red-400">{erro}</p>}

      {resultados.length > 0 && (
        <div className="flex flex-col gap-1 rounded-lg bg-white/5 p-2">
          {resultados.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selecionar(r)}
              className="flex items-start gap-2 rounded-md px-2 py-2 text-left hover:bg-white/10"
            >
              <MapPin size={14} className="mt-0.5 shrink-0 text-gray-400" />
              <span className="min-w-0">
                <span className="block truncate text-sm text-white">{r.nome}</span>
                <span className="block truncate text-xs text-gray-400">{r.endereco}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
