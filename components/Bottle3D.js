"use client";

import { useEffect, useRef, useState } from "react";
import { Archivo } from "next/font/google";
import { photo } from "../lib/scentWorlds";
import s from "./three-d.module.css";

/* The 3D bottle, for any page. It fills the box it is placed in. The 3D
   library is fetched only once the page has settled; until then, and on
   devices without 3D, the real photo stands in its place.
   onDark: the box behind it stays dark even in the light theme. */

const label = Archivo({
  subsets: ["latin"],
  weight: "900",
  preload: false,
  variable: "--label",
});

export default function Bottle3D({ name, juice, image, onDark = false }) {

  const canvas = useRef(null);
  const bottle = useRef(null);
  const latest = useRef({ name, juice });
  const [ready, setReady] = useState(false);

  useEffect(() => {

    let gone = false;

    const begin = async () => {

      try {

        const { createBottle } = await import("../lib/bottleScene");
        if (gone || !canvas.current) return;

        const font = getComputedStyle(canvas.current).getPropertyValue("--label").trim() || "Arial";
        await document.fonts?.load(`900 100px ${font.split(",")[0]}`).catch(() => {});
        if (gone || !canvas.current) return;

        bottle.current = createBottle(canvas.current, {
          ...latest.current,
          font,
          onDark,
          still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });

        setReady(true);

      } catch (error) {
        console.error("3D bottle unavailable, showing the photo:", error);
      }

    };

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(begin, { timeout: 2500 })
      : setTimeout(begin, 800);

    return () => {
      gone = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      bottle.current?.destroy();
      bottle.current = null;
    };

  }, [onDark]);

  /* a different scent: spin round and change the label and juice */
  useEffect(() => {
    if (latest.current.name === name) return;
    latest.current = { name, juice };
    bottle.current?.show({ name, juice });
  }, [name, juice]);

  return (

    <div className={`${label.variable} ${s.bottle}`}>

      {!ready && image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={s.poster} src={photo(image, 700)} alt={`${name} by Anamyst`} />
      )}

      <canvas
        ref={canvas}
        style={{ opacity: ready ? 1 : 0 }}
        role="img"
        aria-label={`3D ${name} bottle. Drag to turn it.`}
      />

      {ready && <span className={s.hint}>Drag to turn</span>}

    </div>

  );

}
