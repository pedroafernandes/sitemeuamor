"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Camera, X } from "lucide-react";
import type { Foto } from "@/lib/fotos";

export default function GaleriaGrid({ fotos }: { fotos: Foto[] }) {
  const [selecionada, setSelecionada] = useState<Foto | null>(null);

  useEffect(() => {
    if (!selecionada) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelecionada(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selecionada]);

  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {fotos.map((foto) => (
          <button
            key={foto.id}
            onClick={() => foto.url && setSelecionada(foto)}
            className="group relative aspect-square overflow-hidden rounded-lg bg-white/5 text-left"
          >
            {foto.url ? (
              <Image
                src={foto.url}
                alt={foto.descricao}
                fill
                className="object-cover transition-transform duration-200 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-white/10 to-white/5">
                <Camera className="text-white/30" size={28} />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-2">
              <p className="truncate text-xs text-white/90">{foto.descricao}</p>
            </div>
          </button>
        ))}
      </div>

      {selecionada && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelecionada(null)}
        >
          <button
            onClick={() => setSelecionada(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X size={24} />
          </button>

          <div
            className="relative flex max-h-[85vh] w-full max-w-4xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-[75vh] w-full">
              <Image src={selecionada.url} alt={selecionada.descricao} fill className="object-contain" />
            </div>
            {selecionada.descricao && (
              <p className="mt-3 text-center text-sm text-white/80">{selecionada.descricao}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
