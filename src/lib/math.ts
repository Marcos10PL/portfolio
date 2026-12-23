export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function toPath(points: number[][], digits?: number) {
  const round = (n: number) => (digits === undefined ? n : n.toFixed(digits));
  return "M" + points.map(p => p.map(round).join(" ")).join("L");
}
