import { useEffect, useState } from "react";
import { ambilAyat, ambilKitab, buatSlide } from "@/api/services";

export function BiblePage() {
  const [kitabList, setKitabList] = useState<string[]>([]);
  const [kitab, setKitab] = useState("");
  const [pasal, setPasal] = useState(1);
  const [q, setQ] = useState("");
  const [ayat, setAyat] = useState<Array<{ id: number; isi: string; ayat: number; kitab: string; pasal: number }>>([]);

  useEffect(() => {
    ambilKitab().then((data) => {
      setKitabList(data);
      if (data[0]) setKitab(data[0]);
    });
  }, []);

  async function cariAyat() {
    const items = await ambilAyat({ kitab, pasal, q });
    setAyat(items);
  }

  async function jadikanSlide(item: { kitab: string; pasal: number; ayat: number; isi: string }) {
    await buatSlide({
      title: `${item.kitab} ${item.pasal}:${item.ayat}`,
      content: item.isi,
      type: "bible",
      order_index: 0
    });
  }

  return (
    <div className="panel p-4">
      <p className="mb-3 font-semibold">Database Alkitab</p>
      <div className="mb-3 grid grid-cols-1 gap-2 md:grid-cols-4">
        <select value={kitab} onChange={(e) => setKitab(e.target.value)} className="rounded border border-white/20 bg-black/20 px-3 py-2">
          {kitabList.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={pasal}
          onChange={(e) => setPasal(Number(e.target.value))}
          className="rounded border border-white/20 bg-black/20 px-3 py-2"
          placeholder="Pasal"
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="rounded border border-white/20 bg-black/20 px-3 py-2"
          placeholder="Search isi ayat"
        />
        <button onClick={() => void cariAyat()} className="rounded bg-aksen px-3 py-2 font-bold text-black">
          Cari
        </button>
      </div>

      <div className="space-y-2">
        {ayat.map((item) => (
          <article key={item.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="font-semibold">
              {item.kitab} {item.pasal}:{item.ayat}
            </p>
            <p className="text-sm text-white/85">{item.isi}</p>
            <button
              onClick={() => void jadikanSlide(item)}
              className="mt-2 rounded bg-aksen2 px-3 py-1 text-sm font-semibold text-black"
            >
              Jadikan Slide
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
