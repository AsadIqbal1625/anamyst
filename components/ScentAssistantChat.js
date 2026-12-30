"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { addToCart } from "../lib/cart";
import { say } from "../lib/anaWords";
import { ANSWER_ART } from "./AnaIcons";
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
    text: "What scent do you love?",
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
  /* what Ana is saying in the game */
  const [line, setLine] = useState(() => say("hello"));

  const end = useRef(null);
  const timer = useRef(null);
  const shop = useRef(null);

  useEffect(() => {

    shop.current = fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) throw new Error("no products");
        setProducts(data.products || []);
        return data.products || [];
      })
      .catch(() => {
        setFailed(true);
        return [];
      });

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
      setLine(say(chip.label));
      setStep(next);
      return;
    }

    setLine(say("mixing"));
    setPhase("mix");
    clearTimeout(timer.current);

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* on a slow connection she keeps shaking until the shop has loaded */
    timer.current = setTimeout(async () => {
      const mixing = timer.current;
      const list = await shop.current;
      if (timer.current !== mixing) return;
      setMatch(recommend(list, wishes));
      setLine(say("reveal"));
      setPhase("reveal");
    }, calm ? 300 : 1900);

  }

  function back() {
    const last = past[past.length - 1];
    if (!last) return;
    timer.current = null;
    setPast((all) => all.slice(0, -1));
    setLine(past.length > 1 ? "No problem, choose again." : say("hello"));
    setPrefs(last.prefs);
    setStep(last.step);
    setPhase("ask");
  }

  function playAgain() {
    clearTimeout(timer.current);
    timer.current = null;
    setTyping(false);
    setLine(say("hello"));
    setPrefs({});
    setPast([]);
    setMatch(null);
    setStep("who");
    setPhase("ask");
  }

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

    <div key={product._id} style={{ "--i": i }} className={a.row}>

      <Link href={`/product/${product._id}`} onClick={onClose} className={a.shot}>
        <Image src={product.image} alt={product.name} fill sizes="72px" className="object-cover" />
      </Link>

      <div className="flex-1 min-w-0">

        <Link
          href={`/product/${product._id}`}
          onClick={onClose}
          className="line-clamp-2 text-[0.95rem] font-medium leading-snug hover:text-gold"
        >
          {product.name}
        </Link>

        <p className="truncate text-xs opacity-65 mt-0.5">{describe(product)}</p>

        <p className="mt-1 font-semibold">
          ₹{product.price}
          {other && (
            <Link
              href={`/product/${other._id}`}
              onClick={onClose}
              className="ml-2 text-xs font-normal opacity-65 underline underline-offset-2"
            >
              {sizeOf(other) || "other size"} ₹{other.price}
            </Link>
          )}
        </p>

      </div>

      <button type="button" onClick={() => add(product)} aria-label={`Add ${product.name} to cart`} className={a.add}>
        Add
      </button>

    </div>

  );

  if (!open) return null;

  const juice = JUICE[prefs.family] || "#e8a23a";
  const fill = answered(prefs) / total(prefs);

  const chatting = phase === "chat";

  const mood =
    phase === "mix" ? "mix"
    : phase === "reveal" ? (match.items.length ? "happy" : "think")
    : typing || past.length ? "think"
    : "idle";

  const words =
    phase !== "reveal" || (match.items.length && !match.relaxed.length)
      ? line
      : match.items.length
      ? match.relaxed.map((r) => RELAXED[r]).join(" ")
      : failed
      ? "I couldn't open the shop just now. Please play again in a moment."
      : "Nothing like that is in stock right now. Our team can tell you when it's back.";

  return (

    <div role="dialog" aria-label="Ana, your scent helper" className={a.sheet}>

      {/* Ana sits on the edge of the panel */}
      <AnaMascot
        className={a.sitting}
        mood={mood}
        level={chatting ? 0.6 : phase === "ask" ? fill : 1}
        color={juice}
      />

      <div className={a.top}>

        <p key={chatting ? "chat" : words} className={a.words} role="status">
          {chatting ? "Ask me anything." : words}
        </p>

        {chatting && (
          <button type="button" onClick={playAgain} className={a.play}>Play</button>
        )}

        <button type="button" onClick={onClose} aria-label="Close Ana" className={a.close}>✕</button>

      </div>

      {/* THE GAME */}
      {phase === "ask" && (

        <div className={a.stage}>

          <h2 key={step} className={a.question}>{STEPS[step].text}</h2>

          <div className={a.steps} role="img" aria-label={`Question ${past.length + 1} of ${total(prefs)}`}>
            {Array.from({ length: total(prefs) }, (_, i) => (
              <i key={i} data-done={i < past.length} data-now={i === past.length} />
            ))}
          </div>

          <div className={`${a.tiles} ${a.deal}`} key={`t-${step}`}>
            {STEPS[step].chips.map((c, i) => {

              const [light, deep, art] = ANSWER_ART[c.label] || [];

              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => answer(c)}
                  className={a.tile}
                  style={{ "--i": i, "--a": light, "--b": deep }}
                >
                  <span className={a.orb}><svg viewBox="0 0 48 48" aria-hidden="true">{art}</svg></span>
                  <span>{c.label}</span>
                </button>
              );

            })}
          </div>

          <div className={a.links}>
            {past.length > 0 ? <button type="button" onClick={back}>Back</button> : <span />}
            <button type="button" onClick={() => setPhase("chat")}>Type a question</button>
          </div>

        </div>

      )}

      {phase === "mix" && (
        <div className={a.mixing} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ "--i": i, background: juice }} />)}
        </div>
      )}

      {phase === "reveal" && (

        <div className={a.stage}>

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

          <p className={a.recipe}>{recipe(prefs).join(" · ")}</p>

          <div className={`space-y-2 ${a.deal}`}>{match.items.map(row)}</div>

          <div className={a.links}>
            <button type="button" onClick={playAgain}>Play again</button>
            <button type="button" onClick={back}>Change answer</button>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          </div>

        </div>

      )}

      {/* CONVERSATION */}
      <div hidden={phase !== "chat"} className={a.talk} aria-live="polite">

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

              <div className="mt-3 space-y-2">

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
      {chatting && <form onSubmit={send} className="flex gap-2 p-3">

        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={300}
          placeholder="Fresh perfume under 500…"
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

      </form>}

    </div>

  );

}
