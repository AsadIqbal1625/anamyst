"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { callFor } from "../lib/anaWords";
import AnaMascot from "./AnaMascot";
import a from "./assistant.module.css";

/* The assistant's button. The chat itself is downloaded only when someone
   opens it, so it costs nothing on page load. It never opens by itself:
   Ana says a few short things on each page, then stays quiet. Once a
   visitor closes her words or opens the chat, she says no more until
   their next visit. */

const ScentAssistantChat = dynamic(() => import("./ScentAssistantChat"), {
  ssr: false,
});

const QUIET_KEY = "anamyst_ana_quiet";

const FIRST = 3000; /* before she first speaks on a page */
const SHOWN = 6000; /* how long each line stays */
const PAUSE = 9000; /* silence between lines */
const LINES = 3; /* lines on one page */

export default function ScentAssistant() {

  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  /* once opened, the chat stays loaded so the conversation is kept */
  const [loaded, setLoaded] = useState(false);
  const [call, setCall] = useState("");

  /* never distract someone who is paying */
  const hidden =
    pathname.startsWith("/checkout") || pathname.startsWith("/order-success");

  useEffect(() => {

    if (hidden || loaded) return;

    let timer;
    let said = 0;

    const speak = () => {

      try {
        if (sessionStorage.getItem(QUIET_KEY)) return;
      } catch {
        return;
      }

      setCall(callFor(pathname));
      said += 1;

      timer = setTimeout(() => {
        setCall("");
        if (said < LINES) timer = setTimeout(speak, PAUSE);
      }, SHOWN);

    };

    timer = setTimeout(speak, FIRST);

    return () => {
      clearTimeout(timer);
      setCall("");
    };

  }, [hidden, loaded, pathname]);

  function quiet() {
    setCall("");
    try {
      sessionStorage.setItem(QUIET_KEY, "1");
    } catch {
      /* private browsing */
    }
  }

  function openChat() {
    quiet();
    setLoaded(true);
    setOpen(true);
  }

  if (hidden) return null;

  return (

    <>

      {!open && (

        <div className={a.dock}>

          <button
            type="button"
            onClick={openChat}
            aria-label="Ask Ana to find my scent"
            className={a.launcher}
          >
            <AnaMascot mood={call ? "happy" : "idle"} level={0.6} />
            <span className={a.tag}>Ask Ana</span>
          </button>

          {call && (

            <div className={a.call}>
              <button type="button" onClick={openChat}>{call}</button>
              <button type="button" onClick={quiet} aria-label="Dismiss" className={a.hush}>✕</button>
            </div>

          )}

        </div>

      )}

      {loaded && (
        <ScentAssistantChat open={open} onClose={() => setOpen(false)} />
      )}

    </>

  );

}
