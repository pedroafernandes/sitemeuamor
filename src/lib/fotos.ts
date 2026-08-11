export interface Foto {
  id: string;
  url: string;
  descricao: string;
}

// Mock local. Quando ligar no Supabase Storage, trocar por algo como:
//
// const { data } = await supabase.storage.from("fotos").list();
// return data.map((arquivo) => ({
//   id: arquivo.id,
//   url: supabase.storage.from("fotos").getPublicUrl(arquivo.name).data.publicUrl,
//   descricao: arquivo.name,
// }));
export async function getFotos(): Promise<Foto[]> {
  return [
    { id: "1", url: "/galeria/praia.jpeg", descricao: "Praia" },
    { id: "2", url: "/galeria/carro.jpeg", descricao: "No carro" },
    { id: "3", url: "/galeria/casapolly.jpeg", descricao: "Casa da Polly" },
    { id: "4", url: "/galeria/elevador.jpeg", descricao: "No elevador" },
    { id: "5", url: "/galeria/herois.jpeg", descricao: "Fantasiados" },
    { id: "6", url: "/galeria/brasil.jpeg", descricao: "Brasil" },
    { id: "7", url: "/galeria/festa50.jpeg", descricao: "Festa dos 50" },
    { id: "8", url: "/galeria/porres.jpeg", descricao: "Resenha" },
    { id: "9", url: "/galeria/estudantes.jpeg", descricao: "Vida de estudante" },
    { id: "10", url: "/galeria/dirigindo.jpeg", descricao: "Dirigindo por aí" },
    { id: "11", url: "/galeria/rockeiros.jpeg", descricao: "Modo rockeiro" },
    { id: "12", url: "/galeria/amazonhacking.jpeg", descricao: "Amazon Hacking" },
  ];
}
