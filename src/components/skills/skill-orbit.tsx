"use client";

import { useEffect, useId, useRef } from "react";
import type { Skill } from "@/data/skills";
import { startBelt } from "@/lib/belt";
import { TechIcon } from "../icons";

type Props = {
  label: string;
  color: string;
  skills: Skill[];
  /** 1: lista przewija się w prawo (ikony jadą w lewo), -1: odwrotnie. */
  direction: 1 | -1;
};

/** Ikony jadące po łuku. Ruch jest w lib/belt.ts, a wygląd w skills.css. */
export default function SkillOrbit({ label, color, skills, direction }: Props) {
  const belt = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const fade = useRef<SVGLinearGradientElement>(null);
  const id = useId();

  useEffect(
    () =>
      startBelt({
        belt: belt.current!,
        line: line.current!,
        fade: fade.current!,
        direction,
      }),
    [direction],
  );

  // Druga kopia listy domyka pętlę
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

  return (
    <div className="skill-orbit">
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
        role="region"
        aria-label={label}
      >
        {list(false)}
        {list(true)}
      </div>
    </div>
  );
}
