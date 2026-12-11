"use client";

import type { CSSProperties } from "react";

// deterministic pseudo-random so SSR and client agree
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const FLAKES = Array.from({ length: 26 }, (_, i) => ({
  left: `${(rand(i, 1) * 100).toFixed(2)}%`,
  size: 2 + rand(i, 2) * 3.5,
  duration: 14 + rand(i, 3) * 16,
  delay: -rand(i, 4) * 30,
  sway: `${Math.round(-30 + rand(i, 5) * 60)}px`,
}));

export default function Scenery() {
  return (
    <div className="scenery" aria-hidden>
      <div className="scenery-img scenery-a is-day" />
      <div className="scenery-img scenery-a is-night" />
      <div className="scenery-veil" />
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: f.left,
              width: `${f.size.toFixed(4)}px`,
              height: `${f.size.toFixed(4)}px`,
              animationDuration: `${f.duration.toFixed(4)}s`,
              animationDelay: `${f.delay.toFixed(4)}s`,
              "--sway": f.sway,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
