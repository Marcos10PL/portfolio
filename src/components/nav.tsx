"use client";

import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { clamp, mix, toPath } from "@/lib/math";

// drop: how many px lower the star hangs
const stars = [
  { id: "experience", drop: 14 },
  { id: "projects", drop: 0 },
  { id: "skills", drop: 18 },
  { id: "contact", drop: 4 },
] as const;

export default function Nav() {
  const t = useTranslations("nav");
  const other = useLocale() === "pl" ? "en" : "pl";

  const box = useRef<HTMLDivElement>(null);
  const lang = useRef<HTMLAnchorElement>(null);
  const way = useRef<SVGPathElement>(null);
  const toLang = useRef<SVGPathElement>(null);
  const passed = useRef<SVGPathElement>(null);
  const comet = useRef<SVGGElement>(null);

  useEffect(() => {
    const stop = new AbortController();
    const { signal } = stop;
    const present = stars
      .map((star, k) => ({
        ...star,
        link: box.current!.querySelectorAll<HTMLElement>(".nav-star")[k],
        section: document.getElementById(star.id),
      }))
      .filter((star) => {
        star.link.style.display = star.section ? "" : "none";
        return star.section;
      });
    // Contact links go to the very bottom, where the trail reaches the address
    document.addEventListener(
      "click",
      (e) => {
        const link = (e.target as Element).closest?.('a[href="#contact"]');
        if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        history.pushState(null, "", "#contact");
        scrollTo({ top: document.documentElement.scrollHeight });
        document.getElementById("contact")?.focus({ preventScroll: true });
      },
      { signal },
    );

    const links = present.map((star) => star.link);
    const sections = present.map((star) => star.section!);
    let points: number[][] = [];
    let tops: number[] = [];
    let current = -2;
    let shown = -1;
    let frame = 0;

    const moveComet = () => {
      frame = 0;
      const middle = innerHeight;
      const progress = tops.reduce(
        (sum, top) => sum + clamp((0.8 - (top - scrollY) / middle) / 0.5, 0, 1),
        0,
      );
      if (points.length < 2 || Math.abs(progress - shown) < 1e-4) return;
      shown = progress;
      const i = Math.min(present.length - 1, Math.floor(progress));
      const [ax, ay] = points[i];
      const [bx, by] = points[i + 1];
      const x = mix(ax, bx, progress - i);
      const y = mix(ay, by, progress - i);
      const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;

      comet.current!.setAttribute(
        "transform",
        `translate(${x} ${y}) rotate(${angle})`,
      );
      (comet.current!.firstElementChild as SVGElement).style.opacity = String(
        Math.min(1, progress * 4) * 0.6,
      );
      passed.current!.setAttribute(
        "d",
        toPath([...points.slice(0, i + 1), [x, y]]),
      );
      const now = Math.round(progress) - 1;
      if (now !== current) {
        current = now;
        links.forEach((link, k) =>
          link.setAttribute("aria-current", String(k === now)),
        );
      }
    };

    const measure = () => {
      tops = sections.map(
        (section) => section.getBoundingClientRect().top + scrollY,
      );
      shown = -1;
      const area = box.current!.getBoundingClientRect();
      points = [
        [-8, 24],
        ...links.map((link, k) => {
          const r = link.getBoundingClientRect();
          return [
            r.left - area.left + r.width / 2,
            r.top - area.top + 6 + present[k].drop + 11,
          ];
        }),
      ];
      const end = lang.current!.getBoundingClientRect();
      const target = [
        end.left - area.left - 3,
        end.top - area.top + end.height / 2,
      ];
      way.current!.setAttribute("d", toPath(points));
      toLang.current!.setAttribute(
        "d",
        toPath([points[points.length - 1], target]),
      );
      moveComet();
    };

    document.fonts.ready.then(() => signal.aborted || measure());
    const layout = new ResizeObserver(() => measure());
    layout.observe(document.body);
    addEventListener(
      "scroll",
      () => (frame ||= requestAnimationFrame(moveComet)),
      { signal, passive: true },
    );
    return () => {
      stop.abort();
      layout.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav className="nav">
      <a className="nav-logo" href="#start" aria-label={t("home")}>
        <span className="logo-m" />
      </a>

      <div className="nav-stars" ref={box}>
        <svg aria-hidden>
          <path ref={way} fill="none" stroke="#6a4db3" strokeDasharray="2 5" />
          <path
            ref={toLang}
            fill="none"
            stroke="var(--cyan)"
            strokeOpacity={0.6}
            strokeDasharray="2 5"
          />
          <path
            ref={passed}
            fill="none"
            stroke="var(--lavender)"
            strokeWidth={1.5}
          />
          <g ref={comet}>
            <path d="M0-3L-46 0L0 3Z" fill="var(--cyan)" />
            <circle r={4.5} fill="#fff" />
          </g>
        </svg>
        {stars.map(({ id, drop }, i) => (
          <a
            key={id}
            href={`#${id}`}
            className="nav-star"
            style={{ "--drop": `${drop}px`, "--i": i }}
          >
            <span>{t(id)}</span>
          </a>
        ))}
      </div>

      <Link
        ref={lang}
        href="/"
        locale={other}
        scroll={false}
        lang={other}
        className="button nav-lang"
      >
        {other.toUpperCase()}
        <span className="sr-only"> – {t("switchTo")}</span>
      </Link>
    </nav>
  );
}
