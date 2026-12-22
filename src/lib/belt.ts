type Belt = {
  /** Przewijany pasek z dwiema kopiami listy. */
  belt: HTMLElement;
  /** Łuk rysowany pod ikonami i jego gradient. */
  line: SVGPathElement;
  fade: SVGLinearGradientElement;
  direction: 1 | -1;
};

const SPEED = 34; // piksele na sekundę
const PAUSE = 1400; // tyle ms stoi po dotknięciu lub przeciągnięciu

/**
 * Pasek ikon, który sam się przewija w kółko. To zwykły element z przewijaniem,
 * więc działa też kółko myszy, palec i klawiatura. Staje pod kursorem.
 */
export function startBelt({ belt, line, fade, direction }: Belt) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stop = new AbortController();
  const { signal } = stop;

  let width = 0;
  /** Szerokość jednej kopii listy: po tylu pikselach pętla się powtarza. */
  let loop = 0;
  let bend = 0;
  let icons: { element: HTMLElement; center: number }[] = [];

  let position = 0;
  let hovered = false;
  let drag: { x: number; scroll: number } | null = null;
  let pausedUntil = 0;
  let lastTime = 0;
  let frameId = 0;

  function measure() {
    if (!belt.clientWidth) return; // właśnie znika ze strony
    width = belt.clientWidth;
    loop = (belt.firstElementChild as HTMLElement).offsetWidth;
    bend = parseFloat(getComputedStyle(belt).getPropertyValue("--bend"));
    icons = [...belt.querySelectorAll<HTMLElement>("li")].map(element => ({
      element,
      center: element.offsetLeft + element.offsetWidth / 2,
    }));

    const middle = innerWidth > 760 ? 59 : 54; // środek ikon na szczycie łuku
    line.setAttribute(
      "d",
      `M0 ${middle + bend}Q${width / 2} ${middle - bend} ${width} ${middle + bend}`,
    );
    // Linia jest pełna przy nazwie grupy i znika po drugiej stronie
    fade.setAttribute("x1", String(direction > 0 ? width : 0));
    fade.setAttribute("x2", String(direction > 0 ? 0 : width));
  }

  /** Układa ikony na łuku: w środku są wyżej i większe. */
  function place() {
    const scroll = belt.scrollLeft;
    for (const { element, center } of icons) {
      const n = ((center - scroll) / width) * 2 - 1; // -1..1 na szerokości paska
      if (Math.abs(n) > 1.3) continue;
      const down = bend * n * n;
      const scale = 1.06 - 0.34 * n * n;
      element.style.transform = `translateY(${down.toFixed(1)}px) scale(${scale.toFixed(3)})`;
    }
  }

  function frame(time: number) {
    const dt = Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;
    place();

    const paused =
      hovered || drag || time < pausedUntil || belt.matches(":focus-visible");
    if (paused) {
      // Użytkownik przewija sam, więc pilnujemy tylko, żeby pętla nie miała końca
      position = belt.scrollLeft;
      if (!drag) {
        if (position < 1) belt.scrollLeft = position = loop;
        else if (position >= loop + 1) belt.scrollLeft = position -= loop;
      }
    } else {
      position = (position + direction * SPEED * dt + loop) % loop;
      belt.scrollLeft = position;
    }
    frameId = requestAnimationFrame(frame);
  }

  const pause = () => {
    pausedUntil = performance.now() + PAUSE;
  };

  /* ---------- Mysz i dotyk ---------- */

  const listen = <K extends keyof HTMLElementEventMap>(
    type: K,
    handler: (e: HTMLElementEventMap[K]) => void,
  ) => belt.addEventListener(type, handler, { signal, passive: true });

  listen("pointerenter", e => {
    if (e.pointerType === "mouse") hovered = true;
  });
  listen("pointerleave", () => {
    hovered = false;
  });
  for (const type of [
    "wheel",
    "touchstart",
    "touchmove",
    "touchend",
    "keydown",
  ] as const) {
    listen(type, pause);
  }
  // Dotyk przewija przeglądarka, a przeciąganie myszą robimy sami
  listen("pointerdown", e => {
    if (e.pointerType !== "mouse") return;
    drag = { x: e.clientX, scroll: belt.scrollLeft };
    belt.setPointerCapture(e.pointerId);
  });
  listen("pointermove", e => {
    if (!drag) return;
    let target = drag.scroll - (e.clientX - drag.x);
    if (!still) {
      const shift = target < 1 ? loop : target > loop ? -loop : 0;
      target += shift;
      drag.scroll += shift;
    }
    belt.scrollLeft = target;
    pause();
  });
  const drop = () => {
    drag = null;
    pause();
  };
  listen("pointerup", drop);
  listen("pointercancel", drop);

  /* ---------- Start ---------- */

  measure();
  if (!still && direction < 0) belt.scrollLeft = loop;
  position = belt.scrollLeft;
  place();

  const sizes = new ResizeObserver(() => {
    measure();
    place();
  });
  sizes.observe(belt);

  if (still) listen("scroll", place);

  // Kręci się tylko wtedy, gdy ją widać
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frameId);
    if (still || !entry.isIntersecting) return;
    lastTime = performance.now();
    frameId = requestAnimationFrame(frame);
  });
  visibility.observe(belt);

  return () => {
    stop.abort();
    sizes.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frameId);
  };
}
