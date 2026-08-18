"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { getLugares, type Lugar } from "@/lib/lugares";
import type { ResultadoLugar } from "@/lib/nominatim";
import NovoLugarForm from "@/components/lugares/NovoLugarForm";
import CardLugar from "@/components/lugares/CardLugar";
import BuscaLugar from "@/components/lugares/BuscaLugar";

const MapaLugares = dynamic(() => import("@/components/lugares/MapaLugares"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">
      Carregando mapa...
    </div>
  ),
});

export default function LugaresPage() {
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [novoPin, setNovoPin] = useState<{ lat: number; lng: number } | null>(null);
  const [dadosIniciais, setDadosIniciais] = useState<{ nome?: string; categoria?: string; descricao?: string } | undefined>();

  function selecionarResultadoBusca(r: ResultadoLugar) {
    setNovoPin({ lat: r.lat, lng: r.lng });
    setDadosIniciais({ nome: r.nome, categoria: r.categoria ?? undefined, descricao: r.endereco });
  }

  async function carregarLugares() {
    const dados = await getLugares();
    setLugares(dados);
  }

  useEffect(() => {
    carregarLugares().finally(() => setCarregando(false));
  }, []);

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white md:px-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Lugares</h1>
      <p className="mt-1 text-gray-400">Busca o nome do lugar ou clica no mapa pra adicionar.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <BuscaLugar onSelecionar={selecionarResultadoBusca} />

          <div className="h-[400px] overflow-hidden rounded-lg md:h-[500px]">
            <MapaLugares
              lugares={lugares}
              novoPin={novoPin}
              onClicarMapa={(lat, lng) => {
                setDadosIniciais(undefined);
                setNovoPin({ lat, lng });
              }}
            />
          </div>

          {novoPin && (
            <NovoLugarForm
              key={`${novoPin.lat}-${novoPin.lng}`}
              pin={novoPin}
              inicial={dadosIniciais}
              onCancelar={() => {
                setNovoPin(null);
                setDadosIniciais(undefined);
              }}
              onSalvo={() => {
                setNovoPin(null);
                setDadosIniciais(undefined);
                carregarLugares();
              }}
            />
          )}
        </div>

        <div className="flex flex-col gap-3">
          {carregando ? (
            <p className="text-gray-500">Carregando...</p>
          ) : lugares.length === 0 ? (
            <p className="text-gray-500">Nenhum lugar ainda. Clica no mapa pra adicionar.</p>
          ) : (
            lugares.map((lugar) => (
              <CardLugar
                key={lugar.id}
                lugar={lugar}
                onAtualizar={(atualizado) =>
                  setLugares((prev) => prev.map((l) => (l.id === atualizado.id ? atualizado : l)))
                }
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
