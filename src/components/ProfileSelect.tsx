"use client";

import { useUser, type Usuario } from "@/context/UserContext";

const PERFIS: { id: Usuario; nome: string; inicial: string; gradiente: string }[] = [
  { id: "pedro", nome: "Pedro", inicial: "P", gradiente: "from-blue-500 to-indigo-700" },
  { id: "nicoly", nome: "Nicoly", inicial: "N", gradiente: "from-pink-500 to-rose-700" },
];

export default function ProfileSelect() {
  const { selecionarUsuario } = useUser();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 bg-black px-4">
      <h1 className="text-3xl font-semibold tracking-wide text-white md:text-4xl">
        Quem está acessando?
      </h1>

      <div className="flex gap-8 md:gap-12">
        {PERFIS.map((perfil) => (
          <button
            key={perfil.id}
            onClick={() => selecionarUsuario(perfil.id)}
            className="group flex flex-col items-center gap-3"
          >
            {/* Trocar por <Image src="/avatars/{perfil.id}.jpg" ... /> quando tiver foto real */}
            <span
              className={`flex h-28 w-28 items-center justify-center rounded-lg bg-gradient-to-br text-4xl font-bold text-white transition-transform duration-200 group-hover:scale-105 group-hover:ring-4 group-hover:ring-white md:h-36 md:w-36 md:text-5xl ${perfil.gradiente}`}
            >
              {perfil.inicial}
            </span>
            <span className="text-lg text-gray-300 transition-colors group-hover:text-white">
              {perfil.nome}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
