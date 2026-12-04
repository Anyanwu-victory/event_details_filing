"use client";

import { useEffect, useRef } from "react";
import { flyerConfig } from "@/lib/flyer-config";
import { renderFlyer } from "@/lib/render-flyer";

type Props = {
  background: HTMLImageElement | null;
  name: string;
  photo: HTMLImageElement | null;
};

export function FlyerPreview({ background, name, photo }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!background || !canvasRef.current) return;
    renderFlyer({ canvas: canvasRef.current, background, name, photo,
      width: flyerConfig.preview.width, height: flyerConfig.preview.height });
  }, [background, name, photo]);

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_24px_70px_rgba(40,23,16,.22)] ring-1 ring-black/10">
      {background ? (
        <canvas ref={canvasRef} width={flyerConfig.preview.width} height={flyerConfig.preview.height}
          className="block h-auto w-full" role="img" aria-label="Live preview of your personalized Christmas flyer" />
      ) : (
        <div className="flex aspect-[4/5] items-center justify-center text-sm text-stone-600">Loading flyer…</div>
      )}
    </div>
  );
}
