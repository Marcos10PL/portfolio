/** <html data-motion="on"|"off">, set before paint by boot.ts; without JS, CSS uses the media query. */

export const MOTION_KEY = "motion";
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const EVENT = "motionchange";

const root = () => document.documentElement;

export function isStill() {
  const set = root().dataset.motion;
  return set ? set === "off" : matchMedia(REDUCED_QUERY).matches;
}

/** Pausing stops self-motion; only the system setting also makes requested scrolls instant. */
export const scrollBehavior = (): ScrollBehavior =>
  matchMedia(REDUCED_QUERY).matches ? "auto" : "smooth";

export function setStill(still: boolean) {
  const value = still ? "off" : "on";
  root().dataset.motion = value;
  try {
    localStorage.setItem(MOTION_KEY, value);
  } catch {} // storage blocked: the choice lasts until reload
  dispatchEvent(new Event(EVENT));
}

let following = false;

function followSystem() {
  if (following) return;
  following = true;
  const media = matchMedia(REDUCED_QUERY);
  media.addEventListener("change", () => {
    try {
      if (localStorage.getItem(MOTION_KEY)) return;
    } catch {}
    root().dataset.motion = media.matches ? "off" : "on";
    dispatchEvent(new Event(EVENT));
  });
}

export function onMotionChange(callback: () => void) {
  followSystem();
  addEventListener(EVENT, callback);
  return () => removeEventListener(EVENT, callback);
}
