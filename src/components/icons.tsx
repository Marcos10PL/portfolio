import type { ReactNode } from "react";
// Imported, not in public/: the URL gets a content hash and can be cached for good
import sprite from "@/images/tech-icons.svg";

function LineIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="icon"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function MailIcon() {
  return (
    <LineIcon>
      <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
    </LineIcon>
  );
}

export function GlobeIcon() {
  return (
    <LineIcon>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </LineIcon>
  );
}

export function CopyIcon() {
  return (
    <LineIcon>
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </LineIcon>
  );
}

export function CheckIcon() {
  return (
    <LineIcon>
      <path d="M20 6 9 17l-5-5" />
    </LineIcon>
  );
}

export function CloseIcon() {
  return (
    <LineIcon>
      <path d="M18 6 6 18M6 6l12 12" />
    </LineIcon>
  );
}

export function PauseIcon() {
  return (
    <LineIcon>
      <path d="M9 5v14M15 5v14" />
    </LineIcon>
  );
}

export function PlayIcon() {
  return (
    <LineIcon>
      <path d="M8 5.5v13l10.5-6.5z" />
    </LineIcon>
  );
}

export function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon" fill="currentColor" aria-hidden>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function LinkedinIcon() {
  return (
    <svg viewBox="0 0 448 512" className="icon" fill="currentColor" aria-hidden>
      <path d="M100.3 448l-92.9 0 0-299.1 92.9 0 0 299.1zM53.8 108.1C24.1 108.1 0 83.5 0 53.8 0 39.5 5.7 25.9 15.8 15.8s23.8-15.8 38-15.8 27.9 5.7 38 15.8 15.8 23.8 15.8 38c0 29.7-24.1 54.3-53.8 54.3zM447.9 448l-92.7 0 0-145.6c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7l0 148.1-92.8 0 0-299.1 89.1 0 0 40.8 1.3 0c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3l0 164.3-.1 0z" />
    </svg>
  );
}

export function StarBullet() {
  return (
    <svg viewBox="-13 -13 26 26" className="bullet" aria-hidden>
      <path d="M0-13L1.9-1.9 13 0 1.9 1.9 0 13-1.9 1.9-13 0-1.9-1.9Z" />
    </svg>
  );
}

export function CometArrow({ long = false }: { long?: boolean }) {
  return long ? (
    <svg viewBox="0 0 72 22" className="comet" aria-hidden>
      <path d="M0 11L62 9.2V12.8Z" opacity=".5" />
      <path d="M61 1L62.6 9.4 71 11 62.6 12.6 61 21 59.4 12.6 51 11 59.4 9.4Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 36 18" className="comet" aria-hidden>
      <path d="M0 9L27 7.6V10.4Z" opacity=".55" />
      <path d="M27 1L28.3 7.7 35 9 28.3 10.3 27 17 25.7 10.3 19 9 25.7 7.7Z" />
    </svg>
  );
}

export function ExternalArrow() {
  return (
    <svg viewBox="0 0 16 16" className="arrow-out" aria-hidden>
      <path d="M3 13L12 4" />
      <path d="M5 4H12V11" />
    </svg>
  );
}

export function TechIcon({ id }: { id: string }) {
  return (
    <svg aria-hidden>
      <use href={`${sprite.src}#${id}`} />
    </svg>
  );
}
