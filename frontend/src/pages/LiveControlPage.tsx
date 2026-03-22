import { useEffect } from "react";
import { kontrolPlayback, sinkronState } from "@/api/services";
import { useAppStore } from "@/store/useAppStore";
import { env } from "@/lib/env";
import type { LiveState, WsEvent } from "@easyworship/shared";
import { useState } from "react";
import { api } from "@/api/client";

export function LiveControlPage() {
  const liveState = useAppStore((s) => s.liveState);
  const setLiveState = useAppStore((s) => s.setLiveState);
  const [displays, setDisplays] = useState<Array<{ id: number; label: string }>>([]);
  const [providers, setProviders] = useState<string[]>([]);
  const [statusUpdate, setStatusUpdate] = useState("Belum cek update");

  useEffect(() => {
    sinkronState().then(setLiveState).catch(() => undefined);

    const ws = new WebSocket(env.wsUrl);
    ws.onmessage = (evt) => {
      const payload = JSON.parse(evt.data) as WsEvent<LiveState>;
      if (["slide_change", "sync_state", "play_pause"].includes(payload.type)) {
        setLiveState(payload.data);
      }
    };

    return () => ws.close();
  }, [setLiveState]);

  useEffect(() => {
    if (!window.desktopApi) return;
    window.desktopApi.listDisplay().then(setDisplays).catch(() => undefined);
  }, []);

  useEffect(() => {
    api
      .get<{ data: string[] }>("/features/streaming/providers")
      .then((res) => setProviders(res.data.data))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!window.desktopApi) return;
    const unsubscribe = window.desktopApi.onUpdaterEvent((payload) => {
      setStatusUpdate(payload.message);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  async function triggerPlugin() {
    await api.post("/plugins/events", {
      name: "manual_live_control",
      data: { at: new Date().toISOString() }
    });
  }

  return (
    <div className="panel p-4">
      <p className="mb-3 font-semibold">Live Control + Sinkronisasi Real-time</p>
      <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-[1fr_auto]">
        <select
          className="rounded border border-white/20 bg-black/20 px-3 py-2"
          onChange={(e) => {
            if (!window.desktopApi) return;
            void window.desktopApi.selectDisplay(Number(e.target.value));
          }}
          defaultValue=""
        >
          <option value="" disabled>
            Pilih layar output jemaat
          </option>
          {displays.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            if (!window.desktopApi) return;
            void window.desktopApi.toggleOutputFullscreen();
          }}
          className="rounded bg-aksen2 px-4 py-2 font-bold text-black"
        >
          Toggle Fullscreen Output
        </button>
      </div>
      <div className="mb-4 rounded-lg bg-black/40 p-4">
        <p className="text-sm text-white/70">Status Playback</p>
        <p className="text-2xl font-bold">{liveState.is_playing ? "PLAY" : "PAUSE"}</p>
      </div>
      <div className="flex gap-3">
        <button onClick={() => void kontrolPlayback(true)} className="rounded bg-aksen px-4 py-2 font-bold text-black">
          Play
        </button>
        <button onClick={() => void kontrolPlayback(false)} className="rounded bg-white px-4 py-2 font-bold text-black">
          Pause
        </button>
        <button onClick={() => void triggerPlugin()} className="rounded bg-white/20 px-4 py-2 font-bold">
          Trigger Plugin
        </button>
      </div>
      <div className="mt-4 rounded border border-white/10 bg-black/20 p-3 text-sm text-white/80">
        <p className="mb-1 font-semibold">Provider Streaming</p>
        <p>{providers.join(" | ") || "Belum tersedia"}</p>
      </div>

      <div className="mt-4 rounded border border-white/10 bg-black/20 p-3 text-sm text-white/80">
        <p className="mb-1 font-semibold">Auto Update Desktop</p>
        <p className="mb-2">{statusUpdate}</p>
        <div className="flex gap-2">
          <button
            className="rounded bg-aksen px-3 py-2 font-semibold text-black"
            onClick={() => {
              if (!window.desktopApi) return;
              void window.desktopApi.checkUpdate().then((res) => {
                if (!res.ok && res.message) {
                  setStatusUpdate(res.message);
                }
              });
            }}
          >
            Cek Update
          </button>
          <button
            className="rounded bg-aksen2 px-3 py-2 font-semibold text-black"
            onClick={() => {
              if (!window.desktopApi) return;
              void window.desktopApi.installUpdate();
            }}
          >
            Install Update
          </button>
        </div>
      </div>
    </div>
  );
}
