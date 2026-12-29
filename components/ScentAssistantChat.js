"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { addToCart } from "../lib/cart";
import { photo } from "../lib/scentWorlds";
import AnaMascot from "./AnaMascot";
import a from "./assistant.module.css";
import {
  FAMILIES,
  OCCASIONS,
  baseName,
  describe,
  recommend,
  sizeOf,
  understand,
} from "../lib/scentAssistant";

/* ANA'S SCENT GAME
   Ana, the cartoon bottle, asks a few picture questions and fills up with
   perfume as they are answered; then she shakes it all together and
   reveals real, in-stock matches. Typing a question at any point switches
   to a normal conversation. The matching rules are in
   lib/scentAssistant.js. */

const WHATSAPP =
  "https://wa.me/918840305018?text=" +
  encodeURIComponent("Hello ANAMYST, I need help choosing a fragrance.");

const familyChips = Object.entries(FAMILIES).map(([family, { label }]) => ({
  label,
  set: { family },
}));

/* the questions, in order */
const STEPS = {
  who: {
    text: "Who is it for?",
    chips: [
      { label: "For him", set: { type: "perfume", gender: "Men" } },
      { label: "For her", set: { type: "perfume", gender: "Women" } },
      { label: "Anyone", set: { type: "perfume", gender: "Unisex" } },
      { label: "My car", set: { type: "car" } },
    ],
  },
  family: {
    text: "Which kind of scent do you enjoy?",
    chips: [...familyChips, { label: "Surprise me", set: { family: "" } }],
  },
  occasion: {
    text: "When will it be worn most?",
    chips: Object.entries(OCCASIONS).map(([occasion, { label }]) => ({
      label,
      set: { occasion },
    })),
  },
  budget: {
    text: "And your budget?",
    chips: [
      { label: "Under ₹400", set: { budget: 400 } },
      { label: "Under ₹500", set: { budget: 500 } },
      { label: "Under ₹800", set: { budget: 800 } },
      { label: "Any budget", set: { budget: 0 } },
    ],
  },
};

/* the perfume inside Ana takes the colour of the chosen scent */
const JUICE = { fresh: "#7db7e8", floral: "#ec86aa", woody: "#c07a2f", sweet: "#f08152" };

/* which product's photo stands for each answer */
const PICTURES = {
  "For him": /menth - 20/i,
  "For her": /womenth - 20/i,
  Anyone: /underberg - 50/i,
  "My car": /dior musk/i,
  "Fresh & Citrus": /underberg - 20/i,
  Floral: /womenth - 50/i,
  "Oud & Woody": /dusky oud - 20/i,
  "Sweet & Fruity": /arabian meadows$/i,
};

/* drawn pictures for answers a product photo can't show */
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
const DRAWN = {
  "Everyday & office": ["#e8a23a", "#8a4a10", <path key="p" {...line} d="M24 14a10 10 0 1 0 .01 0M24 3v5M24 40v5M3 24h5M40 24h5M9 9l3.5 3.5M35.5 35.5 39 39M9 39l3.5-3.5M35.5 12.5 39 9" />],
  "Gym & sport": ["#4fa58b", "#123f35", <path key="p" {...line} d="M8 17v14M14 12v24M34 12v24M40 17v14M14 24h20M4 21v6M44 21v6" />],
  "Party & date": ["#a0408c", "#2c0b33", <path key="p" {...line} d="M38 29A16 16 0 1 1 21 9a13 13 0 0 0 17 20ZM36 8l1.5 4 4 1.5-4 1.5L36 19l-1.500-4-4-1.500 4-1.500Z" />],
  "A gift": ["#d2503f", "#4c0d12", <path key="p" {...line} d="M8 21h32v20H8ZM5 14h38v7H5ZM24 14v27M24 14c-4-9-13-8-12-3 .5 3 6 3 12 3ZM24 14c4-9 13-8 12-3-.5 3-6 3-12 3Z" />],
  "Under ₹400": ["#5c8f3e", "#1c3510", 1],
  "Under ₹500": ["#b98a24", "#4a3206", 2],
  "Under ₹800": ["#c2622c", "#4b1c07", 3],
  "Any budget": ["#8a4fae", "#28103a", 4],
};

