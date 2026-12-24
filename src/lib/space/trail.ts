import { clamp, mix } from "../math";

/** Trail path in document px. Marked in JSX: data-trail, data-trail-heading, data-trail-gap. */

type Point = [x: number, y: number];
type Box = { left: number; right: number; top: number; bottom: number };

export type TrailPoint = {
  x: number;
  y: number;
  length: number;
  /** Scroll depth at which the trail reaches this point. */
  reach: number;
  calm: number;
};

export type Gate = {
  heading: HTMLElement;
  lineStart: number;
  enter: number;
  exit: number;
  line: Point[];
};

export type Trail = {
  points: TrailPoint[];
  gates: Gate[];
  twoColumns: boolean;
};

const all = (selector: string) => [
  ...document.querySelectorAll<HTMLElement>(selector),
];

const boxOf = (element: Element): Box => {
  const r = element.getBoundingClientRect();
  return {
    left: r.left,
    right: r.right,
    top: r.top + scrollY,
    bottom: r.bottom + scrollY,
  };
};

class Pen {
  points: Point[] = [];

  get last() {
    return this.points.length - 1;
  }

  curve(a: Point, b: Point, c: Point, d: Point) {
    for (let i = this.points.length ? 1 : 0; i <= 48; i++) {
      const t = i / 48;
      const q = 1 - t;
      const at = (k: 0 | 1) =>
        q * q * q * a[k] +
        3 * q * q * t * b[k] +
        3 * q * t * t * c[k] +
        t * t * t * d[k];
      this.points.push([at(0), at(1)]);
    }
  }

  line([x1, y1]: Point, [x2, y2]: Point, steps: number) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      this.points.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
    }
  }

  glide(x: number, top: number, bottom: number, sway: number) {
    const height = bottom - top;
    if (height <= 0) return;
    const waves = Math.max(2, Math.round(height / 420));
    for (let i = 1; i <= 60; i++) {
      const t = i / 60;
      const wave = Math.sin(t * Math.PI * waves) * Math.sin(t * Math.PI);
      this.points.push([x + sway * wave, top + height * t]);
    }
  }

  arc([cx, cy]: Point, radius: number, fromDeg: number, toDeg: number) {
    for (let i = 1; i <= 90; i++) {
      this.points.push(
        onCircle([cx, cy], radius, fromDeg + ((toDeg - fromDeg) * i) / 90),
      );
    }
  }
}

const onCircle = ([cx, cy]: Point, radius: number, deg: number): Point => {
  const rad = (deg * Math.PI) / 180;
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
};

export function buildTrail(): Trail | null {
  const pick = (name: string) =>
    document.querySelector(`[data-trail="${name}"]`);
  const nameEl = pick("name");
  const pitchEl = pick("pitch");
  const mailEl = pick("mail");
  const orbitEl = pick("orbit");
  const headings = all("[data-trail-heading]");
  const gaps = all("[data-trail-gap]");
  const projects = all('[data-trail="project"]');
  if (!nameEl || !pitchEl || !mailEl || !orbitEl) return null;
  if (headings.length !== gaps.length) return null;

  const width = innerWidth;
  const height = innerHeight;
  // Content width comes from CSS (--page, --gutter): measure the name's container
  const margin = nameEl
    .closest(".container-page")!
    .getBoundingClientRect().left;
  const leftLane = Math.max(7, margin - Math.min(58, margin * 0.6));
  const rightLane = width - leftLane;
  const sway = Math.min(12, leftLane * 0.35);
  const swayAt = (x: number) => (x < width / 2 ? sway : -sway);

  const pen = new Pen();

  const name = boxOf(nameEl);
  const start: Point = [
    name.left + (name.right - name.left) * 0.16,
    name.bottom - 30,
  ];
  let x = leftLane;
  let y = boxOf(pitchEl).top + 50;
  pen.curve(
    start,
    [leftLane + (start[0] - leftLane) * 0.3, start[1]],
    [leftLane, start[1] + 10],
    [leftLane, y],
  );

  let woven = false;
  const passes = headings.map((heading, i) => {
    const box = boxOf(heading);
    const middle =
      box.top + parseFloat(getComputedStyle(heading).fontSize) * 0.6;
    let turn = Math.max(y, Math.min(boxOf(gaps[i]).bottom + 10, middle - 60));
    let toRight = x < width / 2;

    if (!woven && projects.length > 1 && boxOf(projects[1]).bottom < box.top) {
      woven = true;
      const top = boxOf(projects[0]).bottom;
      const bottom = boxOf(projects[1]).top;
      const space = bottom - top;
      const rest = space * 0.12;
      const old = x;
      x = toRight ? rightLane : leftLane;
      pen.glide(old, y, top + rest, swayAt(old));
      pen.curve(
        [old, top + rest],
        [old, top + space * 0.75],
        [x, top + space * 0.25],
        [x, bottom - rest],
      );
      y = bottom - rest;
      toRight = !toRight;
    }

    if (i === headings.length - 1) {
      const old = x;
      const space = middle - turn;
      x = leftLane;
      pen.glide(old, y, turn, swayAt(old));
      pen.curve(
        [old, turn],
        [old, turn + space * 0.62],
        [x, turn + space * 0.08],
        [x, turn + space * 0.66],
      );
      y = turn + space * 0.66;
      turn = y;
      toRight = true;
    }

    const enterX = toRight ? box.left - 6 : box.right + 6;
    const exitX = toRight ? box.right : box.left;
    pen.glide(x, y, turn, swayAt(x));
    const lead = pen.last;
    pen.curve(
      [x, turn],
      [x, turn + (middle - turn) * 0.8],
      [enterX + (x - enterX) * 0.55, middle],
      [enterX, middle],
    );
    const enter = pen.last;
    pen.line([enterX, middle], [exitX, middle], 24);
    const exit = pen.last;

    if (i < headings.length - 1) {
      x = toRight ? rightLane : leftLane;
      y = middle + 76;
      pen.curve(
        [exitX, middle],
        [exitX + (x - exitX) * 0.7, middle],
        [x, middle + 14],
        [x, y],
      );
    }
    return { heading, lead, enter, exit, end: [exitX, middle] as Point };
  });

  // Contact layout comes from CSS, not from the window width
  const twoColumns = getComputedStyle(mailEl.parentElement!).display === "grid";
  const [lineFrom, lineTo] = drawFinale(
    pen,
    passes[passes.length - 1].end,
    boxOf(mailEl),
    boxOf(orbitEl),
    rightLane,
    twoColumns,
  );

  let length = 0;
  let reach = -Infinity;
  const bottom = document.documentElement.scrollHeight - height * 0.33;
  const points = pen.points.map(([px, py], i): TrailPoint => {
    const [qx, qy] = pen.points[Math.max(0, i - 1)];
    const step = Math.hypot(px - qx, py - qy);
    length += step;
    // The path sometimes turns upward but scrolling doesn't, so `reach` only grows
    reach = Math.max(reach, Math.min(bottom, Math.max(py, reach + step * 0.2)));
    return { x: px, y: py, length, reach, calm: 0 };
  });

  const calmBetween = (from: number, to: number, fade: number) => {
    for (const p of points) {
      const distance = Math.max(from - p.length, p.length - to, 0);
      p.calm = Math.max(p.calm, 1 - distance / fade);
    }
  };
  const underline: [start: number, end: number] = [
    points[lineFrom].length,
    points[lineTo].length,
  ];
  calmBetween(underline[0], underline[1], 170);

  const gates = passes.map((pass): Gate => {
    const enter = points[pass.enter].length;
    const exit = points[pass.exit].length;
    const run = enter - points[pass.lead].length;
    const lineStart = enter - Math.min(width * 0.42, run * 0.72);
    calmBetween(enter, exit, 150);
    return {
      heading: pass.heading,
      lineStart,
      enter,
      exit,
      line: points
        .slice(findIndex(points, "length", lineStart), pass.enter + 1)
        .map((p): Point => [p.x, p.y]),
    };
  });

  return { points, gates, twoColumns };
}

