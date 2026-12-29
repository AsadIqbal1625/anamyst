"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

/* The assistant's button. The chat itself is downloaded only when someone
   opens it, so it costs nothing on page load. It never opens by itself:
   a small invitation appears once per visitor, and can be dismissed. */

const ScentAssistantChat = dynamic(() => import("./ScentAssistantChat"), {
  ssr: false,
});

const INVITED_KEY = "anamyst_assistant_invited";

const markInvited = () => {
  try {
    localStorage.setItem(INVITED_KEY, "1");
  } catch {
    /* private browsing */
  }
};

export default function ScentAssistant() {

  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  /* once opened, the chat stays loaded so the conversation is kept */
  const [loaded, setLoaded] = useState(false);
  const [invite, setInvite] = useState(false);

  /* never distract someone who is paying */
  const hidden =
    pathname.startsWith("/checkout") || pathname.startsWith("/order-success");

  useEffect(() => {

    if (hidden || loaded) return;

    try {
      if (localStorage.getItem(INVITED_KEY)) return;
    } catch {
      return;
    }

    const timer = setTimeout(() => {
      markInvited();
      setInvite(true);
    }, 7000);

    return () => clearTimeout(timer);

  }, [hidden, loaded]);

  function openChat() {
    markInvited();
    setInvite(false);
    setLoaded(true);
    setOpen(true);
  }

  if (hidden) return null;

  return (

    <>

      {!open && (

        <div className="theme-dark fixed bottom-6 left-4 md:left-6 z-[9998] flex flex-col items-start gap-3">

          {invite && (

            <div className="relative max-w-[15rem] bg-black border border-gold/40 rounded-2xl px-4 py-3 pr-9 shadow-2xl">

              <button
                type="button"
                onClick={openChat}
                className="text-left text-sm text-white leading-relaxed"
              >
                Not sure which scent suits you?{" "}
                <span className="text-gold">Let me help you choose.</span>
              </button>

              <button
                type="button"
                onClick={() => setInvite(false)}
                aria-label="Dismiss"
                className="absolute top-1.5 right-1.5 w-7 h-7 text-white/60 hover:text-gold"
              >
                ✕
              </button>

            </div>

          )}

          <button
            type="button"
            onClick={openChat}
            aria-label="Find my scent"
            className="group h-14 min-w-14 px-4 justify-center rounded-full bg-black border border-gold/50 hover:border-gold text-gold text-xs uppercase tracking-[0.15em] shadow-2xl flex items-center transition-colors"
          >
            <span aria-hidden="true" className="text-xl">✦</span>
            <span className="max-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 md:group-hover:max-w-40 md:group-hover:ml-2">Find my scent</span>
          </button>

        </div>

      )}

      {loaded && (
        <ScentAssistantChat open={open} onClose={() => setOpen(false)} />
      )}

    </>

  );

}
