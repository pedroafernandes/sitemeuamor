"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { adicionarLugar, type StatusLugar } from "@/lib/lugares";

interface Props {
  pin: { lat: number; lng: number };
  inicial?: { nome?: string; categoria?: string; descricao?: string };
  onSalvo: () => void;
  onCancelar: () => void;
}

export default function NovoLugarForm({ pin, inicial, onSalvo, onCancelar }: Props) {
  const { usuario } = useUser();
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [categoria, setCategoria] = useState(inicial?.categoria ?? "");
  const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
  const [status, setStatus] = useState<StatusLugar>("queremos_ir");
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (!usuario || !nome.trim() || salvando) return;

    setSalvando(true);
    await adicionarLugar({
      nome: nome.trim(),
      categoria: categoria.trim(),
      descricao: descricao.trim(),
      latitude: pin.lat,
      longitude: pin.lng,
      status,
      usuario,
    });
    setSalvando(false);
    onSalvo();
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-3 rounded-lg bg-white/5 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-white">Novo lugar</p>
        <button type="button" onClick={onCancelar} className="text-gray-400 hover:text-white">
          <X size={16} />
        </button>
      </div>

      <p className="text-xs text-gray-500">
        {pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}
      </p>

      <input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Nome do lugar"
        required
        className="rounded-full bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
      />
      <input
        value={categoria}
        onChange={(e) => setCategoria(e.target.value)}
        placeholder="Categoria (restaurante, café...)"
        className="rounded-full bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
      />
      <textarea
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
        placeholder="Descrição (opcional)"
        rows={2}
        className="rounded-lg bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 outline-none focus:bg-white/20"
      />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setStatus("ja_fomos")}
          className={`flex-1 rounded-full px-3 py-2 text-xs transition-colors ${
            status === "ja_fomos" ? "bg-green-600 text-white" : "bg-white/10 text-gray-300 hover:bg-white/20"
          }`}
        >
          Já fomos
        </button>
        <button
          type="button"
          onClick={() => setStatus("queremos_ir")}
          className={`flex-1 rounded-full px-3 py-2 text-xs transition-colors ${
            status === "queremos_ir" ? "bg-yellow-600 text-white" : "bg-white/10 text-gray-300 hover:bg-white/20"
          }`}
        >
          Queremos ir
        </button>
      </div>

      <button
        type="submit"
        disabled={salvando || !nome.trim()}
        className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-opacity disabled:opacity-50"
      >
        {salvando ? "Salvando..." : "Salvar lugar"}
      </button>
    </form>
  );
}
