"use client";

import { useEffect, useRef } from "react";
import logo from "@/images/logo.png";
import { startSky } from "@/lib/space/sky";

/** Tło całej strony. Cała logika jest w lib/space, tu są tylko warstwy. */
export default function Sky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wires = useRef<SVGSVGElement>(null);
  const lead = useRef<HTMLElement>(null);

  useEffect(() => {
    const stop = startSky({
      canvas: canvas.current!,
      wires: wires.current!,
      lead: lead.current!,
      logoSrc: logo.src,
    });
    return () => void stop();
  }, []);

  return (
    <>
      <canvas ref={canvas} className="sky" aria-hidden />
      <svg
        ref={wires}
        className="sky-wires"
        width={10}
        height={10}
        aria-hidden
      />
      <i ref={lead} className="sky-lead" aria-hidden />
    </>
  );
}
