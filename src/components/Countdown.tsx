"use client";

import { useEffect, useState } from "react";

interface Props {
  dataAlvo: string;
}

interface TempoRestante {
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
}

function calcularTempoRestante(dataAlvo: string): TempoRestante {
  const diff = Math.max(0, new Date(dataAlvo).getTime() - Date.now());
  const segundosTotais = Math.floor(diff / 1000);
  return {
    dias: Math.floor(segundosTotais / 86400),
    horas: Math.floor((segundosTotais % 86400) / 3600),
    minutos: Math.floor((segundosTotais % 3600) / 60),
    segundos: segundosTotais % 60,
  };
}

export default function Countdown({ dataAlvo }: Props) {
  // comeca null pra nao divergir do server na hidratacao (Date.now() muda a cada render)
  const [tempo, setTempo] = useState<TempoRestante | null>(null);

  useEffect(() => {
    setTempo(calcularTempoRestante(dataAlvo));
    const intervalo = setInterval(() => {
      setTempo(calcularTempoRestante(dataAlvo));
    }, 1000);
    return () => clearInterval(intervalo);
  }, [dataAlvo]);

  if (!tempo) return null;

  const unidades = [
    { valor: tempo.dias, label: "dias" },
    { valor: tempo.horas, label: "horas" },
    { valor: tempo.minutos, label: "min" },
    { valor: tempo.segundos, label: "seg" },
  ];

  return (
    <div className="flex gap-4 md:gap-8">
      {unidades.map((u) => (
        <div key={u.label} className="flex flex-col items-center">
          <span className="text-4xl font-bold tabular-nums text-white drop-shadow-lg md:text-6xl">
            {String(u.valor).padStart(2, "0")}
          </span>
          <span className="text-xs uppercase tracking-widest text-white/70 md:text-sm">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
