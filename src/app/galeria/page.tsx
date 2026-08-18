import { getFotos } from "@/lib/fotos";
import GaleriaGrid from "@/components/galeria/GaleriaGrid";

export default async function GaleriaPage() {
  const fotos = await getFotos();

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white md:px-8">
      <h1 className="text-2xl font-semibold md:text-3xl">Galeria</h1>
      <p className="mt-1 text-gray-400">Nossos momentos.</p>

      <GaleriaGrid fotos={fotos} />
    </div>
  );
}
