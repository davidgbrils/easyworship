import { useState } from "react";
import { api } from "@/api/client";

export function EditorPage() {
  const [font, setFont] = useState("Poppins");
  const [ukuran, setUkuran] = useState(54);
  const [warna, setWarna] = useState("#ffffff");
  const [posisiX, setPosisiX] = useState(50);
  const [posisiY, setPosisiY] = useState(50);
  const [teksKhotbah, setTeksKhotbah] = useState("");
  const [hasilAI, setHasilAI] = useState<string[]>([]);

  async function generateAI() {
    const res = await api.post<{ data: string[] }>("/features/ai/slides", { text: teksKhotbah });
    setHasilAI(res.data.data);
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[320px_1fr]">
      <section className="panel space-y-3 p-4">
        <p className="font-semibold">Slide Editor</p>
        <label className="block text-sm">
          Font
          <input value={font} onChange={(e) => setFont(e.target.value)} className="mt-1 w-full rounded border border-white/20 bg-black/20 px-3 py-2" />
        </label>
        <label className="block text-sm">
          Ukuran
          <input type="range" min={24} max={120} value={ukuran} onChange={(e) => setUkuran(Number(e.target.value))} className="mt-1 w-full" />
        </label>
        <label className="block text-sm">
          Warna
          <input type="color" value={warna} onChange={(e) => setWarna(e.target.value)} className="mt-1 h-10 w-full rounded border border-white/20 bg-black/20" />
        </label>
        <label className="block text-sm">
          Posisi X
          <input type="range" min={0} max={100} value={posisiX} onChange={(e) => setPosisiX(Number(e.target.value))} className="mt-1 w-full" />
        </label>
        <label className="block text-sm">
          Posisi Y
          <input type="range" min={0} max={100} value={posisiY} onChange={(e) => setPosisiY(Number(e.target.value))} className="mt-1 w-full" />
        </label>
        <button className="rounded bg-aksen px-4 py-2 font-bold text-black">Simpan Template</button>
        <div className="rounded border border-white/10 bg-black/20 p-3">
          <p className="mb-2 text-sm font-semibold">AI Generate Slide Khotbah</p>
          <textarea
            rows={4}
            value={teksKhotbah}
            onChange={(e) => setTeksKhotbah(e.target.value)}
            className="mb-2 w-full rounded border border-white/20 bg-black/20 px-3 py-2"
            placeholder="Tempel teks khotbah di sini"
          />
          <button onClick={() => void generateAI()} className="rounded bg-aksen2 px-3 py-2 text-sm font-bold text-black">
            Generate Otomatis
          </button>
          <div className="mt-2 space-y-1 text-xs text-white/80">
            {hasilAI.map((item, idx) => (
              <p key={`${item}-${idx}`}>Slide {idx + 1}: {item}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="panel relative h-[520px] overflow-hidden bg-black p-4">
        <p
          style={{
            position: "absolute",
            left: `${posisiX}%`,
            top: `${posisiY}%`,
            transform: "translate(-50%, -50%)",
            fontFamily: font,
            fontSize: `${ukuran}px`,
            color: warna,
            textShadow: "0 4px 12px rgba(0,0,0,.8)"
          }}
        >
          Contoh Teks Slide
        </p>
      </section>
    </div>
  );
}
