"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { photo } from "../lib/scentWorlds";
import s from "./three-d.module.css";

/* Every perfume on a turning ring. It drifts by itself while on screen;
   drag or swipe to spin it, tap a perfume to open it. */

export default function ScentRing({ scents }) {

  const ring = useRef(null);
  const spin = useRef({ angle: 0, speed: 0, x: null, moved: 0 });

  useEffect(() => {

    const el = ring.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = spin.current;
    const drift = still ? 0 : -9; /* degrees a second */

    let frame = 0;
    let last = 0;

    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (st.x === null) {
        st.speed += (drift - st.speed) * (1 - Math.exp(-1.8 * dt));
        st.angle += st.speed * dt;
      }
      el.style.setProperty("--turn", `${st.angle}deg`);
      frame = requestAnimationFrame(step);
    };

    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    });

    watcher.observe(el);

    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
    };

  }, []);

  const down = (e) => {
    spin.current.x = e.clientX;
    spin.current.moved = 0;
  };

  const move = (e) => {
    const st = spin.current;
    if (st.x === null) return;
    const dx = e.clientX - st.x;
    st.x = e.clientX;
    st.moved += Math.abs(dx);
    st.angle += dx * 0.32;
    st.speed = dx * 14;
  };

  const up = () => {
    spin.current.x = null;
  };

  return (

    <div
      className={s.ringStage}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      /* a drag must not open the perfume it ends on */
      onClickCapture={(e) => {
        if (spin.current.moved > 8) e.preventDefault();
      }}
      onDragStart={(e) => e.preventDefault()}
    >

      <div ref={ring} className={s.ring} style={{ "--n": scents.length }}>

        {scents.map((c, i) => (
          <Link key={c.href} href={c.href} className={s.ringCard} style={{ "--i": i }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo(c.image, 480)} alt={`${c.name} perfume`} loading="lazy" decoding="async" />
            <span>{c.name}</span>
          </Link>
        ))}

      </div>

    </div>

  );

}
