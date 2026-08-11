import Image from "next/image";
import { Camera } from "lucide-react";
import { getFotos } from "@/lib/fotos";

export default async function GaleriaPage() {
  const fotos = await getFotos();

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white md:px-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Galeria</h1>
      <p className="mt-1 text-gray-400">Nossos momentos.</p>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {fotos.map((foto) => (
          <div
            key={foto.id}
            className="group relative aspect-square overflow-hidden rounded-lg bg-white/5"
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
          </div>
        ))}
      </div>
    </div>
  );
}
