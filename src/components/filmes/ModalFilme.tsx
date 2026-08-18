"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, Heart, Film, Loader2, ChevronDown } from "lucide-react";
import { useUser, type Usuario } from "@/context/UserContext";
import { NOMES } from "@/lib/usuarios";
import { buscarDetalhes, type DetalhesTitulo } from "@/lib/tmdb";
import { salvarResenha, salvarTemporadaResenha, type FilmeSerie, type Resenha, type TemporadaResenha } from "@/lib/filmes";

const ORDEM_USUARIOS: Usuario[] = ["pedro", "nicoly"];

interface Props {
  filme: FilmeSerie;
  resenhas: Resenha[];
  temporadaResenhas: TemporadaResenha[];
  onFechar: () => void;
  onAtualizarResenha: (resenha: Resenha) => void;
  onAtualizarTemporada: (temporada: TemporadaResenha) => void;
}

function formatarData(data: string) {
  return new Date(data).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function SeletorCoracoes({
  valor,
  onSelecionar,
  disabled,
  tamanho = 26,
}: {
  valor: number;
  onSelecionar?: (n: number) => void;
  disabled?: boolean;
  tamanho?: number;
}) {
  const interativo = !!onSelecionar;
  const [hover, setHover] = useState<number | null>(null);
  const valorExibido = interativo ? (hover ?? valor) : valor;

  return (
    <div className="flex items-center gap-2" onMouseLeave={() => interativo && setHover(null)}>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => {
          const preenchimento = Math.max(0, Math.min(1, valorExibido - (n - 1)));
          return (
            <div key={n} className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
              <Heart size={tamanho} className="absolute inset-0 text-gray-600" />
              <div className="absolute inset-0 overflow-hidden" style={{ width: `${preenchimento * 100}%` }}>
                <Heart size={tamanho} className="fill-pink-500 text-pink-500" />
              </div>
              {interativo && (
                <>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelecionar!(n - 0.5)}
                    onMouseEnter={() => setHover(n - 0.5)}
                    className="absolute left-0 top-0 h-full w-1/2"
                  />
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelecionar!(n)}
                    onMouseEnter={() => setHover(n)}
                    className="absolute right-0 top-0 h-full w-1/2"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>
      {interativo && valor > 0 && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelecionar!(0)}
          className="text-xs text-gray-500 hover:text-gray-300"
        >
          limpar
        </button>
      )}
      {!interativo && valor > 0 && <span className="text-sm text-gray-400">{valor}</span>}
    </div>
  );
}

interface EdicaoTemporada {
  nota: number;
  texto: string;
  episodios: number[];
}

function SecaoTemporada({
  filme,
  numero,
  nome,
  totalEpisodios,
  resenhas,
  usuario,
  onAtualizarTemporada,
}: {
  filme: FilmeSerie;
  numero: number;
  nome: string;
  totalEpisodios: number;
  resenhas: TemporadaResenha[];
  usuario: Usuario | null;
  onAtualizarTemporada: (temporada: TemporadaResenha) => void;
}) {
  const [aberta, setAberta] = useState(false);
  const propria = resenhas.find((r) => r.usuario === usuario);
  const [edicao, setEdicao] = useState<EdicaoTemporada>({
    nota: propria?.nota ?? 0,
    texto: propria?.texto ?? "",
    episodios: propria?.episodios_vistos ?? [],
  });
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (!usuario || salvando) return;
    setSalvando(true);
    const salvo = await salvarTemporadaResenha(
      filme.id,
      usuario,
      numero,
      edicao.nota || null,
      edicao.texto || null,
      edicao.episodios,
    );
    onAtualizarTemporada(salvo);
    setSalvando(false);
  }

  function alternarEpisodio(ep: number) {
    setEdicao((prev) => ({
      ...prev,
      episodios: prev.episodios.includes(ep)
        ? prev.episodios.filter((e) => e !== ep)
        : [...prev.episodios, ep].sort((a, b) => a - b),
    }));
  }

  return (
    <div className="overflow-hidden rounded-lg bg-white/5">
      <button
        onClick={() => setAberta((v) => !v)}
        className="flex w-full items-center justify-between px-3 py-2 text-left"
      >
        <span className="text-sm font-medium text-white">{nome || `Temporada ${numero}`}</span>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          {edicao.episodios.length > 0 && (
            <span>
              {edicao.episodios.length}/{totalEpisodios} eps
            </span>
          )}
          <ChevronDown size={14} className={`transition-transform ${aberta ? "rotate-180" : ""}`} />
        </div>
      </button>

      {aberta && (
        <div className="flex flex-col gap-3 border-t border-white/10 p-3">
          <div>
            <p className="mb-1 text-xs text-gray-500">Episódios vistos</p>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: totalEpisodios }, (_, i) => i + 1).map((ep) => (
                <button
                  key={ep}
                  onClick={() => alternarEpisodio(ep)}
                  className={`flex h-6 w-6 items-center justify-center rounded text-[10px] tabular-nums transition-colors ${
                    edicao.episodios.includes(ep)
                      ? "bg-green-600 text-white"
                      : "bg-white/10 text-gray-400 hover:bg-white/20"
                  }`}
                >
                  {ep}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Sua nota</span>
            <SeletorCoracoes
              valor={edicao.nota}
              onSelecionar={(n) => setEdicao((prev) => ({ ...prev, nota: n }))}
              disabled={salvando}
            />
          </div>

          <textarea
            value={edicao.texto}
            onChange={(e) => setEdicao((prev) => ({ ...prev, texto: e.target.value }))}
            placeholder="Resenha dessa temporada..."
            rows={2}
            className="w-full resize-none rounded-md bg-white/10 px-2 py-1.5 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
          />

          <button
            onClick={salvar}
            disabled={salvando}
            className="flex items-center justify-center gap-2 self-end rounded-full bg-white px-3 py-1.5 text-xs font-medium text-black disabled:opacity-50"
          >
            {salvando && <Loader2 size={12} className="animate-spin" />}
            Salvar temporada
          </button>

          {resenhas
            .filter((r) => r.usuario !== usuario)
            .map((r) => (
              <div key={r.usuario} className="rounded-md bg-white/5 p-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white">{NOMES[r.usuario]}</span>
                  <SeletorCoracoes valor={r.nota ?? 0} />
                </div>
                <p className="mt-1 text-[10px] text-gray-500">
                  {r.episodios_vistos.length}/{totalEpisodios} eps vistos
                </p>
                {r.texto && <p className="mt-1 whitespace-pre-wrap text-xs text-gray-300">{r.texto}</p>}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default function ModalFilme({
  filme,
  resenhas,
  temporadaResenhas,
  onFechar,
  onAtualizarResenha,
  onAtualizarTemporada,
}: Props) {
  const { usuario } = useUser();
  const [detalhes, setDetalhes] = useState<DetalhesTitulo | null>(null);
  const [salvando, setSalvando] = useState(false);
  const resenhaPropria = resenhas.find((r) => r.usuario === usuario);
  const [nota, setNota] = useState(resenhaPropria?.nota ?? 0);
  const [texto, setTexto] = useState(resenhaPropria?.texto ?? "");

  useEffect(() => {
    buscarDetalhes(filme.tmdb_id, filme.tipo).then(setDetalhes);
  }, [filme.tmdb_id, filme.tipo]);

  async function salvar() {
    if (!usuario || salvando) return;
    setSalvando(true);
    const salva = await salvarResenha(filme.id, usuario, nota || null, texto || null);
    onAtualizarResenha(salva);
    setSalvando(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      onClick={onFechar}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-y-auto rounded-t-2xl bg-neutral-900 sm:rounded-2xl"
      >
        <div className="flex items-start gap-3 p-4">
          <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded bg-white/10">
            {filme.poster_path ? (
              <Image src={filme.poster_path} alt={filme.titulo} fill className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Film className="text-white/30" size={20} />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-white">{filme.titulo}</h2>
            <p className="mt-1 text-xs text-gray-400">
              {detalhes === null
                ? "Carregando gêneros..."
                : detalhes.generos.length
                  ? detalhes.generos.join(", ")
                  : "Gênero não encontrado"}
            </p>
          </div>
          <button onClick={onFechar} className="rounded-full p-1 text-gray-400 hover:bg-white/10 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {filme.tipo === "serie" ? (
          <div className="flex flex-col gap-2 border-t border-white/10 p-4">
            {detalhes === null ? (
              <p className="text-sm text-gray-500">Carregando temporadas...</p>
            ) : detalhes.temporadas.length === 0 ? (
              <p className="text-sm text-gray-500">Nenhuma temporada encontrada.</p>
            ) : (
              detalhes.temporadas.map((t) => (
                <SecaoTemporada
                  key={t.numero}
                  filme={filme}
                  numero={t.numero}
                  nome={t.nome}
                  totalEpisodios={t.totalEpisodios}
                  resenhas={temporadaResenhas.filter((r) => r.temporada === t.numero)}
                  usuario={usuario}
                  onAtualizarTemporada={onAtualizarTemporada}
                />
              ))
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4 border-t border-white/10 p-4">
            {ORDEM_USUARIOS.map((u) => {
              const propria = u === usuario;
              const resenhaDoUsuario = propria ? undefined : resenhas.find((r) => r.usuario === u);

              return (
                <div key={u} className="rounded-lg bg-white/5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{NOMES[u]}</span>
                    {propria ? (
                      <SeletorCoracoes valor={nota} onSelecionar={setNota} disabled={salvando} />
                    ) : (
                      <SeletorCoracoes valor={resenhaDoUsuario?.nota ?? 0} />
                    )}
                  </div>

                  {propria ? (
                    <div className="mt-2 flex flex-col gap-2">
                      <textarea
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        placeholder="Escreve sua resenha..."
                        rows={3}
                        className="w-full resize-none rounded-md bg-white/10 px-2 py-1.5 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
                      />
                      <button
                        onClick={salvar}
                        disabled={salvando}
                        className="flex items-center justify-center gap-2 self-end rounded-full bg-white px-3 py-1.5 text-xs font-medium text-black disabled:opacity-50"
                      >
                        {salvando && <Loader2 size={12} className="animate-spin" />}
                        Salvar resenha
                      </button>
                      {resenhaPropria && (
                        <p className="text-[10px] text-gray-500">Logado em {formatarData(resenhaPropria.created_at)}</p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2">
                      {resenhaDoUsuario?.texto ? (
                        <p className="whitespace-pre-wrap text-sm text-gray-300">{resenhaDoUsuario.texto}</p>
                      ) : (
                        <p className="text-sm text-gray-500">Ainda não avaliou.</p>
                      )}
                      {resenhaDoUsuario && (
                        <p className="mt-1 text-[10px] text-gray-500">Logado em {formatarData(resenhaDoUsuario.created_at)}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
