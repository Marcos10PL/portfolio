const PADDING = 24;
const SCALE = 2;

export function sampleName(
  heading: HTMLElement,
  logo: HTMLImageElement,
  count: number,
): Float32Array {
  const box = heading.getBoundingClientRect();
  const left = box.left - PADDING;
  const top = box.top + scrollY - PADDING;

  const canvas = document.createElement("canvas");
  canvas.width = (box.width + PADDING * 2) * SCALE;
  canvas.height = (box.height + PADDING * 2) * SCALE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const style = getComputedStyle(heading);
  ctx.scale(SCALE, SCALE);
  ctx.translate(-left, -top);
  ctx.font = `400 ${style.fontSize} ${style.fontFamily}`;

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    // The full name is for screen readers; on screen the logo replaces the M
    if (node.parentElement?.closest(".sr-only") || !node.data.trim()) continue;

    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    const text = node.data.trim().toUpperCase();
    const box = ctx.measureText(text);
    // Older engines (Firefox < 116) have no font box: fall back to the glyphs' own
    const up = box.fontBoundingBoxAscent ?? box.actualBoundingBoxAscent;
    const down = box.fontBoundingBoxDescent ?? box.actualBoundingBoxDescent;
    const baseline = rect.top + scrollY + (rect.height - up - down) / 2 + up;
    ctx.fillText(text, rect.left, baseline);
  }

  const mark = heading.querySelector(".logo-m")!.getBoundingClientRect();
  ctx.drawImage(logo, mark.left, mark.top + scrollY, mark.width, mark.height);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = canvas.width * canvas.height;
  let total = 0;
  for (let i = 0; i < pixels; i++) if (data[i * 4 + 3] > 128) total++;
  const filled = new Uint32Array(total);
  for (let i = 0, k = 0; i < pixels; i++)
    if (data[i * 4 + 3] > 128) filled[k++] = i;

  const points = new Float32Array(count * 3);
  if (!total) return points.fill(-1e5);

  const random = Math.random;
  for (let i = 0; i < count; i++) {
    const pixel = filled[Math.floor(random() * filled.length)];
    const x = left + ((pixel % canvas.width) + random()) / SCALE;
    const y = top + (Math.floor(pixel / canvas.width) + random()) / SCALE;
    points[i * 3] = x;
    points[i * 3 + 1] = y;
    points[i * 3 + 2] = (random() + random() + random() - 1.5) * 0.024;
  }
  return points;
}
