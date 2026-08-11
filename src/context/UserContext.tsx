"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Usuario = "pedro" | "nicoly";

interface UserContextType {
  usuario: Usuario | null;
  loading: boolean;
  selecionarUsuario: (usuario: Usuario) => void;
  sair: () => void;
}

const STORAGE_KEY = "sitemeuamor:usuario";

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (salvo === "pedro" || salvo === "nicoly") {
      setUsuario(salvo);
    }
    setLoading(false);
  }, []);

  function selecionarUsuario(novoUsuario: Usuario) {
    localStorage.setItem(STORAGE_KEY, novoUsuario);
    setUsuario(novoUsuario);
  }

  function sair() {
    localStorage.removeItem(STORAGE_KEY);
    setUsuario(null);
  }

  return (
    <UserContext.Provider value={{ usuario, loading, selecionarUsuario, sair }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser deve ser usado dentro de UserProvider");
  }
  return context;
}
