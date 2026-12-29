"use client";

import { useEffect } from "react";

/* Anything with className="tilt" leans toward the mouse, like a card held
   in the hand. One listener serves the whole store; touch screens and
   people who prefer less motion are left alone. */

export default function TiltCards() {

  useEffect(() => {

    if (
      !window.matchMedia("(hover: hover)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let current = null;

    const flat = (el) => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };

    const onMove = (e) => {
      const el = e.target.closest?.(".tilt") || null;
      if (current && current !== el) flat(current);
      current = el;
      if (!el) return;
      const box = el.getBoundingClientRect();
      /* gentler on big things */
      const force = Math.min(12, 3200 / Math.max(box.width, 1));
      el.style.setProperty("--rx", `${((e.clientY - box.top) / box.height - 0.5) * -force}deg`);
      el.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * force}deg`);
    };

    document.addEventListener("pointermove", onMove, { passive: true });

    return () => document.removeEventListener("pointermove", onMove);

  }, []);

  return null;

}
