"use client";

import { useEffect, useRef } from "react";
import { drawSprite, ORNAMENTS, type OrnamentKind } from "@/scene/sprites";

export default function PixelSprite({ kind }: { kind: OrnamentKind }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 7, 7);
    drawSprite(ctx, ORNAMENTS[kind].rows, ORNAMENTS[kind].pal, 0, 0);
  }, [kind]);
  return <canvas ref={ref} width={7} height={7} aria-hidden className="pixelated size-7" />;
}
