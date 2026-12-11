"use client";

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface SegOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface Props<T extends string> {
  options: SegOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  className?: string;
}

/** Tabs with a springy gliding pill and a light "glint" on every switch. */
export default function SegmentedTabs<T extends string>({ options, value, onChange, ariaLabel, size = "md", className = "" }: Props<T>) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const [glint, setGlint] = useState(0);
  const index = options.findIndex((o) => o.value === value);

  const measure = useCallback(() => {
    const el = btnRefs.current[index];
    if (!el) return;
    const left = el.offsetLeft;
    const width = el.offsetWidth;
    setPill((prev) => (prev && prev.left === left && prev.width === width ? prev : { left, width }));
  }, [index]);

  useLayoutEffect(() => {
    measure();
  }, [measure, options.length]);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div ref={wrapRef} role="tablist" aria-label={ariaLabel} className={`seg ${size === "sm" ? "seg--sm" : ""} ${className}`}>
      {pill && (
        <span className="seg-pill" style={{ transform: `translateX(${pill.left - 4}px)`, width: pill.width, left: 4 }} aria-hidden>
          {glint > 0 && <span key={glint} className="seg-glint" />}
        </span>
      )}
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            btnRefs.current[i] = el;
          }}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => {
            if (o.value !== value) {
              onChange(o.value);
              setGlint((g) => g + 1);
            }
          }}
          className="seg-btn"
        >
          {o.icon}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}
