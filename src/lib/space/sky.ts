import { onDrift } from "./drift";
import { wireHeadings } from "./headings";
import { startReveal } from "./reveal";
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
import { clamp, mix } from "../math";
import { isStill, onMotionChange } from "../motion";

type Layers = {
  canvas: HTMLCanvasElement;
  starCanvas: HTMLCanvasElement;
  wires: SVGSVGElement;
  lead: HTMLElement;
  logoSrc: string;
};

// The name assembles from stars only once, not after every language switch
let introPlayed = false;
const DUST_MAX = 36000;
const STAR_MAX = 1100;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** CSS reads <html data-sky>: "off" | "lit" (stars draw the name) | "wait" (boot.ts). */
export function startSky({ canvas, starCanvas, wires, lead, logoSrc }: Layers) {
  const root = document.documentElement;
  // low-power: dual-GPU laptops don't wake the discrete GPU for a background
  const flags = {
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  } as const;
  const context = canvas.getContext("webgl", { ...flags });
  const starContext = starCanvas.getContext("webgl", {
    ...flags,
    alpha: false,
  });
  const name = document.querySelector<HTMLElement>('[data-trail="name"]');
  if (!context || !starContext || !name) {
    root.dataset.sky = "off";
    return () => delete root.dataset.sky;
  }
  const gl = context;
  const sgl = starContext;
  const nameEl = name;

  const stop = new AbortController();
  const { signal } = stop;

  let still = isStill();
  let small = false;
  let dustCount = 0;
  let starCount = 0;
  // Every 6th particle also glows; phones every 10th once the name is the trail
  let fullGlow = 0;
  let trailGlow = 0;
  let pixel = 1;
  let trailWidth = 0;
  function pickSizes() {
    small = innerWidth <= 820;
    dustCount = small ? 14000 : DUST_MAX;
    starCount = small ? 500 : STAR_MAX;
    fullGlow = dustCount / 6;
    trailGlow = small ? dustCount / 10 : fullGlow;
    pixel = small ? 0.95 : 1.25;
    trailWidth = small ? 0.035 : 0.06;
  }
  pickSizes();

  const mailEl = document.querySelector<HTMLElement>('[data-trail="mail"]');
  let arrived = false;

  const dust = createProgram(gl, dustVertex, dustFragment);
  const stars = createProgram(sgl, starVertex, starFragment);
  const seeds = new Float32Array(DUST_MAX * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  const seedBuffer = createBuffer(gl, seeds);
  const starBuffer = createBuffer(sgl, scatterStars(STAR_MAX));
  let nameBuffer: WebGLBuffer | null = null;

  let width = 0;
  let height = 0;
  let aspect = 1;
  let ratio = 1;

  let trail: Trail | null = null;
  let lightHeadings: (head: number) => void = () => {};
  let reveal: ReturnType<typeof startReveal> | null = null;
  let revealEnded = false;
  const revealStop = new AbortController();
  signal.addEventListener("abort", () => revealStop.abort());
  function endReveal() {
    revealEnded = true;
    revealStop.abort();
    reveal = null;
  }
  let nameSize = 1;
  let head = 0;
  const trailPoints = new Float32Array(TRAIL_POINTS * 2);
  const trailCalm = new Float32Array(TRAIL_POINTS);

  const mouse = [9, 9]; // far off-screen
  const starOffset = [0, 0];
  let starSpeed = 0;
  let lastScroll = scrollY;
  let drift = 0;
  let lastTime = 0;
  let introStart = 0;
  let frameId = 0;
  const pace = createPace();
  /** Scroll or pointer input; after 2s without any the loop drops to ~30 fps. */
  let lastInput = performance.now();
  let lastDrawn = 0;
  const drawnStars = { x: NaN, y: NaN, lines: false };
  let leadStyle = "";

  /** Height is 100lvh, so the phone URL bar doesn't reset the canvas. */
  function resize() {
    const newHeight = largeViewportHeight();
    // At most ~4M pixels per canvas, so big high-DPI screens don't fill 11M each
    const newRatio = Math.min(
      devicePixelRatio || 1,
      1.75,
      Math.sqrt(4e6 / (innerWidth * newHeight)),
    );
    if (innerWidth === width && newHeight === height && newRatio === ratio) {
      return false;
    }
    ratio = newRatio;
    width = innerWidth;
    height = newHeight;
    aspect = width / height;
    for (const [element, context] of [
      [canvas, gl],
      [starCanvas, sgl],
    ] as const) {
      element.width = width * ratio;
      element.height = height * ratio;
      element.style.height = `${height}px`;
      context.viewport(0, 0, element.width, element.height);
    }
    drawnStars.x = NaN;
    return true;
  }

  function measure() {
    if (lost) return;
    measuredFor = layoutKey();
    const fontSize = parseFloat(getComputedStyle(nameEl).fontSize);
    nameSize = clamp(fontSize / 200, 0.46, 0.74);
    pickSizes();
    drawnStars.x = NaN;
    // Sampling the letters is slow: only when the name itself changed
    const box = nameEl.getBoundingClientRect();
    const nameKey = [
      root.lang,
      fontSize,
      box.width,
      box.height,
      dustCount,
    ].join();
    if (nameKey !== sampledFor) {
      sampledFor = nameKey;
      if (nameBuffer) gl.deleteBuffer(nameBuffer);
      nameBuffer = createBuffer(gl, sampleName(nameEl, logo, dustCount));
    }

    // Hidden content is measured where it will end up, not where it slides in from
    root.dataset.measuring = "";
    trail = buildTrail();
    delete root.dataset.measuring;
    if (!still && !revealEnded) reveal ??= startReveal(revealStop.signal);
    if (!trail) reveal?.lightAll();
    lightHeadings = wireHeadings(wires, trail?.gates ?? [], (heading) =>
      reveal?.light(heading),
    );
    root.dataset.sky = "lit";
    requestFrame();
  }

  function moveTrail(trail: Trail, morph: number, dt: number, sy: number) {
    const target = lengthAtScroll(trail, sy + height * 0.7);
    // After a menu jump, fly only the last stretch, not across the whole page
    const gap = target - head;
    if (Math.abs(gap) > height * 2.5) {
      head = target - Math.sign(gap) * height * 1.2;
    }
    head += (target - head) * (1 - Math.exp(-dt * 5));
    if (!Number.isFinite(head)) head = target;

    const normal = Math.max(700, height * 1.25);
    const afterTitle = head - trail.gates[trail.gates.length - 1].exit;
    const stretched = trail.twoColumns ? afterTitle * 1.08 : 0;
    const visible = Math.min(head, Math.max(normal, stretched));

    for (let i = 0; i < TRAIL_POINTS; i++) {
      const p = pointAt(trail, head - visible * (1 - i / (TRAIL_POINTS - 1)));
      trailPoints[i * 2] = ((p.x / width) * 2 - 1) * aspect;
      trailPoints[i * 2 + 1] = 1 - ((p.y - sy) / height) * 2;
      trailCalm[i] = p.calm;
    }

    lightHeadings(still ? Infinity : head);

    const end = trail.points[trail.points.length - 1].length;
    if (!arrived && head > end - 30) {
      arrived = true;
      mailEl?.classList.add("is-reached");
    } else if (arrived && head < end - 150) {
      arrived = false;
      mailEl?.classList.remove("is-reached");
    }

    const tip = pointAt(trail, head);
    const opacity = Math.max(0, (morph - 0.75) * 4).toFixed(2);
    const style = `translate(${tip.x.toFixed(1)}px, ${tip.y.toFixed(1)}px) scale(${small ? 0.75 : 1})`;
    if (opacity + style !== leadStyle) {
      leadStyle = opacity + style;
      lead.style.opacity = opacity;
      lead.style.transform = style;
    }

    return (visible / normal) * (small ? 1.5 : 1);
  }

  function moveStars(dt: number, sy: number) {
    const dy = sy - lastScroll;
    const dx = drift;
    drift = 0;
    lastScroll = sy;
    if (still) return;

    starOffset[0] += (dx / width) * 1.6 + dt * 0.006;
    starOffset[1] -= (dy / height) * 0.25;
    const speed = clamp((dx / width) * 18, -1.6, 1.6);
    starSpeed += (speed - starSpeed) * 0.22;
  }

  function drawStars() {
    const lines = Math.abs(starSpeed) > 0.004;
    const px = (a: number, b: number, size: number) =>
      Math.abs(a - b) * size * ratio * 0.5;
    if (
      !lines &&
      !drawnStars.lines &&
      px(starOffset[0], drawnStars.x, width) < 0.33 &&
      px(starOffset[1], drawnStars.y, height) < 0.33
    ) {
      return;
    }
    drawnStars.x = starOffset[0];
    drawnStars.y = starOffset[1];
    drawnStars.lines = lines;

    sgl.clearColor(0, 0, 0, 1);
    sgl.clear(sgl.COLOR_BUFFER_BIT);
    sgl.enable(sgl.BLEND);
    sgl.blendFunc(sgl.ONE, sgl.ONE);
    stars.use();
    stars.attribute("a", starBuffer, 4);
    sgl.uniform2f(stars.uniform("offset"), starOffset[0], starOffset[1]);
    sgl.uniform1f(stars.uniform("pixel"), ratio);
    sgl.uniform2f(stars.uniform("velocity"), 0, 0);
    sgl.drawArrays(sgl.POINTS, 0, starCount * 2);

    if (lines) {
      sgl.uniform2f(stars.uniform("velocity"), starSpeed, 0);
      sgl.drawArrays(sgl.LINES, 0, starCount * 2);
    }
  }

  function drawDust(time: number, dt: number, sy: number) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!nameBuffer) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    // 0: name, 1: trail; changes over the first half screen of scrolling
    const morph = still ? 0 : clamp((sy - 8) / (height * 0.5), 0, 1);
    const density = trail ? moveTrail(trail, morph, dt, sy) : 0;
    const intro = introPlayed
      ? 0
      : Math.pow(Math.max(0, 1 - (lastTime - introStart) / 2.2), 3) * 1.6;
    if (lastTime - introStart > 2.2) introPlayed = true;

    dust.use();
    dust.attribute("a", nameBuffer, 3);
    dust.attribute("s", seedBuffer, 4);
    gl.uniform2fv(dust.uniform("P[0]"), trailPoints);
    gl.uniform1fv(dust.uniform("Q[0]"), trailCalm);
    gl.uniform2f(dust.uniform("mouse"), mouse[0], mouse[1]);
    gl.uniform2f(dust.uniform("view"), width, height);
    const set = (name: string, value: number) =>
      gl.uniform1f(dust.uniform(name), value);
    set("morph", morph);
    set("time", time);
    set("aspect", aspect);
    set("intro", still ? 0 : intro);
    set("density", density);
    set("nameSize", nameSize);
    // Low-DPR screens round tiny dots up to a pixel; phones get bigger dots to match
    set("nameDot", small && ratio > 1.25 ? 1.25 : 1);
    set("scroll", sy);
    set("pixel", ratio * pixel);
    set("trailWidth", trailWidth);
    const glowCount = Math.floor(mix(fullGlow, trailGlow, morph));
    set("glowGain", fullGlow / glowCount);

    set("glow", 0);
    gl.drawArrays(gl.POINTS, 0, dustCount);
    set("glow", 1);
    gl.drawArrays(gl.POINTS, 0, glowCount);
  }

  function frame(now: number) {
    frameId = 0;
    if (lost) return;
    if (!still && pace.skip(now)) return requestFrame();
    if (!still && now - lastInput > 2000 && now - lastDrawn < 30) {
      return requestFrame();
    }
    lastDrawn = now;
    const sy = scrollY; // read once: later reads would force layout after our writes
    // dt follows the real clock; the shader's time stands still with motion off
    const clock = now / 1000;
    const dt = clamp(clock - lastTime || 0.016, 0, 0.05);
    lastTime = clock;
    const time = still ? 0 : clock;
    introStart ||= clock;

    // Moved to the scroll it was drawn for, so it stays glued to content between frames
    canvas.style.transform = `translate3d(0, ${sy}px, 0)`;
    moveStars(dt, sy);
    drawStars();
    drawDust(time, dt, sy);

    if (!still && !document.hidden) requestFrame();
  }

  function requestFrame() {
    if (!frameId && !signal.aborted) frameId = requestAnimationFrame(frame);
  }

  let lost = false;
  let measureTimer: ReturnType<typeof setTimeout>;
  let measuredFor = "";
  let sampledFor = "";
  const layoutKey = () => {
    const name = nameEl.getBoundingClientRect();
    return [
      root.lang,
      innerWidth,
      document.body.offsetHeight,
      name.width,
      name.height,
    ].join();
  };
  const measureSoon = () => {
    clearTimeout(measureTimer);
    measureTimer = setTimeout(() => {
      if (nameBuffer && layoutKey() !== measuredFor) measure();
    }, 130);
  };

  addEventListener(
    "resize",
    () => {
      if (!resize()) return; // e.g. only the phone URL bar moved
      requestFrame();
      measureSoon();
    },
    { signal },
  );
  document.addEventListener("visibilitychange", requestFrame, { signal });
  onDrift((dx) => (drift += dx), signal);
  document.fonts.addEventListener("loadingdone", measureSoon, { signal });

  addEventListener(
    "scroll",
    () => {
      lastInput = performance.now();
      if (still) requestFrame();
    },
    { signal, passive: true },
  );
  addEventListener(
    "pointermove",
    (e) => {
      if (still || e.pointerType !== "mouse") return;
      lastInput = performance.now();
      mouse[0] = ((e.clientX / width) * 2 - 1) * aspect;
      mouse[1] = 1 - (e.clientY / height) * 2;
    },
    { signal, passive: true },
  );

  const offMotion = onMotionChange(() => {
    still = isStill();
    introPlayed = true; // resuming must not replay the stars gathering
    if (still) {
      endReveal();
      mouse[0] = mouse[1] = 9;
    }
    lastInput = performance.now();
    requestFrame();
  });

  for (const element of [canvas, starCanvas]) {
    element.addEventListener(
      "webglcontextlost",
      () => {
        lost = true; // measure() must not light the (now invisible) name again
        root.dataset.sky = "off";
        endReveal();
        lightHeadings(Infinity);
      },
      { signal },
    );
  }

  const layout = new ResizeObserver(measureSoon);
  layout.observe(document.body);

  resize();
  requestFrame();

  const logo = new Image();
  logo.src = logoSrc;
  // A refused font load (Brave) only means the fallback font, not sky off
  const nameFont = `400 1em ${getComputedStyle(nameEl).fontFamily}`;
  const fontLoaded = Promise.resolve()
    .then(() => document.fonts.load(nameFont))
    .catch(() => {});
  Promise.all([logo.decode(), Promise.race([fontLoaded, wait(2000)])])
    .then(() => {
      if (signal.aborted) return;
      introStart = 0;
      measure();
    })
    .catch(() => {
      if (!signal.aborted) root.dataset.sky = "off";
    });

  return () => {
    stop.abort();
    offMotion();
    cancelAnimationFrame(frameId);
    clearTimeout(measureTimer);
    layout.disconnect();
    dust.dispose();
    stars.dispose();
    for (const buffer of [seedBuffer, nameBuffer]) gl.deleteBuffer(buffer);
    sgl.deleteBuffer(starBuffer);
    lvhProbe?.remove();
    lvhProbe = null;
    delete root.dataset.sky;
  };
}

/** On 90/120 Hz screens that miss frames: every other frame, steady 60 beats uneven 120. */
function createPace() {
  let last = 0;
  let base = Infinity;
  let late = 0;
  let halvedUntil = 0;
  let next = 0;

  return {
    skip(now: number) {
      const gap = now - last;
      last = now;
      if (gap > 50) return false;
      base = Math.min(base * 1.002, gap);

      if (now < halvedUntil) {
        if (now < next - 2) return true;
        next = Math.max(next, now - 4) + base * 2;
        return false;
      }
      late = late * 0.95 + (gap > base * 1.5 ? 0.05 : 0);
      if (late > 0.25 && base < 12) {
        halvedUntil = now + 8000;
        late = 0;
        next = now + base * 2;
      }
      return false;
    },
  };
}

let lvhProbe: HTMLElement | null = null;

function largeViewportHeight() {
  if (!CSS.supports("height", "100lvh")) return innerHeight;
  if (!lvhProbe) {
    lvhProbe = document.createElement("div");
    lvhProbe.style.cssText =
      "position:fixed;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
    document.body.append(lvhProbe);
  }
  return Math.max(lvhProbe.offsetHeight, innerHeight);
}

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
