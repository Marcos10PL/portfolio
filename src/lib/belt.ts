import { scrollBehavior } from "./motion";

type Belt = {
  belt: HTMLElement;
  line: SVGPathElement;
  fade: SVGLinearGradientElement;
  direction: 1 | -1;
  still: boolean;
};

const SPEED = 34; // px per second
const PAUSE = 1400; // ms to stay paused after touch or drag
const FADE = 0.12; // share of the strip at each end where icons fade out
const NUDGE = 0.6; // share of the strip an arrow press moves it by

type Ticker = { read: () => void; write: (time: number, dt: number) => void };

// One loop for all belts: all reads before any write, so they don't force layout on each other
const tickers = new Set<Ticker>();
let tickId = 0;
let tickTime = 0;

function tick(time: number) {
  const dt = Math.min(0.05, (time - tickTime) / 1000);
  tickTime = time;
  for (const ticker of tickers) ticker.read();
  for (const ticker of tickers) ticker.write(time, dt);
  tickId = tickers.size ? requestAnimationFrame(tick) : 0;
}

function run(ticker: Ticker, on: boolean) {
  if (!on) return void tickers.delete(ticker);
  tickers.add(ticker);
  if (!tickId) {
    tickTime = performance.now();
    tickId = requestAnimationFrame(tick);
  }
}

export function startBelt({ belt, line, fade, direction, still }: Belt) {
  const stop = new AbortController();
  const { signal } = stop;

  let width = 0;
  let loop = 0;
  let bend = 0;
  /** `half`: half the icon width in -1..1 strip units, to know when it's out of view. */
  let icons: {
    element: HTMLElement;
    center: number;
    half: number;
    hidden: boolean;
  }[] = [];

  let position = 0;
  let placedAt = NaN;
  let hovered = false;
  let drag: { x: number; scroll: number } | null = null;
  let pausedUntil = 0;
  let scroll = 0;
  let focused = false;
  let glide = 0;

  function measure() {
    if (!belt.clientWidth) return;
    placedAt = NaN;
    width = belt.clientWidth;
    loop = (belt.firstElementChild as HTMLElement).offsetWidth;
    const style = getComputedStyle(belt);
    bend = parseFloat(style.getPropertyValue("--bend"));
    const middle = parseFloat(style.getPropertyValue("--belt-middle"));
    icons = [...belt.querySelectorAll<HTMLElement>("li")].map((element) => ({
      element,
      center: element.offsetLeft + element.offsetWidth / 2,
      half: element.offsetWidth / width,
      hidden: false,
    }));

    line.setAttribute(
      "d",
      `M0 ${middle + bend}Q${width / 2} ${middle - bend} ${width} ${middle + bend}`,
    );
    fade.setAttribute("x1", String(direction > 0 ? width : 0));
    fade.setAttribute("x2", String(direction > 0 ? 0 : width));
  }

  function place(scroll: number) {
    if (scroll === placedAt) return;
    placedAt = scroll;
    for (const icon of icons) {
      const { element, center, half } = icon;
      const n = ((center - scroll) / width) * 2 - 1;
      // opacity, not visibility: hidden would hide them from screen readers too
      const hidden = Math.abs(n) - half > 1;
      if (hidden && icon.hidden) continue;
      icon.hidden = hidden;
      if (hidden) {
        element.style.opacity = "0";
        continue;
      }
      const down = bend * n * n;
      const scale = 1.06 - 0.34 * n * n;
      // Per-icon fade, not a CSS mask: that costs a full-strip GPU pass every frame
      const edge = Math.min(1, (1 - Math.abs(n)) / (FADE * 2));
      element.style.transform = `translateY(${down.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      element.style.opacity = Math.max(0, edge).toFixed(2);
    }
  }

  const ticker: Ticker = {
    read() {
      scroll = belt.scrollLeft;
      focused = belt.matches(":focus-visible");
    },
    write(time, dt) {
      place(scroll);
      step(time, dt);
    },
  };

  function step(time: number, dt: number) {
    if (glide) {
      let move = glide * (1 - Math.exp(-dt * 9));
      if (Math.abs(glide - move) < 0.5) move = glide;
      glide -= move;
      position = (scroll + move + loop) % loop;
      belt.scrollLeft = position;
      pausedUntil = time + PAUSE;
      return;
    }
    const paused = hovered || drag || time < pausedUntil || focused;
    if (paused) {
      position = scroll;
      if (!drag) {
        if (position < 1) belt.scrollLeft = position = loop;
        else if (position >= loop + 1) belt.scrollLeft = position -= loop;
      }
    } else {
      position = (position + direction * SPEED * dt + loop) % loop;
      belt.scrollLeft = position;
    }
  }

  const pause = () => {
    pausedUntil = performance.now() + PAUSE;
  };

  const listen = <K extends keyof HTMLElementEventMap>(
    type: K,
    handler: (e: HTMLElementEventMap[K]) => void,
  ) => belt.addEventListener(type, handler, { signal, passive: true });

  listen("pointerenter", (e) => {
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
  listen("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    drag = { x: e.clientX, scroll: belt.scrollLeft };
    belt.setPointerCapture(e.pointerId);
  });
  listen("pointermove", (e) => {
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

  measure();
  if (!still && direction < 0) belt.scrollLeft = loop;
  position = belt.scrollLeft;
  place(position);

  const sizes = new ResizeObserver(() => {
    measure();
    place(belt.scrollLeft);
  });
  sizes.observe(belt);

  if (still) listen("scroll", () => place(belt.scrollLeft));

  // Runs (and keeps icon layers) only near the screen; starts half a screen early
  const visibility = new IntersectionObserver(
    ([entry]) => {
      const on = !still && entry.isIntersecting;
      belt.classList.toggle("is-on", on);
      run(ticker, on);
    },
    { rootMargin: "50% 0px" },
  );
  visibility.observe(belt);

  function nudge(by: 1 | -1) {
    if (still) {
      belt.scrollBy({ left: by * width * NUDGE, behavior: scrollBehavior() });
    } else {
      glide += by * width * NUDGE;
    }
  }

  const end = () => {
    stop.abort();
    sizes.disconnect();
    visibility.disconnect();
    run(ticker, false);
    belt.classList.remove("is-on");
    belt.scrollLeft = 0;
    for (const { element } of icons) {
      element.style.removeProperty("transform");
      element.style.removeProperty("opacity");
    }
  };

  return { stop: end, nudge };
}
