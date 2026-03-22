import { useEffect, useRef } from "react";
import { PresentationEngine } from "@easyworship/renderer";

type Props = {
  text: string;
};

export function RendererPreview({ text }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PresentationEngine | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new PresentationEngine(canvasRef.current);
    engineRef.current = engine;

    const resize = () => {
      if (!canvasRef.current) return;
      engine.resize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
    };

    resize();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.renderText({ teks: text, ukuranFont: 56, warna: "#ffffff" });
    void engineRef.current.transition({ tipe: "fade", durasiMs: 280 });
  }, [text]);

  return <canvas ref={canvasRef} className="h-[420px] w-full rounded-xl bg-black" />;
}