const coins = (n) =>
  Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`translate(0 ${-i * 8})`}>
      <path {...line} fill="rgba(255,255,255,.22)" d="M10 36v5c0 3 6 5 14 5s14-2 14-5v-5" />
      <ellipse {...line} fill="rgba(255,255,255,.3)" cx="24" cy="36" rx="14" ry="5" />
    </g>
  ));

const total = (prefs) => (prefs.type === "car" ? 2 : 4);

const answered = (prefs) =>
  prefs.type === "car"
    ? 1 + (prefs.family !== undefined)
    : Boolean(prefs.type || prefs.gender) + (prefs.family !== undefined) + Boolean(prefs.occasion) + (prefs.budget !== undefined);

/* what they chose, shown with the result */
const recipe = (p) =>
  [
    p.type === "car" ? "My car" : { Men: "For him", Women: "For her", Unisex: "For anyone" }[p.gender],
    FAMILIES[p.family]?.label || (p.family === "" ? "Surprise me" : null),
    OCCASIONS[p.occasion]?.label,
    p.budget ? `Under ₹${p.budget}` : null,
  ].filter(Boolean);

const CHEERS = ["Ooh, lovely choice!", "Mmm, I like that.", "Good one!", "Now we're getting somewhere."];

const nextStep = (prefs) => {
  if (!prefs.type && !prefs.gender) return "who";
  if (prefs.family === undefined) return "family";
  if (prefs.type === "car") return null;
  if (!prefs.occasion) return "occasion";
  if (prefs.budget === undefined) return "budget";
  return null;
};

const AFTER = [
  { label: "Different scent", action: "scent" },
  { label: "Change budget", action: "budget" },
  { label: "Play again", action: "restart" },
  { label: "Talk to a person", action: "human" },
];

const RELAXED = {
  budget: "Nothing in stock fits that budget, so here are the closest in price.",
  family: "I don't have that scent in stock for this choice, so here are the nearest matches.",
  size: "That size isn't available, so here are other sizes.",
  avoid: "Everything in stock has a touch of that, but these are the closest.",
};

const GREETING = {
  from: "bot",
  text: "Hello, I'm Ana, Anamyst's automated scent assistant. A few quick questions and I'll find your match. Ask me anything, for example “fresh perfume for men under 500”.",
};

