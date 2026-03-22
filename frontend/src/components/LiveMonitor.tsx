import { useAppStore } from "@/store/useAppStore";

export function LiveMonitor() {
  const liveState = useAppStore((s) => s.liveState);

  return (
    <div className="panel h-full overflow-hidden p-4">
      <p className="mb-2 text-xs uppercase tracking-widest text-white/60">Live Output</p>
      <div className="flex h-[260px] items-center justify-center rounded-xl bg-black/80 p-6 text-center">
        {liveState.current_slide ? (
          <div>
            <p className="text-3xl font-bold leading-snug">{liveState.current_slide.content}</p>
            <p className="mt-3 text-sm text-white/70">
              Mode: {liveState.is_playing ? "Play" : "Pause"}
            </p>
          </div>
        ) : (
          <p className="text-white/60">Belum ada slide live</p>
        )}
      </div>
    </div>
  );
}
