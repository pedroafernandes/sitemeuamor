"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { Search, Loader2 } from "lucide-react";
import { buscarTitulos, type ResultadoBusca } from "@/lib/tmdb";
import {
  getFilmesSeries,
  getResenhas,
  getTemporadaResenhas,
  type FilmeSerie,
  type Resenha,
  type TemporadaResenha,
} from "@/lib/filmes";
import ResultadoBuscaCard from "@/components/filmes/ResultadoBuscaCard";
import CardFilme from "@/components/filmes/CardFilme";
import ModalFilme from "@/components/filmes/ModalFilme";

export default function FilmesPage() {
  const [query, setQuery] = useState("");
  const [resultados, setResultados] = useState<ResultadoBusca[]>([]);
  const [buscando, startBusca] = useTransition();

  const [filmes, setFilmes] = useState<FilmeSerie[]>([]);
  const [resenhas, setResenhas] = useState<Resenha[]>([]);
  const [temporadaResenhas, setTemporadaResenhas] = useState<TemporadaResenha[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filmeAberto, setFilmeAberto] = useState<FilmeSerie | null>(null);

  async function carregarFilmes() {
    const [dados, resenhasDados, temporadaDados] = await Promise.all([
      getFilmesSeries(),
      getResenhas(),
      getTemporadaResenhas(),
    ]);
    setFilmes(dados);
    setResenhas(resenhasDados);
    setTemporadaResenhas(temporadaDados);
  }

  useEffect(() => {
    carregarFilmes().finally(() => setCarregando(false));
  }, []);

  function buscar(e: FormEvent) {
    e.preventDefault();
    startBusca(async () => {
      const dados = await buscarTitulos(query);
      setResultados(dados);
    });
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white md:px-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Filmes & Séries</h1>
      <p className="mt-1 text-gray-400">Busca no TMDB e nossa lista.</p>

      <form onSubmit={buscar} className="mt-6 flex max-w-lg gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar filme ou série..."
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

      {resultados.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-400">Resultados</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {resultados.map((r) => (
              <ResultadoBuscaCard key={`${r.tipo}-${r.tmdbId}`} resultado={r} onAdicionado={carregarFilmes} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-400">Nossa lista</h2>
        {carregando ? (
          <p className="text-gray-500">Carregando...</p>
        ) : filmes.length === 0 ? (
          <p className="text-gray-500">Nada adicionado ainda. Busca algo aí em cima.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filmes.map((filme) => (
              <CardFilme
                key={filme.id}
                filme={filme}
                resenhas={resenhas.filter((r) => r.filme_id === filme.id)}
                temporadaResenhas={temporadaResenhas.filter((r) => r.filme_id === filme.id)}
                onAtualizar={(atualizado) =>
                  setFilmes((prev) => prev.map((f) => (f.id === atualizado.id ? atualizado : f)))
                }
                onAbrir={setFilmeAberto}
              />
            ))}
          </div>
        )}
      </section>

      {filmeAberto && (
        <ModalFilme
          filme={filmeAberto}
          resenhas={resenhas.filter((r) => r.filme_id === filmeAberto.id)}
          temporadaResenhas={temporadaResenhas.filter((r) => r.filme_id === filmeAberto.id)}
          onFechar={() => setFilmeAberto(null)}
          onAtualizarResenha={(resenha) =>
            setResenhas((prev) => {
              const existe = prev.some((r) => r.id === resenha.id);
              return existe ? prev.map((r) => (r.id === resenha.id ? resenha : r)) : [...prev, resenha];
            })
          }
          onAtualizarTemporada={(temporada) =>
            setTemporadaResenhas((prev) => {
              const existe = prev.some((r) => r.id === temporada.id);
              return existe ? prev.map((r) => (r.id === temporada.id ? temporada : r)) : [...prev, temporada];
            })
          }
        />
      )}
    </div>
  );
}
