"use client";

import { useEffect, useRef } from "react";
import logo from "@/images/logo.png";
import { startSky } from "@/lib/space/sky";

export default function Sky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const starCanvas = useRef<HTMLCanvasElement>(null);
  const wires = useRef<SVGSVGElement>(null);
  const lead = useRef<HTMLElement>(null);

  useEffect(() => {
    const stop = startSky({
      canvas: canvas.current!,
      starCanvas: starCanvas.current!,
      wires: wires.current!,
      lead: lead.current!,
      logoSrc: logo.src,
    });
    return () => void stop();
  }, []);

  return (
    <>
      <canvas ref={starCanvas} className="sky-stars" aria-hidden />
      <div className="sky-frame" aria-hidden>
        <canvas ref={canvas} className="sky" />
        <svg ref={wires} className="sky-wires" width={10} height={10} />
      </div>
      <div className="sky-frame sky-frame--top" aria-hidden>
        <i ref={lead} className="sky-lead" />
      </div>
    </>
  );
}
