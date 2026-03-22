import { useEffect, useState } from "react";
import { ambilSlide, reorderSlide, sinkronState, tampilkanSlide } from "@/api/services";
import { useAppStore } from "@/store/useAppStore";
import { LiveMonitor } from "@/components/LiveMonitor";
import { RendererPreview } from "@/components/RendererPreview";

export function DashboardPage() {
  const { slides, setSlides, selectedSlideId, setSelectedSlideId, reorderSlides } = useAppStore();
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  useEffect(() => {
    ambilSlide().then(setSlides).catch(() => undefined);
    sinkronState().catch(() => undefined);
  }, [setSlides]);

  async function onGoLive(id: number) {
    await tampilkanSlide(id);
    setSelectedSlideId(id);
  }

  async function simpanUrutanBaru() {
    await reorderSlide(slides.map((s) => s.id));
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_1.2fr_1fr]">
      <section className="panel p-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-semibold">Playlist / Schedule</p>
          <button className="rounded bg-aksen px-2 py-1 text-xs font-bold text-black" onClick={simpanUrutanBaru}>
            Simpan Urutan
          </button>
        </div>
        <div className="space-y-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex === null) return;
                reorderSlides(dragIndex, index);
                setDragIndex(null);
              }}
              onClick={() => void onGoLive(slide.id)}
              className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${
                selectedSlideId === slide.id
                  ? "border-aksen bg-aksen/20"
                  : "border-white/15 bg-white/5 hover:bg-white/10"
              }`}
            >
              <p className="font-semibold">{slide.title}</p>
              <p className="line-clamp-2 text-xs text-white/70">{slide.content}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="panel p-4">
        <p className="mb-3 text-xs uppercase tracking-wider text-white/70">Preview Operator</p>
        <RendererPreview
          text={
            selectedSlideId
              ? slides.find((s) => s.id === selectedSlideId)?.content ?? "Slide tidak ditemukan"
              : "Pilih slide dari playlist untuk preview"
          }
        />
      </section>

      <section>
        <LiveMonitor />
      </section>
    </div>
  );
}