export default function ScentAssistantChat({ open, onClose }) {

  const [messages, setMessages] = useState([
    GREETING,
    { from: "bot", text: STEPS.who.text },
  ]);
  const [chips, setChips] = useState(STEPS.who.chips);
  const [prefs, setPrefs] = useState({});
  const [products, setProducts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");

  /* "ask" (questions), "mix" (Ana shakes it), "reveal" (matches) or
     "chat" (they typed something) */
  const [phase, setPhase] = useState("ask");
  const [step, setStep] = useState("who");
  const [past, setPast] = useState([]);
  const [match, setMatch] = useState(null);

  const end = useRef(null);
  const timer = useRef(null);

  useEffect(() => {

    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setProducts(data.products || []);
        else setFailed(true);
      })
      .catch(() => setFailed(true));

    return () => clearTimeout(timer.current);

  }, []);

  useEffect(() => {
    if (open && phase === "chat") end.current?.scrollIntoView({ block: "end" });
  }, [messages, typing, open, phase]);

  useEffect(() => {

    if (!open) return;

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);

  }, [open, onClose]);

  /* a short pause, so replies feel like a conversation */
  function reply(newMessages, newChips) {

    setTyping(true);
    setChips([]);
    clearTimeout(timer.current);

    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((all) => [...all, ...newMessages.map((m) => ({ from: "bot", ...m }))]);
      setChips(newChips);
    }, 600);

  }

  function showResults(wishes) {

    if (!products || products.length === 0) {
      reply(
        [
          {
            text: failed
              ? "I can't reach the shop right now. Please try again in a moment, or message our team."
              : "One moment, I'm still opening the shop. Please tap again.",
            whatsapp: failed,
          },
        ],
        failed ? AFTER : [{ label: "Show my matches", set: {} }]
      );
      return;
    }

    const { items, relaxed } = recommend(products, wishes);

    if (items.length === 0) {
      reply(
        [{ text: "Nothing like that is in stock at the moment. Our team can tell you when it's back.", whatsapp: true }],
        AFTER
      );
      return;
    }

    reply(
      [
        {
          text: relaxed.length
            ? relaxed.map((r) => RELAXED[r]).join(" ")
            : items.length === 1
            ? "This one is a great match for you:"
            : "Here are your best matches:",
          items,
        },
      ],
      AFTER
    );

  }

  /* ask the next open question, or recommend once there is enough */
  function proceed(wishes, { enough = false } = {}) {

    setPrefs(wishes);

    const step = enough ? null : nextStep(wishes);

    if (step) reply([{ text: STEPS[step].text }], STEPS[step].chips);
    else showResults(wishes);

  }

  /* ---------- the game ---------- */

  function answer(chip) {

    const wishes = { ...prefs, ...chip.set };
    const next = nextStep(wishes);

    setPast((all) => [...all, { step, prefs }]);
    setPrefs(wishes);

    if (next) {
      setStep(next);
      return;
    }

    setPhase("mix");
    clearTimeout(timer.current);

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    timer.current = setTimeout(() => {
      setMatch(recommend(products || [], wishes));
      setPhase("reveal");
    }, calm ? 300 : 1900);

  }

  function back() {
    const last = past[past.length - 1];
    if (!last) return;
    setPast((all) => all.slice(0, -1));
    setPrefs(last.prefs);
    setStep(last.step);
    setPhase("ask");
  }

  function playAgain() {
    clearTimeout(timer.current);
    setTyping(false);
    setPrefs({});
    setPast([]);
    setMatch(null);
    setStep("who");
    setPhase("ask");
  }

  const picture = (label) => (products || []).find((p) => PICTURES[label]?.test(p.name))?.image;

  /* ---------- the conversation ---------- */

  function choose(chip) {

    if (typing) return;

    if (chip.action === "restart") {
      playAgain();
      return;
    }

    setMessages((all) => [...all, { from: "you", text: chip.label }]);

    if (chip.action === "scent") {
      setPrefs((p) => ({ ...p, family: undefined, avoid: undefined }));
      reply([{ text: STEPS.family.text }], STEPS.family.chips);
    } else if (chip.action === "budget") {
      setPrefs((p) => ({ ...p, budget: undefined }));
      reply([{ text: STEPS.budget.text }], STEPS.budget.chips);
    } else if (chip.action === "human") {
      reply([{ text: "Of course. Our team is on WhatsApp and happy to help.", whatsapp: true }], AFTER);
    } else {
      proceed({ ...prefs, ...chip.set });
    }

  }

  function send(e) {

    e.preventDefault();

    const text = draft.trim();
    if (!text || typing) return;

    setDraft("");
    setPhase("chat");
    setMessages((all) => [...all, { from: "you", text }]);

    const said = understand(text, products || []);

    if (said.named) {

      const matches = (products || []).filter(
        (p) => baseName(p) === said.named && Number(p.stock) > 0
      );

      reply(
        matches.length
          ? [{ text: `Here is ${said.named}:`, items: matches.map((product) => ({ product, other: null })) }]
          : [{ text: `${said.named} is out of stock at the moment. Shall I find something similar?` }],
        AFTER
      );

    } else if (Object.keys(said.prefs).length > 0) {

      /* a new kind of product starts a fresh search */
      const base = said.prefs.type && said.prefs.type !== prefs.type ? {} : prefs;
      const wishes = { ...base, ...said.prefs };

      if (said.prefs.gender && !said.prefs.type) wishes.type = "perfume";

      /* two or more details in one message is enough to recommend */
      proceed(wishes, { enough: Object.keys(said.prefs).length >= 2 });

    } else if (said.answer) {

      reply(
        [{ text: said.answer.text, link: said.answer.link, whatsapp: said.answer.whatsapp }],
        [{ label: "Play the scent game", action: "restart" }, { label: "Talk to a person", action: "human" }]
      );

    } else if (said.greeting || said.start) {

      const step = nextStep(prefs) || "who";
      reply([{ text: said.greeting ? `Hello! ${STEPS[step].text}` : STEPS[step].text }], STEPS[step].chips);

    } else {

      reply(
        [{ text: "I'm not sure I understood that. Tell me who it's for, a scent you like, or your budget, or ask about delivery, payment or returns." }],
        STEPS.who.chips
      );

    }

  }

  function add(product) {

    addToCart(product);
    toast.success(`${product.name} added to your cart`);

    if (phase !== "chat") return;

    reply(
      [{ text: `${product.name} is in your cart.`, link: { label: "Open my cart", href: "/cart" } }],
      AFTER
    );

  }

  const row = ({ product, other }, i) => (

                  <div key={product._id} style={{ "--i": i }} className="flex gap-3 border border-white/10 rounded-2xl p-3">

                    <Link
                      href={`/product/${product._id}`}
                      onClick={onClose}
                      className="relative w-20 h-24 shrink-0 rounded-xl overflow-hidden bg-white/5"
                    >
                      <Image src={product.image} alt={product.name} fill sizes="80px" className="object-cover" />
                    </Link>

                    <div className="flex-1 min-w-0">

                      <Link
                        href={`/product/${product._id}`}
                        onClick={onClose}
                        className="block text-sm font-semibold leading-snug hover:text-gold"
                      >
                        {product.name}
                      </Link>

                      <p className="text-xs text-white/60 mt-1">{describe(product)}</p>

                      <p className="text-gold font-semibold mt-1">₹{product.price}</p>

                      {other && (
                        <Link
                          href={`/product/${other._id}`}
                          onClick={onClose}
                          className="block text-xs text-white/60 underline underline-offset-2 hover:text-gold"
                        >
                          Also {sizeOf(other) ? `in ${sizeOf(other)}` : "available"} at ₹{other.price}
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => add(product)}
                        className="mt-2 px-4 py-2 rounded-full bg-gold text-black text-xs font-semibold hover:opacity-90"
                      >
                        Add to cart
                      </button>

                    </div>

                  </div>
  );

  if (!open) return null;

  const juice = JUICE[prefs.family] || "#e8a23a";
  const fill = answered(prefs) / total(prefs);

  return (

    <div
      role="dialog"
      aria-label="Scent assistant"
      className="fixed inset-x-0 bottom-0 h-[85dvh] sm:inset-x-auto sm:left-6 sm:bottom-6 sm:w-[400px] sm:h-[640px] sm:max-h-[85dvh] z-[9999] flex flex-col bg-black text-white border border-gold/40 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
    >

      {/* HEADER */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gold/20 bg-surface">

        <AnaMascot className="w-8 shrink-0" mood={typing ? "think" : "idle"} level={0.6} color={juice} />

        <div className="flex-1 min-w-0">
          <p className="font-semibold">Ana</p>
          <p className="text-xs text-white/60">Your automated scent helper</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close assistant"
          className="w-10 h-10 text-lg text-white/70 hover:text-gold"
        >
          ✕
        </button>

      </div>

      {/* THE GAME */}
      {phase !== "chat" && (

        <div className="relative flex-1 overflow-y-auto overscroll-contain px-4 py-4">

          {phase === "ask" && (

            <div className={a.game}>

              <div className={a.hello}>
                <AnaMascot mood={past.length ? "think" : "idle"} level={fill} color={juice} />
                <p key={step} className={a.bubble} aria-live="polite">
                  {past.length === 0
                    ? "Hi, I'm Ana! Fill me up with your answers and I'll mix your perfect scent. "
                    : `${CHEERS[(past.length - 1) % CHEERS.length]} `}
                  <b>{STEPS[step].text}</b>
                </p>
              </div>

              <div className={a.steps} aria-label={`Question ${past.length + 1} of ${total(prefs)}`}>
                {Array.from({ length: total(prefs) }, (_, i) => (
                  <i key={i} data-done={i < past.length} />
                ))}
              </div>

              <div className={`${a.tiles} ${a.deal}`} key={`t-${step}`}>
                {STEPS[step].chips.map((c, i) => {

                  const image = picture(c.label);
                  const [from, to, art] = DRAWN[c.label] || [];
                  const wide = c.label === "Surprise me";

                  return (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => answer(c)}
                      className={`${a.tile} ${wide ? a.wide : ""}`}
                      style={{ "--i": i, "--a": from, "--b": to }}
                    >
                      {image && (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={photo(image, 360)} alt="" />
                          <span className={a.veil} />
                        </>
                      )}
                      {art && <svg viewBox="0 0 48 48" aria-hidden="true">{typeof art === "number" ? coins(art) : art}</svg>}
                      <span className="relative">{c.label}</span>
                    </button>
                  );

                })}
              </div>

              <div className={a.links}>
                {past.length > 0 ? <button type="button" onClick={back}>Back</button> : <span />}
                <button type="button" onClick={() => setPhase("chat")}>Ask a question instead</button>
              </div>

            </div>

          )}

          {phase === "mix" && (
            <div className={a.game}>
              <div className={a.mixing}>
                <AnaMascot mood="mix" level={1} color={juice} />
                <p role="status">Shaking up your scent…</p>
              </div>
            </div>
          )}

          {phase === "reveal" && match && (

            <div className={a.game}>

              {match.items.length > 0 && (
                <div className={a.confetti} aria-hidden="true">
                  {Array.from({ length: 26 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        left: `${(i * 37) % 100}%`,
                        background: ["#f0d168", juice, "#fff6e4", "#d2503f"][i % 4],
                        animationDelay: `${(i % 9) * 0.11}s`,
                        "--x": `${((i * 53) % 90) - 45}px`,
                      }}
                    />
                  ))}
                </div>
              )}

              <div className={a.hello}>
                <AnaMascot mood={match.items.length ? "happy" : "think"} level={1} color={juice} />
                <p className={a.bubble} role="status">
                  {match.items.length === 0
                    ? failed || !products
                      ? "I couldn't open the shop just now. Please play again in a moment."
                      : "Nothing like that is in stock right now. Our team can tell you when it's back."
                    : match.relaxed.length
                    ? match.relaxed.map((r) => RELAXED[r]).join(" ")
                    : match.items.length === 1
                    ? <b>Ta-da! This one is yours.</b>
                    : <b>Ta-da! These are yours.</b>}
                </p>
              </div>

              <div className={a.recipe}>
                {recipe(prefs).map((r) => <span key={r}>{r}</span>)}
              </div>

              <div className={`space-y-3 ${a.deal}`}>{match.items.map(row)}</div>

              <div className={a.links}>
                <button type="button" onClick={playAgain}>Play again</button>
                <button type="button" onClick={back}>Change last answer</button>
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="py-1.5 underline underline-offset-4 opacity-80">WhatsApp</a>
              </div>

            </div>

          )}

        </div>

      )}

      {/* CONVERSATION */}
      <div hidden={phase !== "chat"} className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 space-y-3" aria-live="polite">

        {messages.map((m, i) => (

          <div key={i} className={m.from === "you" ? "flex justify-end" : ""}>

            <p
              className={`inline-block max-w-[85%] px-4 py-2.5 text-sm leading-relaxed rounded-2xl break-words ${
                m.from === "you"
                  ? "bg-gold text-black rounded-br-sm"
                  : "bg-white/10 rounded-bl-sm"
              }`}
            >
              {m.text}
            </p>

            {m.items && (

              <div className="mt-3 space-y-3">

                {m.items.map(row)}

              </div>

            )}

            {m.link && (
              <Link
                href={m.link.href}
                onClick={onClose}
                className="block mt-2 text-sm text-gold underline underline-offset-4"
              >
                {m.link.label} →
              </Link>
            )}

            {m.whatsapp && (
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="block mt-2 text-sm text-gold underline underline-offset-4"
              >
                Chat on WhatsApp →
              </a>
            )}

          </div>

        ))}

        {typing && (
          <p className="inline-block bg-white/10 rounded-2xl px-4 py-2.5 text-sm text-white/60 motion-safe:animate-pulse">
            Ana is typing…
          </p>
        )}

        {/* QUICK ANSWERS */}
        {chips.length > 0 && (

          <div className="flex flex-wrap gap-2 pt-1">

            {chips.map((c) => (

              <button
                key={c.label}
                type="button"
                onClick={() => choose(c)}
                className="px-4 py-2.5 rounded-full border border-gold/50 text-gold text-sm hover:bg-gold hover:text-black transition-colors"
              >
                {c.label}
              </button>

            ))}

          </div>

        )}

        <div ref={end} />

      </div>

      {/* TYPE A MESSAGE */}
      <form onSubmit={send} className="flex gap-2 p-3 border-t border-white/10">

        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={300}
          placeholder="Or type a question…"
          aria-label="Type your question"
          className="flex-1 min-w-0 bg-white/5 border border-white/15 rounded-full px-4 py-3 text-base sm:text-sm outline-none focus:border-gold placeholder:text-white/50"
        />

        <button
          type="submit"
          disabled={!draft.trim() || typing}
          aria-label="Send"
          className="w-12 shrink-0 rounded-full bg-gold text-black text-lg disabled:opacity-40"
        >
          ↑
        </button>

      </form>

    </div>

  );

}
