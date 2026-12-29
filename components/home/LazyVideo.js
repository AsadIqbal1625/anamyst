"use client";

import { useEffect, useRef } from "react";

/* A silent looping film that downloads only when it is about to be seen,
   and stays on its still picture for people who prefer less motion. */

export default function LazyVideo({ src, poster, label }) {

  const video = useRef(null);

  useEffect(() => {

    const el = video.current;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin: "200px" }
    );

    watcher.observe(el);

    return () => watcher.disconnect();

  }, []);

  return (
    <video
      ref={video}
      src={src}
      poster={poster}
      aria-label={label}
      preload="none"
      muted
      loop
      playsInline
      className="absolute inset-0 w-full h-full object-cover"
    />
  );

}
