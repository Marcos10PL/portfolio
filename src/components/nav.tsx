"use client";

import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// drop: o ile pikseli niżej wisi gwiazda
const stars = [
  { id: "experience", drop: 14 },
  { id: "projects", drop: 0 },
  { id: "skills", drop: 18 },
  { id: "contact", drop: 4 },
] as const;

const toPath = (points: number[][]) =>
  "M" + points.map(p => p.join(" ")).join("L");

/**
 * Menu jako gwiazdozbiór. Kometa leci po linii razem z przewijaniem,
 * a przerywana linia kończy się na przełączniku języka.
 */
export default function Nav() {
  const t = useTranslations("nav");
  const other = useLocale() === "pl" ? "en" : "pl";

  const box = useRef<HTMLDivElement>(null);
  const lang = useRef<HTMLAnchorElement>(null);
  const way = useRef<SVGPathElement>(null);
  const passed = useRef<SVGPathElement>(null);
  const comet = useRef<SVGGElement>(null);

  useEffect(() => {
    const stop = new AbortController();
    const { signal } = stop;
    const links = [...box.current!.querySelectorAll<HTMLElement>(".nav-star")];
    const sections = stars.map(({ id }) => document.getElementById(id)!);
    let points: number[][] = [];

    // Rusza się przy każdym przewinięciu, więc zmieniamy DOM wprost, bez stanu Reacta
    const moveComet = () => {
      const middle = innerHeight;
      // 0..4: ile sekcji już minęliśmy, z ułamkiem
      const progress = sections.reduce((sum, section) => {
        const top = section.getBoundingClientRect().top / middle;
        return sum + Math.max(0, Math.min(1, (0.8 - top) / 0.5));
      }, 0);
      const i = Math.min(stars.length - 1, Math.floor(progress));
      const [ax, ay] = points[i];
      const [bx, by] = points[i + 1];
      const x = ax + (bx - ax) * (progress - i);
      const y = ay + (by - ay) * (progress - i);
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
      links.forEach((link, k) =>
        link.setAttribute(
          "aria-current",
          String(k === Math.round(progress) - 1),
        ),
      );
    };

    const measure = () => {
      const area = box.current!.getBoundingClientRect();
      points = [
        [-8, 24],
        ...links.map((link, k) => {
          const r = link.getBoundingClientRect();
          return [
            r.left - area.left + r.width / 2,
            r.top - area.top + 6 + stars[k].drop + 11,
          ];
        }),
      ];
      const end = lang.current!.getBoundingClientRect();
      const target = [
        end.left - area.left - 3,
        end.top - area.top + end.height / 2,
      ];
      way.current!.setAttribute("d", toPath([...points, target]));
      moveComet();
    };

    measure();
    document.fonts.ready.then(() => signal.aborted || measure());
    addEventListener("resize", measure, { signal });
    addEventListener("scroll", moveComet, { signal, passive: true });
    return () => stop.abort();
  }, []);

  return (
    <nav className="nav">
      <a className="nav-logo" href="#start" aria-label="Marek Kramarczyk">
        <span className="logo-m" />
      </a>

      <div className="nav-stars" ref={box}>
        <svg aria-hidden>
          <path ref={way} fill="none" stroke="#6a4db3" strokeDasharray="2 5" />
          <path ref={passed} fill="none" stroke="#c9b3ff" strokeWidth={1.5} />
          <g ref={comet}>
            <path d="M0-3L-46 0L0 3Z" fill="#22d3ee" />
            <circle r={4.5} fill="#fff" />
          </g>
        </svg>
        {stars.map(({ id, drop }) => (
          <a
            key={id}
            href={`#${id}`}
            className="nav-star"
            style={{ "--drop": `${drop}px` }}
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
        aria-label={t("switchTo")}
      >
        {other.toUpperCase()}
      </Link>
    </nav>
  );
}
