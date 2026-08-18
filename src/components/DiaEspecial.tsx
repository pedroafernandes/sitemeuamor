"use client";

import { useEffect, useMemo, useState } from "react";
import { Heart } from "lucide-react";

const DIA_ESPECIAL = 20;
const CORES_CONFETE = ["#ec4899", "#f472b6", "#facc15", "#f87171", "#a78bfa", "#60a5fa"];

function useEhDiaEspecial() {
  const [dia, setDia] = useState<number | null>(null);
  const [forcado, setForcado] = useState(false);

  useEffect(() => {
    function atualizar() {
      setDia(new Date().getDate());
    }
    atualizar();
    const id = setInterval(atualizar, 60_000);
    setForcado(new URLSearchParams(window.location.search).has("diaEspecial"));
    return () => clearInterval(id);
  }, []);

  return forcado || dia === DIA_ESPECIAL;
}

export default function DiaEspecial() {
  const ativo = useEhDiaEspecial();

  const confetes = useMemo(
    () =>
      Array.from({ length: 45 }, (_, i) => ({
        id: i,
        esquerda: Math.random() * 100,
        atraso: Math.random() * 6,
        duracao: 5 + Math.random() * 4,
        cor: CORES_CONFETE[i % CORES_CONFETE.length],
        rotacao: Math.random() * 360,
      })),
    [],
  );

  const coracoes = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        esquerda: Math.random() * 100,
        atraso: Math.random() * 8,
        duracao: 7 + Math.random() * 5,
        tamanho: 14 + Math.random() * 18,
      })),
    [],
  );

  if (!ativo) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {confetes.map((c) => (
        <span
          key={`confete-${c.id}`}
          className="absolute -top-5 block h-2.5 w-1.5"
          style={{
            left: `${c.esquerda}%`,
            backgroundColor: c.cor,
            animation: `dia-especial-cair ${c.duracao}s linear ${c.atraso}s infinite`,
            transform: `rotate(${c.rotacao}deg)`,
          }}
        />
      ))}
      {coracoes.map((h) => (
        <Heart
          key={`coracao-${h.id}`}
          size={h.tamanho}
          className="absolute -bottom-8 fill-pink-500 text-pink-500 opacity-80"
          style={{
            left: `${h.esquerda}%`,
            animation: `dia-especial-subir ${h.duracao}s ease-in ${h.atraso}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
