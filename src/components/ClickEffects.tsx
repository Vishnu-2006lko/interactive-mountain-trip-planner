"use client";

import { useEffect, useRef } from "react";

const TARGETS = 'button, a, [role="tab"], [data-fx], .pm, summary';
const FLAKES = ["❄", "✦", "❅", "✧"];

/** Every tab / button press releases a soft ripple and a little burst of snow-sparks. */
export default function ClickEffects() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || window.matchMedia("(pointer: coarse)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const spawn = (x: number, y: number, strong: boolean) => {
      const ring = document.createElement("span");
      ring.className = "fx-ring";
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      layer.appendChild(ring);
      const ra = ring.animate(
        [
          { transform: "scale(0.15)", opacity: 0.85 },
          { transform: `scale(${strong ? 1.25 : 1})`, opacity: 0 },
        ],
        { duration: strong ? 720 : 600, easing: "cubic-bezier(.2,.7,.3,1)" },
      );
      ra.onfinish = () => ring.remove();

      if (reduce) return;
      const count = strong ? 12 : 9;
      for (let i = 0; i < count; i++) {
        const isFlake = i % 3 === 0;
        const p = document.createElement("span");
        p.className = isFlake ? "fx-flake" : "fx-dot";
        if (isFlake) p.textContent = FLAKES[i % FLAKES.length];
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        layer.appendChild(p);
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const dist = (strong ? 42 : 30) + Math.random() * 26;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 8;
        const rot = (Math.random() - 0.5) * 220;
        const a = p.animate(
          [
            { transform: "translate(0,0) scale(0.4) rotate(0deg)", opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px) scale(1) rotate(${rot}deg)`, opacity: 0.9, offset: 0.6 },
            { transform: `translate(${dx * 1.15}px, ${dy * 1.15 + 14}px) scale(0.6) rotate(${rot * 1.4}deg)`, opacity: 0 },
          ],
          { duration: 700 + Math.random() * 260, easing: "cubic-bezier(.15,.75,.35,1)" },
        );
        a.onfinish = () => p.remove();
      }
    };

    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(TARGETS);
      if (!el) return;
      const strong = el.getAttribute("role") === "tab" || el.hasAttribute("data-fx-strong");
      spawn(e.clientX, e.clientY, strong);
    };

    document.addEventListener("pointerdown", onDown, { capture: true, passive: true });
    return () => document.removeEventListener("pointerdown", onDown, { capture: true });
  }, []);

  return <div ref={layerRef} className="fx-layer" aria-hidden />;
}
