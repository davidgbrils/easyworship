import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ambilLagu, simpanLagu } from "@/api/services";
import { splitLyricsToSlides } from "@/lib/splitLyrics";

export function SongsPage() {
  const [q, setQ] = useState("");
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState("Umum");
  const [lirik, setLirik] = useState("");

  const lagu = useQuery({ queryKey: ["songs", q], queryFn: () => ambilLagu(q) });
  const tambah = useMutation({
    mutationFn: simpanLagu,
    onSuccess: () => {
      setJudul("");
      setLirik("");
      lagu.refetch();
    }
  });

  const hasilSplit = useMemo(() => splitLyricsToSlides(lirik), [lirik]);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="panel p-4">
        <p className="mb-3 font-semibold">Database Lagu</p>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="mb-3 w-full rounded border border-white/20 bg-black/20 px-3 py-2"
          placeholder="Cari lagu..."
        />
        <div className="max-h-[420px] space-y-2 overflow-auto">
          {lagu.data?.map((item) => (
            <article key={item.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
              <p className="font-semibold">{item.judul}</p>
              <p className="text-xs text-white/70">Kategori: {item.kategori}</p>
              <p className="mt-1 line-clamp-3 text-sm text-white/80">{item.lirik}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel p-4">
        <p className="mb-3 font-semibold">Tambah Lagu + Auto Format Lirik</p>
        <div className="space-y-3">
          <input
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            className="w-full rounded border border-white/20 bg-black/20 px-3 py-2"
            placeholder="Judul lagu"
          />
          <input
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="w-full rounded border border-white/20 bg-black/20 px-3 py-2"
            placeholder="Kategori"
          />
          <textarea
            value={lirik}
            onChange={(e) => setLirik(e.target.value)}
            rows={8}
            className="w-full rounded border border-white/20 bg-black/20 px-3 py-2"
            placeholder="Setiap ENTER akan menjadi 1 slide"
          />

          <button
            onClick={() => tambah.mutate({ judul, lirik, kategori })}
            className="rounded bg-aksen px-4 py-2 font-bold text-black"
          >
            Simpan Lagu
          </button>

          <div className="rounded-lg border border-white/10 bg-black/25 p-3">
            <p className="mb-2 text-sm font-semibold">Preview Split Slide</p>
            <div className="space-y-1 text-sm text-white/80">
              {hasilSplit.map((line, idx) => (
                <p key={`${line}-${idx}`}>Slide {idx + 1}: {line}</p>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
