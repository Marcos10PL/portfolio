import { useEffect, useRef } from "react";
import { clamp } from "@/lib/math";
import { scrollBehavior } from "@/lib/motion";
import { reportDrift } from "@/lib/space/drift";

/** 3 copies; once scrolling stops it jumps back to the middle one. */
export function useLoopScroll(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const active = useRef(count);
  const reported = useRef(0);

  const step = useRef(0);

  const cards = () => track.current!.children;
  const cardStep = () => {
    const list = cards() as HTMLCollectionOf<HTMLElement>;
    return (list[count].offsetLeft - list[0].offsetLeft) / count;
  };

  // Classes are set on the DOM so they change in the same frame as scrollLeft
  const markActive = () => {
    if (!step.current) return;
    const nearest = Math.round(track.current!.scrollLeft / step.current);
    const next = clamp(nearest, 0, count * 3 - 1);
    const list = cards();
    if (next !== active.current)
      list[active.current]?.classList.remove("is-active");
    list[next].classList.add("is-active");
    active.current = next;
  };

  const backToMiddle = () => {
    const copies =
      active.current < count ? 1 : active.current >= 2 * count ? -1 : 0;
    if (!copies) return;
    const element = track.current!;
    element.classList.add("is-jumping");
    element.scrollLeft += copies * count * step.current;
    reported.current = element.scrollLeft;
    markActive();
    void element.offsetWidth; // force layout before transitions come back
    requestAnimationFrame(() => element.classList.remove("is-jumping"));
  };

  const goTo = (index: number) => {
    const by = index - active.current;
    backToMiddle();
    track.current!.scrollTo({
      left: (active.current + by) * step.current,
      behavior: scrollBehavior(),
    });
  };

  useEffect(() => {
    const element = track.current!;
    const stop = new AbortController();
    const { signal } = stop;
    let idle: ReturnType<typeof setTimeout>;

    let width = 0;
    const align = () => {
      if (innerWidth === width) return; // e.g. only the phone URL bar moved
      width = innerWidth;
      step.current = cardStep();
      element.scrollLeft = active.current * step.current;
      reported.current = element.scrollLeft;
      markActive();
    };
    align();
    addEventListener("resize", align, { signal });
    element.addEventListener(
      "scroll",
      () => {
        reportDrift(element.scrollLeft - reported.current);
        reported.current = element.scrollLeft;
        markActive();
        clearTimeout(idle);
        idle = setTimeout(backToMiddle, 160);
      },
      { signal, passive: true },
    );
    return () => {
      stop.abort();
      clearTimeout(idle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return {
    track,
    goTo,
    move: (by: number) => goTo(active.current + by),
    isActive: (index: number) => index === active.current,
  };
}
