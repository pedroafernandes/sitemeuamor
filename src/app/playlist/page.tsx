import { Music } from "lucide-react";

const PLAYLIST_ID = "30alOlph0jYQrGVe6X4Pn0";

export default function PlaylistPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gradient-to-b from-zinc-950 via-black to-zinc-950 px-4 py-16">
      <div className="flex flex-col items-center gap-2 text-center">
        <Music className="text-white/60" size={28} />
        <h1 className="text-2xl font-semibold text-white md:text-3xl">Nossa playlist</h1>
        <p className="text-sm text-gray-400">As músicas da gente, sempre por perto.</p>
      </div>

      <div className="w-full max-w-2xl overflow-hidden rounded-xl shadow-2xl shadow-black/50">
        <iframe
          src={`https://open.spotify.com/embed/playlist/${PLAYLIST_ID}?utm_source=generator&theme=0`}
          width="100%"
          height="600"
          style={{ border: 0 }}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      </div>
    </div>
  );
}
