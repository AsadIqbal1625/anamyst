"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Archivo } from "next/font/google";
import s from "./three-d.module.css";

/* The 3D bottle, for any page. It fills the box it is placed in. The 3D
   library is fetched only after the page has settled; until then, and on
   devices without 3D, the real photo stands in its place. */

const label = Archivo({
  subsets: ["latin"],
  weight: "900",
  preload: false,
  variable: "--label",
});

/* True only when a real graphics chip can draw the bottle. Without one the
   main processor would have to, which freezes the page; those visitors
   keep the photo, and the 3D library is never downloaded. */
function canDraw3D() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", {
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return false;
    /* some browsers draw in software without saying so; the name tells */
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

export default function Bottle3D({ name, juice, image }) {

  const canvas = useRef(null);
  const bottle = useRef(null);
  const latest = useRef({ name, juice });
  const [ready, setReady] = useState(false);

  useEffect(() => {

    let gone = false;

    const begin = async () => {

      if (!canDraw3D()) return;

      try {

        const { createBottle } = await import("../lib/bottleScene");
        if (gone || !canvas.current) return;

        const font = getComputedStyle(canvas.current).getPropertyValue("--label").trim() || "Arial";
        await document.fonts?.load(`900 100px ${font.split(",")[0]}`).catch(() => {});
        if (gone || !canvas.current) return;

        bottle.current = createBottle(canvas.current, {
          ...latest.current,
          font,
          still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });

        setReady(true);

      } catch (error) {
        console.error("3D bottle unavailable, showing the photo:", error);
      }

    };

    /* the photo first, and the 3D only once the visitor moves, touches or
       scrolls (or has stayed a while), so it never slows the page's arrival */
    const phone = window.matchMedia("(pointer: coarse)").matches;
    const signs = ["pointermove", "pointerdown", "touchstart", "scroll"];

    let idle = 0;
    let begun = false;

    const start = () => {
      if (begun) return;
      begun = true;
      signs.forEach((e) => window.removeEventListener(e, start));
      begin();
    };

    signs.forEach((e) => window.addEventListener(e, start, { passive: true }));
    idle = setTimeout(start, phone ? 8000 : 5000);

    return () => {
      gone = true;
      begun = true;
      signs.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(idle);
      bottle.current?.destroy();
      bottle.current = null;
    };

  }, []);

  /* a different scent: spin round and change the label and juice */
  useEffect(() => {
    if (latest.current.name === name) return;
    latest.current = { name, juice };
    bottle.current?.show({ name, juice });
  }, [name, juice]);

  return (

    <div className={`${label.variable} ${s.bottle}`}>

      {!ready && image && (
        /* the largest thing on the first screen: served from our own
           address, so no second connection is needed before it shows */
        <Image
          className={s.poster}
          src={image}
          alt={`${name} by Anamyst`}
          width={480}
          height={720}
          sizes="(min-width: 900px) 300px, 210px"
          preload
        />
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
