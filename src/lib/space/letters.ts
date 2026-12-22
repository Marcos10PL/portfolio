const PADDING = 24;
const SCALE = 2;

/**
 * Losuje punkty z wnętrza liter nagłówka.
 *
 * Rysuje imię na ukrytym płótnie dokładnie tam, gdzie stoi na stronie, zbiera
 * zapełnione piksele i zwraca `count` pozycji (x, y, z) we współrzędnych WebGL.
 */
export function sampleName(
  heading: HTMLElement,
  logo: HTMLImageElement,
  count: number,
): Float32Array {
  const width = innerWidth;
  const height = innerHeight;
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
    // "M" dla czytników ekranu: na ekranie jest zamiast niego logo
    if (node.parentElement?.closest(".sr-only") || !node.data.trim()) continue;

    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    const text = node.data.trim().toUpperCase();
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } =
      ctx.measureText(text);
    const baseline = rect.top + scrollY + (rect.height - up - down) / 2 + up;
    ctx.fillText(text, rect.left, baseline);
  }

  const mark = heading.querySelector(".logo-m")!.getBoundingClientRect();
  ctx.drawImage(logo, mark.left, mark.top + scrollY, mark.width, mark.height);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const filled: number[] = [];
  for (let i = 0; i < canvas.width * canvas.height; i++) {
    if (data[i * 4 + 3] > 128) filled.push(i);
  }

  const points = new Float32Array(count * 3);
  if (!filled.length) return points.fill(-9);

  const random = Math.random;
  for (let i = 0; i < count; i++) {
    const pixel = filled[Math.floor(random() * filled.length)];
    const x = left + ((pixel % canvas.width) + random()) / SCALE;
    const y = top + (Math.floor(pixel / canvas.width) + random()) / SCALE;
    points[i * 3] = ((x / width) * 2 - 1) * (width / height);
    points[i * 3 + 1] = 1 - (y / height) * 2;
    points[i * 3 + 2] = (random() + random() + random() - 1.5) * 0.024;
  }
  return points;
}
