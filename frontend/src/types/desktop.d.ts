export {};

type UpdaterEvent = {
  type: "checking" | "available" | "none" | "downloading" | "downloaded" | "error";
  message: string;
};

declare global {
  interface Window {
    desktopApi?: {
      listDisplay: () => Promise<Array<{ id: number; label: string; bounds: { width: number; height: number } }>>;
      selectDisplay: (id: number) => Promise<{ ok: boolean }>;
      toggleOutputFullscreen: () => Promise<{ ok: boolean; fullscreen?: boolean }>;
      checkUpdate: () => Promise<{ ok: boolean; message?: string }>;
      installUpdate: () => Promise<{ ok: boolean }>;
      onUpdaterEvent: (listener: (payload: UpdaterEvent) => void) => () => void;
    };
  }
}
