"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Image as ImageIcon, Film, MapPin, Music, LogOut } from "lucide-react";
import { useUser } from "@/context/UserContext";

const LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/galeria", label: "Galeria", icon: ImageIcon },
  { href: "/filmes", label: "Filmes & Séries", icon: Film },
  { href: "/lugares", label: "Lugares", icon: MapPin },
  { href: "/playlist", label: "Playlist", icon: Music },
];

const NOMES: Record<string, string> = { pedro: "Pedro", nicoly: "Nicoly" };

export default function Navbar() {
  const pathname = usePathname();
  const { usuario, sair } = useUser();

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between gap-2 border-b border-white/10 bg-black/80 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-1 overflow-x-auto">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const ativo = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm transition-colors ${
                ativo ? "bg-white text-black" : "text-gray-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={16} />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        {usuario && <span className="hidden text-sm text-gray-300 sm:inline">{NOMES[usuario]}</span>}
        <button
          onClick={sair}
          title="Trocar perfil"
          className="flex items-center gap-2 rounded-full px-3 py-2 text-sm text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Trocar perfil</span>
        </button>
      </div>
    </nav>
  );
}
