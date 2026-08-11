import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Countdown from "@/components/Countdown";

// data que comecamos a namorar
const DATA_INICIO_NAMORO = "2026-05-20T00:00:00";
// aniversario de 1 ano (alvo do countdown)
const DATA_UM_ANO = "2027-05-20T00:00:00";

export default function Home() {
  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center bg-black bg-cover bg-center px-4 text-center"
      style={{ backgroundImage: "url('/hero.jpg')" }}
    >
      {/* Trocar /public/hero.jpg pela nossa foto — imagem de fundo cobre a tela toda */}
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 flex flex-col items-center gap-8">
        <h1 className="font-serif text-4xl italic tracking-wide text-white drop-shadow-lg md:text-6xl">
          Pedro &amp; Nicoly
        </h1>
        <p className="text-sm text-white/70 md:text-base">
          Juntos desde {format(new Date(DATA_INICIO_NAMORO), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
        <p className="text-lg text-white/90 md:text-xl">Faltam para completarmos 1 ano</p>
        <Countdown dataAlvo={DATA_UM_ANO} />
      </div>
    </div>
  );
}