function drawFinale(
  pen: Pen,
  from: Point,
  mail: Box,
  orbit: Box,
  rightLane: number,
  twoColumns: boolean,
): [number, number] {
  const [x, y] = from;
  const center: Point = [
    (orbit.left + orbit.right) / 2,
    (orbit.top + orbit.bottom) / 2,
  ];
  const [cx, cy] = center;
  const radius = (orbit.right - orbit.left) / 2;
  const lineY = mail.bottom - 1.5;

  const underline = (startX: number, endX: number): [number, number] => {
    const first = pen.last;
    pen.line([startX, lineY], [endX, lineY], 40);
    return [first, pen.last];
  };

  if (twoColumns) {
    const reach = (cx - x) * 0.42;
    pen.curve(
      [x, y],
      [x + reach, y],
      [cx - reach, cy - radius],
      [cx, cy - radius],
    );
    pen.arc(center, radius, -90, 112);
    const leave = onCircle(center, radius, 112);
    const tilt = (22 * Math.PI) / 180;
    const pull = radius * 0.72;
    const startX = mail.right + 14;
    pen.curve(
      leave,
      [leave[0] - Math.cos(tilt) * pull, leave[1] - Math.sin(tilt) * pull],
      [startX + (leave[0] - startX) * 0.55, lineY],
      [startX, lineY],
    );
    return underline(startX, mail.left - 8);
  }

  // The address has bottom padding, so its text sits above the box center
  const endX = Math.min(mail.right + 44, rightLane);
  const endY = mail.top + (mail.bottom - mail.top) * 0.45;
  const halfway = (y + endY) / 2;
  pen.curve([x, y], [rightLane, y], [rightLane, y + 10], [rightLane, halfway]);
  pen.curve(
    [rightLane, halfway],
    [rightLane, endY],
    [rightLane - 4, endY],
    [endX, endY],
  );
  return [pen.last - 12, pen.last];
}

function findIndex(
  points: TrailPoint[],
  key: "length" | "reach",
  value: number,
) {
  let low = 0;
  let high = points.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (points[middle][key] < value) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function pointAt({ points }: Trail, length: number) {
  const i = Math.max(1, findIndex(points, "length", length));
  const a = points[i - 1];
  const b = points[i];
  const t = clamp((length - a.length) / (b.length - a.length || 1), 0, 1);
  return {
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    calm: mix(a.calm, b.calm, t),
  };
}

export function lengthAtScroll({ points }: Trail, y: number) {
  const i = Math.max(1, findIndex(points, "reach", y));
  const a = points[i - 1];
  const b = points[i];
  if (i === points.length - 1 && y >= b.reach) return b.length;
  const t = clamp((y - a.reach) / (b.reach - a.reach || 1), 0, 1);
  return mix(a.length, b.length, t);
}
