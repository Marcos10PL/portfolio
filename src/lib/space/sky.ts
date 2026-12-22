import { wireHeadings } from "./headings";
import { sampleName } from "./letters";
import {
  dustFragment,
  dustVertex,
  starFragment,
  starVertex,
  TRAIL_POINTS,
} from "./shaders";
import { buildTrail, lengthAtScroll, pointAt, type Trail } from "./trail";
import { createBuffer, createProgram } from "./webgl";

type Layers = {
  canvas: HTMLCanvasElement;
  wires: SVGSVGElement;
  /** Gwiazda na czele smugi. */
  lead: HTMLElement;
  logoSrc: string;
};

// Imię składa się z gwiazd tylko raz, a nie po każdej zmianie języka
let introPlayed = false;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Uruchamia całe niebo: gwiazdy w tle, imię z pyłu i smugę, która leci za
 * przewijaniem. Zwraca funkcję, która po wszystkim sprząta.
 *
 * Stan widoczny dla CSS-u jest w <html data-sky>:
 *   "off" - brak WebGL, "lit" - imię rysują gwiazdy, więc litery są przezroczyste
 */
export function startSky({ canvas, wires, lead, logoSrc }: Layers) {
  const root = document.documentElement;
  const context = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
  });
  if (!context) {
    root.dataset.sky = "off";
    return () => delete root.dataset.sky;
  }
  const gl = context;

  // Jeden sygnał odpina naraz wszystkie nasłuchy
  const stop = new AbortController();
  const { signal } = stop;

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = innerWidth <= 820;
  const dustCount = small ? 14000 : 36000;
  const starCount = small ? 500 : 1100;

  const nameEl = document.querySelector<HTMLElement>('[data-trail="name"]')!;
  const mailEl = document.querySelector<HTMLElement>('[data-trail="mail"]')!;
  const carousel = document.querySelector<HTMLElement>("[data-sky-carousel]")!;

  /* ---------- Bufory ---------- */

  const dust = createProgram(gl, dustVertex, dustFragment);
  const stars = createProgram(gl, starVertex, starFragment);
  const seedBuffer = createBuffer(
    gl,
    Float32Array.from({ length: dustCount * 4 }, Math.random),
  );
  const starBuffer = createBuffer(gl, scatterStars(starCount));
  let nameBuffer: WebGLBuffer | null = null;

  /* ---------- Stan ---------- */

  let width = 0;
  let height = 0;
  let aspect = 1;
  let ratio = 1;

  let trail: Trail | null = null;
  let lightHeadings: (head: number) => void = () => {};
  let nameSize = 1;
  /** Gdzie na trasie jest teraz głowa smugi. */
  let head = 0;
  const trailPoints = new Float32Array(TRAIL_POINTS * 2);
  const trailCalm = new Float32Array(TRAIL_POINTS);

  const mouse = [9, 9]; // daleko poza ekranem
  const starOffset = [0, 0];
  const starVelocity = [0, 0];
  let boom = 0;
  let lastScroll = scrollY;
  let lastSlide = carousel.scrollLeft;
  let lastTime = 0;
  let introStart = 0;
  let frameId = 0;

  function resize() {
    ratio = Math.min(devicePixelRatio || 1, 1.75);
    width = innerWidth;
    height = innerHeight;
    aspect = width / height;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  /** Po zmianie układu strony: litery i trasa liczą się od nowa. */
  function measure() {
    const fontSize = parseFloat(getComputedStyle(nameEl).fontSize);
    nameSize = clamp(fontSize / 200, 0.46, 0.74);
    if (nameBuffer) gl.deleteBuffer(nameBuffer);
    nameBuffer = createBuffer(gl, sampleName(nameEl, logo, dustCount));

    trail = buildTrail();
    lightHeadings = wireHeadings(wires, trail?.gates ?? []);
    root.dataset.sky = "lit";
    requestFrame();
  }

  /* ---------- Klatka ---------- */

  function moveTrail(trail: Trail, morph: number, dt: number) {
    const target = lengthAtScroll(trail, scrollY + height * 0.7);
    // Po skoku z menu nie lecimy przez całą stronę, tylko ostatni kawałek
    const gap = target - head;
    if (Math.abs(gap) > height * 2.5) {
      head = target - Math.sign(gap) * height * 1.2;
    }
    head += (target - head) * (1 - Math.exp(-dt * 5));

    // Przy kontakcie smuga się wydłuża, żeby objąć i orbitę, i podkreślenie
    const normal = Math.max(700, height * 1.25);
    const afterTitle = head - trail.gates[trail.gates.length - 1].exit;
    const stretched = innerWidth > 900 ? afterTitle * 1.08 : 0;
    const visible = Math.min(head, Math.max(normal, stretched));

    for (let i = 0; i < TRAIL_POINTS; i++) {
      const p = pointAt(trail, head - visible * (1 - i / (TRAIL_POINTS - 1)));
      trailPoints[i * 2] = ((p.x / width) * 2 - 1) * aspect;
      trailPoints[i * 2 + 1] = 1 - ((p.y - scrollY) / height) * 2;
      trailCalm[i] = p.calm;
    }

    lightHeadings(still ? Infinity : head);
    mailEl.classList.toggle(
      "is-underlined",
      still || head > trail.underline[0],
    );

    const tip = pointAt(trail, head);
    lead.style.opacity = String(Math.max(0, (morph - 0.75) * 4));
    lead.style.transform = `translate(${tip.x.toFixed(1)}px, ${(tip.y - scrollY).toFixed(1)}px) scale(${small ? 0.75 : 1})`;

    return (visible / normal) * (small ? 1.5 : 1);
  }

  function moveStars(dt: number) {
    const dy = scrollY - lastScroll;
    let dx = carousel.scrollLeft - lastSlide;
    // Karuzela czasem przeskakuje niewidocznie o całą kopię listy. To nie jest ruch.
    if (Math.abs(dx) > carousel.scrollWidth / 4) dx = 0;
    lastScroll = scrollY;
    lastSlide = carousel.scrollLeft;
    if (still) return;

    starOffset[0] += (dx / width) * 1.6 + dt * 0.006;
    starOffset[1] -= (dy / height) * 0.25;
    const speed = clamp((dx / width) * 18, -1.6, 1.6);
    starVelocity[0] += (speed - starVelocity[0]) * 0.22;
    boom *= Math.pow(0.06, dt);
  }

  function drawStars() {
    stars.use();
    stars.attribute("a", starBuffer, 4);
    gl.uniform2f(stars.uniform("offset"), starOffset[0], starOffset[1]);
    gl.uniform1f(stars.uniform("pixel"), ratio);
    gl.uniform2f(stars.uniform("velocity"), 0, 0);
    gl.drawArrays(gl.POINTS, 0, starCount * 2);

    if (Math.abs(starVelocity[0]) > 0.004) {
      gl.uniform2f(stars.uniform("velocity"), starVelocity[0], starVelocity[1]);
      gl.drawArrays(gl.LINES, 0, starCount * 2);
    }
  }

  function drawDust(time: number, dt: number) {
    if (!nameBuffer) return;
    // 0: imię, 1: smuga. Zmienia się przez pierwszą połowę ekranu przewijania.
    const morph = still ? 0 : clamp((scrollY - 8) / (height * 0.5), 0, 1);
    const density = trail ? moveTrail(trail, morph, dt) : 0;
    const intro = introPlayed
      ? 0
      : Math.pow(Math.max(0, 1 - (time - introStart) / 2.2), 3) * 1.6;
    if (time - introStart > 2.2) introPlayed = true;

    dust.use();
    dust.attribute("a", nameBuffer, 3);
    dust.attribute("s", seedBuffer, 4);
    gl.uniform2fv(dust.uniform("P[0]"), trailPoints);
    gl.uniform1fv(dust.uniform("Q[0]"), trailCalm);
    gl.uniform2f(dust.uniform("mouse"), mouse[0], mouse[1]);
    const values = {
      morph,
      time,
      aspect,
      boom,
      intro: still ? 0 : intro,
      density,
      nameSize,
      nameShift: (scrollY / height) * 2,
      pixel: ratio * (small ? 0.95 : 1.25),
      trailWidth: small ? 0.035 : 0.06,
    };
    for (const [name, value] of Object.entries(values)) {
      gl.uniform1f(dust.uniform(name), value);
    }

    // Najpierw ostre punkty, potem część z nich jeszcze raz jako duża poświata
    gl.uniform1f(dust.uniform("glow"), 0);
    gl.drawArrays(gl.POINTS, 0, dustCount);
    gl.uniform1f(dust.uniform("glow"), 1);
    gl.drawArrays(gl.POINTS, 0, Math.floor(dustCount / 6));
  }

  function frame(now: number) {
    frameId = 0;
    const time = still ? 0 : now / 1000;
    const dt = Math.min(0.05, time - lastTime || 0.016);
    lastTime = time;
    introStart ||= time;

    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE); // światła się dodają
    moveStars(dt);
    drawStars();
    drawDust(time, dt);

    if (!still && !document.hidden) requestFrame();
  }

  function requestFrame() {
    if (!frameId && !signal.aborted) frameId = requestAnimationFrame(frame);
  }

  /* ---------- Zdarzenia ---------- */

  let measureTimer: ReturnType<typeof setTimeout>;
  const measureSoon = () => {
    clearTimeout(measureTimer);
    measureTimer = setTimeout(() => nameBuffer && measure(), 130);
  };

  const aim = (e: MouseEvent) => {
    mouse[0] = ((e.clientX / width) * 2 - 1) * aspect;
    mouse[1] = 1 - (e.clientY / height) * 2;
  };

  addEventListener(
    "resize",
    () => {
      resize();
      requestFrame();
      measureSoon();
    },
    { signal },
  );
  document.addEventListener("visibilitychange", requestFrame, { signal });
  document.fonts.addEventListener("loadingdone", measureSoon, { signal });

  if (still) {
    addEventListener("scroll", requestFrame, { signal, passive: true });
  } else {
    addEventListener(
      "pointermove",
      e => {
        if (e.pointerType === "mouse") aim(e);
      },
      { signal, passive: true },
    );
    // Klik w pusty kawałek pierwszego lub ostatniego ekranu rozrzuca gwiazdy
    for (const area of document.querySelectorAll<HTMLElement>(
      "[data-sky-click]",
    )) {
      area.addEventListener(
        "click",
        e => {
          if ((e.target as Element).closest("a, button")) return;
          aim(e);
          boom = 1.1;
          if ((e as PointerEvent).pointerType !== "mouse") {
            setTimeout(() => mouse.fill(9), 900);
          }
        },
        { signal },
      );
    }
  }

  canvas.addEventListener("webglcontextlost", () => delete root.dataset.sky, {
    signal,
  });

  // Zdjęcia, fonty i zmiana języka zmieniają wysokość strony, a z nią trasę
  let pageHeight = 0;
  const layout = new ResizeObserver(() => {
    if (document.body.offsetHeight === pageHeight) return;
    pageHeight = document.body.offsetHeight;
    measureSoon();
  });
  layout.observe(document.body);

  /* ---------- Start: same gwiazdy, a imię po wczytaniu logo i fontów ---------- */

  resize();
  requestFrame();

  const logo = new Image();
  logo.src = logoSrc;
  Promise.all([logo.decode(), Promise.race([document.fonts.ready, wait(2500)])])
    .then(() => {
      if (signal.aborted) return;
      introStart = 0;
      measure();
    })
    .catch(() => {}); // bez logo zostaje zwykłe, fioletowe imię

  return () => {
    stop.abort();
    cancelAnimationFrame(frameId);
    clearTimeout(measureTimer);
    layout.disconnect();
    dust.dispose();
    stars.dispose();
    for (const buffer of [seedBuffer, starBuffer, nameBuffer]) {
      gl.deleteBuffer(buffer);
    }
    delete root.dataset.sky;
  };
}

/** Każda gwiazda dwa razy, z końcem 0 i 1 (patrz starVertex). */
function scatterStars(count: number) {
  const data: number[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.random() * 2.2;
    const y = Math.random() * 2.2;
    const depth = 0.15 + Math.random() ** 2 * 0.85;
    data.push(x, y, depth, 0, x, y, depth, 1);
  }
  return new Float32Array(data);
}
