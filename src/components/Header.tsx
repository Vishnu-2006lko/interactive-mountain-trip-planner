"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import SegmentedTabs from "./SegmentedTabs";
import ThemeToggle from "./ThemeToggle";

export type SectionId = "plan" | "route" | "explore" | "saved";

const NAV: { value: SectionId; label: string }[] = [
  { value: "plan", label: "Plan" },
  { value: "route", label: "Route" },
  { value: "explore", label: "Explore" },
  { value: "saved", label: "Saved" },
];

function LocalDateTime() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();

    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      update();
      interval = window.setInterval(update, 60_000);
    }, 60_000 - (Date.now() % 60_000));

    return () => {
      window.clearTimeout(timeout);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, []);

  const date = now
    ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(now)
    : "-- ---";
  const time = now
    ? new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(now)
    : "--:--";

  return (
    <div
      aria-label="Current local date and time"
      title="Current local date and time"
      className="local-date-time glass-strong flex h-10 shrink-0 items-center gap-2 rounded-full px-2.5 text-ink sm:px-3"
    >
      <Clock3 className="h-4 w-4 text-accent" strokeWidth={1.8} aria-hidden="true" />
      <time dateTime={now?.toISOString()} className="min-w-[3.1rem] leading-tight tabular-nums">
        <span className="block text-[11px] font-semibold">{date}</span>
        <span className="local-time block text-[10px] text-ink-faint">{time}</span>
      </time>
    </div>
  );
}

function LogoMark() {
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden>
      <defs>
        <linearGradient id="lg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--glacier)" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="13" fill="url(#lg-sky)" stroke="var(--panel-border)" />
      <path d="M6 30 L15 15 L20 22 L25 12 L34 30 Z" fill="var(--ink)" opacity="0.82" />
      <path d="M15 15 L17.6 19.2 L15.8 18.4 L13.6 19.6 Z M25 12 L28.2 17.6 L26 16.6 L24 18 L22.4 16.6 Z" fill="#fffaf3" />
    </svg>
  );
}

export default function Header({ onNav }: { onNav: (id: SectionId) => void }) {
  const [active, setActive] = useState<SectionId>("plan");

  useEffect(() => {
    const ids: SectionId[] = ["plan", "route", "explore", "saved"];
    const sections = ids.map((id) => document.getElementById(id)).filter((section): section is HTMLElement => !!section);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id as SectionId);
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: [0, 0.2, 0.6] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40">
      <div aria-hidden className="header-fade pointer-events-none absolute inset-x-0 top-0 h-[86px]" />
      <div className="relative mx-auto max-w-7xl px-2 pt-2 sm:px-6 sm:pt-3 lg:px-8">
        <div className="header-pill flex items-center justify-between gap-3 rounded-full py-2 pl-2 pr-1.5">
          <a href="#top" aria-label="Pahadi, Rest in Peaks" className="header-brand flex min-w-0 items-center gap-2.5 rounded-full pr-2">
            <LogoMark />
            <span className="leading-none">
              <span className="block font-serif text-[1.35rem] tracking-tight text-ink">Pahadi</span>
              <span aria-hidden="true" className="header-tagline mt-0.5 flex flex-col font-serif text-[10px] font-semibold leading-[0.85] sm:text-[11px]">
                <span className="text-[#800020] dark:text-[#d6a0ad]">
                  Rest in <span className="relative inline-block">peace<span className="absolute inset-x-[-2px] top-1/2 h-[1.5px] -translate-y-1/2 bg-[#800020] dark:bg-[#d6a0ad]" /></span>
                </span>
                <span className="ml-7 mt-0.5 text-ink">Peaks</span>
              </span>
            </span>
          </a>
          <nav className="header-nav order-3 w-full md:order-none md:w-auto">
            <SegmentedTabs options={NAV} value={active} onChange={onNav} ariaLabel="Sections" size="sm" />
          </nav>
          <div className="header-actions flex shrink-0 items-center gap-2">
            <LocalDateTime />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
