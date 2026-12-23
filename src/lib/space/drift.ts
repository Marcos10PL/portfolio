/** Reported by the source (carousel): only it can tell real motion from loop jumps. */
const DRIFT = "sky:drift";

export function reportDrift(dx: number) {
  if (dx) dispatchEvent(new CustomEvent<number>(DRIFT, { detail: dx }));
}

export function onDrift(listener: (dx: number) => void, signal: AbortSignal) {
  addEventListener(
    DRIFT,
    e => listener((e as CustomEvent<number>).detail),
    { signal },
  );
}
