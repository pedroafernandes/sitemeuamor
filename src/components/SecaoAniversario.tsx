"use client";

import { useEffect, useState } from "react";
import { differenceInCalendarMonths } from "date-fns";
import { Heart } from "lucide-react";
import Countdown from "@/components/Countdown";
import { DATA_INICIO_NAMORO, DATA_UM_ANO } from "@/lib/relacionamento";

export default function SecaoAniversario() {
  const [mesversario, setMesversario] = useState<number | null>(null);

  useEffect(() => {
    const hoje = new Date();
    const forcado = new URLSearchParams(window.location.search).has("diaEspecial");
    if (!forcado && hoje.getDate() !== 20) return;

    const meses = differenceInCalendarMonths(hoje, new Date(DATA_INICIO_NAMORO));
    if (meses > 0) setMesversario(meses);
  }, []);

  if (mesversario !== null) {
    return (
      <p className="flex flex-wrap items-center justify-center gap-2 text-center text-2xl font-medium text-pink-300 drop-shadow-lg md:text-3xl">
        Feliz {mesversario} {mesversario === 1 ? "mês" : "meses"}, amor! Te amo muito
        <Heart className="fill-pink-400 text-pink-400" size={26} />
      </p>
    );
  }

  return (
    <>
      <p className="text-lg text-white/90 md:text-xl">Faltam para completarmos 1 ano</p>
      <Countdown dataAlvo={DATA_UM_ANO} />
    </>
  );
}
