"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import type { Skill } from "@/data/skills";
import { startBelt } from "@/lib/belt";
import { useStill } from "@/lib/use-still";
import { CometArrow, TechIcon } from "../icons";

type Props = {
  label: string;
  color: string;
  skills: Skill[];
  direction: 1 | -1;
};

export default function SkillOrbit({ label, color, skills, direction }: Props) {
  const belt = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const fade = useRef<SVGLinearGradientElement>(null);
  const control = useRef<ReturnType<typeof startBelt>>(null);
  const id = useId();
  const t = useTranslations("belt");
  const still = useStill();
  const [ends, setEnds] = useState({ start: true, end: false });

  const findEnds = () => {
    const { scrollLeft, clientWidth, scrollWidth } = belt.current!;
    const start = scrollLeft < 2;
    const end = scrollLeft + clientWidth > scrollWidth - 2;
    setEnds((old) =>
      old.start === start && old.end === end ? old : { start, end },
    );
  };

  useEffect(() => {
    const belted = startBelt({
      belt: belt.current!,
      line: line.current!,
      fade: fade.current!,
      direction,
      still,
    });
    control.current = belted;
    if (still) findEnds();
    return belted.stop;
  }, [direction, still]);

  const list = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {skills.map(({ name, icon, color }) => (
        <li key={name} className="skill" style={{ "--color": color }}>
          <TechIcon id={icon} />
          {name}
        </li>
      ))}
    </ul>
  );

  const arrow = (by: 1 | -1) => (
    <button
      type="button"
      className={
        by < 0 ? "carousel-arrow carousel-arrow--prev" : "carousel-arrow"
      }
      aria-label={t(by < 0 ? "previous" : "next", { group: label })}
      // aria-disabled, not disabled: focus stays on the button at the end
      aria-disabled={still && (by < 0 ? ends.start : ends.end)}
      onClick={() => control.current?.nudge(by)}
    >
      <CometArrow long />
    </button>
  );

  return (
    <>
      <div className="skill-head">
        <h3>{label}</h3>
        <div className="belt-arrows">
          {arrow(-1)}
          {arrow(1)}
        </div>
      </div>
      <div className={still ? "skill-orbit is-still" : "skill-orbit"}>
        <svg aria-hidden>
          <defs>
            <linearGradient
              ref={fade}
              id={id}
              gradientUnits="userSpaceOnUse"
              y1={0}
              y2={0}
            >
              <stop stopColor={color} />
              <stop offset={0.86} stopColor={color} stopOpacity={0.85} />
              <stop offset={1} stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path ref={line} stroke={`url(#${id})`} />
        </svg>
        <div
          ref={belt}
          className="skill-belt"
          tabIndex={0}
          role="group"
          aria-label={label}
          onScroll={still ? findEnds : undefined}
        >
          {list(false)}
          {list(true)}
        </div>
      </div>
    </>
  );
}
