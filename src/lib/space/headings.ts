import { clamp, toPath } from "../math";
import type { Gate } from "./trail";

const SVG = "http://www.w3.org/2000/svg";

export function wireHeadings(
  svg: SVGSVGElement,
  gates: Gate[],
  onLit: (heading: HTMLElement) => void,
) {
  svg.replaceChildren();
  const defs = svg.appendChild(document.createElementNS(SVG, "defs"));

  const wires = gates.map((gate, i) => {
    const [first, last] = [gate.line[0], gate.line[gate.line.length - 1]];
    const id = `wire-${i}`;
    defs.insertAdjacentHTML(
      "beforeend",
      `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${first[0]}" y1="0" x2="${last[0]}" y2="0">
        <stop stop-color="#8b51fe" stop-opacity="0"/>
        <stop offset="1" style="stop-color: var(--violet-light)" stop-opacity=".8"/>
      </linearGradient>`,
    );
    const path = svg.appendChild(document.createElementNS(SVG, "path"));
    path.setAttribute("pathLength", "1");
    path.setAttribute("stroke", `url(#${id})`);
    path.setAttribute("stroke-dashoffset", "1");
    path.setAttribute("d", toPath(gate.line, 1));
    return { gate, path, progress: -1 };
  });

  return (head: number) => {
    for (const wire of wires) {
      const { lineStart, enter, exit, heading } = wire.gate;
      // 0..1: the line draws in, 1..2: the letters light up
      const progress = clamp(
        head < enter
          ? (head - lineStart) / (enter - lineStart)
          : 1 + (head - enter) / (exit - enter),
        0,
        2,
      );
      if (Math.abs(progress - wire.progress) < 0.001) continue;
      wire.progress = progress;
      wire.path.style.strokeDashoffset = String(1 - Math.min(1, progress));
      const lit = Math.max(0, progress - 1) * 142 - 8;
      heading.style.setProperty("--lit", `${lit.toFixed(1)}%`);
      if (progress >= 1) onLit(heading);
    }
  };
}
