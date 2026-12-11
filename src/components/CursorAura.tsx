"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = 'a, button, input, select, textarea, label, [role="tab"], [role="button"], .pm, .leaflet-interactive';

/** A soft warm aura that trails the cursor, plus a small ring that reacts to interactive elements. */
export default function CursorAura() {
  const auraRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const aura = auraRef.current;
    const ring = ringRef.current;
    if (!aura || !ring) return;
    if (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 3;
    let ax = tx;
    let ay = ty;
    let rx = tx;
    let ry = ty;
    let raf = 0;
    let visible = false;

    const loop = () => {
      const auraDx = tx - ax;
      const auraDy = ty - ay;
      const ringDx = tx - rx;
      const ringDy = ty - ry;
      ax += auraDx * 0.2;
      ay += auraDy * 0.2;
      rx += ringDx * 0.5;
      ry += ringDy * 0.5;
      aura.style.transform = `translate3d(${ax}px, ${ay}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      if (Math.max(Math.abs(auraDx), Math.abs(auraDy), Math.abs(ringDx), Math.abs(ringDy)) > 0.2) {
        raf = requestAnimationFrame(loop);
      } else {
        ax = rx = tx;
        ay = ry = ty;
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        ax = rx = tx;
        ay = ry = ty;
        aura.classList.add("is-visible");
        ring.classList.add("is-visible");
      }
      if (!raf) raf = requestAnimationFrame(loop);
      const hover = !!(e.target as Element | null)?.closest?.(INTERACTIVE);
      ring.classList.toggle("is-hover", hover);
      aura.classList.toggle("is-hover", hover);
    };
    const onLeave = () => {
      visible = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      aura.classList.remove("is-visible");
      ring.classList.remove("is-visible");
    };
    const onDown = () => ring.classList.add("is-down");
    const onUp = () => ring.classList.remove("is-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
      <div ref={auraRef} className="aura" aria-hidden />
      <div ref={ringRef} className="aura-ring" aria-hidden />
    </>
  );
}
