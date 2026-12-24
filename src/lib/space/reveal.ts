const LISTS = ".experience-jobs, .skills-groups, .big-projects";
const STAGGER = 90;

export function startReveal(signal: AbortSignal) {
  const root = document.documentElement;
  const groups = new Map<Element, HTMLElement[]>();
  for (const heading of document.querySelectorAll("[data-trail-heading]")) {
    const items: HTMLElement[] = [];
    for (
      let next = heading.nextElementSibling;
      next && !next.matches("[data-trail-heading]");
      next = next.nextElementSibling
    ) {
      const list = next.matches(LISTS) ? [...next.children] : [next];
      items.push(...(list as HTMLElement[]));
    }
    for (const item of items) item.dataset.reveal = "";
    groups.set(heading, items);
  }

  const lit = new Set<Element>();
  const inView = new Set<Element>();
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const show = () => {
    let n = 0;
    for (const [heading, items] of groups) {
      if (!lit.has(heading)) continue;
      for (const item of items) {
        if (!inView.has(item) || item.classList.contains("is-shown")) continue;
        const delay = n++ * STAGGER;
        item.style.transitionDelay = `${delay}ms`;
        item.classList.add("is-shown", "is-showing");
        visibility.unobserve(item);
        const timer = setTimeout(() => {
          item.classList.remove("is-showing");
          item.style.transitionDelay = "";
          timers.delete(timer);
        }, delay + 900);
        timers.add(timer);
      }
    }
  };

  const visibility = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target);
      }
      show();
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  for (const items of groups.values()) {
    for (const item of items) visibility.observe(item);
  }
  root.dataset.revealing = "";

  // Keyboard focus must never sit on hidden content: a focused item shows at once
  document.addEventListener(
    "focusin",
    (e) => {
      const item = (e.target as Element).closest?.("[data-reveal]");
      if (!item || item.classList.contains("is-shown")) return;
      item.classList.add("is-shown");
      visibility.unobserve(item);
    },
    { signal },
  );

  signal.addEventListener("abort", () => {
    visibility.disconnect();
    for (const timer of timers) clearTimeout(timer);
    delete root.dataset.revealing;
    for (const items of groups.values()) {
      for (const item of items) {
        delete item.dataset.reveal;
        item.classList.remove("is-shown", "is-showing");
        item.style.transitionDelay = "";
      }
    }
  });

  return {
    light(heading: Element) {
      if (lit.has(heading)) return;
      lit.add(heading);
      show();
    },
    lightAll() {
      for (const heading of groups.keys()) lit.add(heading);
      show();
    },
  };
}
