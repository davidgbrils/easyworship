import { useMemo } from "react";
import { tampilkanSlide } from "@/api/services";
import { useAppStore } from "@/store/useAppStore";

export function RemotePage() {
  const slides = useAppStore((s) => s.slides);
  const current = useAppStore((s) => s.liveState.current_slide);

  const indexSaatIni = useMemo(() => slides.findIndex((x) => x.id === current?.id), [slides, current]);

  async function next() {
    const target = slides[indexSaatIni + 1];
    if (target) await tampilkanSlide(target.id);
  }

  async function prev() {
    const target = slides[indexSaatIni - 1];
    if (target) await tampilkanSlide(target.id);
  }

  return (
    <div className="panel mx-auto max-w-xl p-4">
      <p className="mb-4 text-center font-semibold">Remote Control Web</p>
      <div className="mb-4 rounded bg-black/40 p-3 text-center">
        <p className="text-xs text-white/70">Slide Aktif</p>
        <p className="text-xl font-bold">{current?.title ?? "Belum ada"}</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => void prev()} className="rounded bg-white px-3 py-2 font-bold text-black">Previous</button>
        <button onClick={() => void next()} className="rounded bg-aksen px-3 py-2 font-bold text-black">Next</button>
        <select
          className="rounded border border-white/20 bg-black/20 px-2 py-2"
          onChange={(e) => void tampilkanSlide(Number(e.target.value))}
          defaultValue=""
        >
          <option value="" disabled>
            Jump ke slide
          </option>
          {slides.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
