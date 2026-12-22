import { useEffect, useRef } from "react";

/**
 * Nieskończona karuzela na zwykłym przewijaniu przeglądarki.
 *
 * Lista jest w DOM-ie trzy razy. Zawsze stoimy w środkowej kopii, a gdy ktoś
 * dojedzie do pierwszej lub trzeciej, po zatrzymaniu przeskakujemy o całą kopię.
 * Karty są identyczne, więc tego nie widać.
 *
 * Klasy is-active i is-jumping zmieniamy wprost w DOM-ie: muszą się zmienić
 * w tej samej chwili co pozycja przewijania, a nie dopiero po renderze.
 */
export function useLoopScroll(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const active = useRef(count);

  const cards = () => [...track.current!.children] as HTMLElement[];
  const cardStep = () => {
    const [first, ...rest] = cards();
    return (rest[count - 1].offsetLeft - first.offsetLeft) / count;
  };

  const markActive = () => {
    const nearest = Math.round(track.current!.scrollLeft / cardStep());
    active.current = Math.max(0, Math.min(count * 3 - 1, nearest));
    cards().forEach((card, i) =>
      card.classList.toggle("is-active", i === active.current),
    );
  };

  const backToMiddle = () => {
    const copies =
      active.current < count ? 1 : active.current >= 2 * count ? -1 : 0;
    if (!copies) return;
    const element = track.current!;
    element.classList.add("is-jumping");
    element.scrollLeft += copies * count * cardStep();
    markActive();
    void element.offsetWidth; // wymusza układ, zanim wrócą animacje
    requestAnimationFrame(() => element.classList.remove("is-jumping"));
  };

  const goTo = (index: number) => {
    const by = index - active.current;
    backToMiddle();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current!.scrollTo({
      left: (active.current + by) * cardStep(),
      behavior: still ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    const element = track.current!;
    const stop = new AbortController();
    const { signal } = stop;
    let idle: ReturnType<typeof setTimeout>;

    const align = () => {
      element.scrollLeft = active.current * cardStep();
      markActive();
    };
    align();
    addEventListener("resize", align, { signal });
    element.addEventListener(
      "scroll",
      () => {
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
    // Funkcje powyżej korzystają tylko z refów i `count`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return {
    track,
    goTo,
    move: (by: number) => goTo(active.current + by),
    isActive: (index: number) => index === active.current,
  };
}
