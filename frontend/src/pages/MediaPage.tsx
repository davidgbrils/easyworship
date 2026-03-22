import { useEffect, useState } from "react";
import { ambilMedia } from "@/api/services";
import { supabase } from "@/lib/supabase";
import type { MediaItem } from "@easyworship/shared";

export function MediaPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    ambilMedia().then(setMedia).catch(() => undefined);
  }, []);

  async function onUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    const path = `uploads/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("media").upload(path, file, { upsert: false });
    setUploading(false);
    if (error) {
      alert(`Gagal upload: ${error.message}`);
    } else {
      alert("Upload berhasil. Refresh daftar media untuk sinkron.");
    }
  }

  return (
    <div className="panel p-4">
      <p className="mb-3 font-semibold">Media Manager (gambar/video/audio)</p>
      <input type="file" onChange={(e) => void onUpload(e.target.files?.[0] ?? null)} className="mb-4" />
      {uploading && <p className="mb-2 text-sm text-aksen">Sedang upload...</p>}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {media.map((item) => (
          <article key={item.id} className="rounded-lg border border-white/10 bg-white/5 p-2">
            <p className="line-clamp-1 text-xs font-semibold">{item.name}</p>
            {item.type.startsWith("image") ? (
              <img src={item.url} alt={item.name} loading="lazy" className="mt-2 h-24 w-full rounded object-cover" />
            ) : (
              <div className="mt-2 flex h-24 items-center justify-center rounded bg-black/40 text-xs text-white/70">
                {item.type}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
