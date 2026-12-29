"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { addToCart } from "../lib/cart";
import {
  FAMILIES,
  OCCASIONS,
  baseName,
  describe,
  recommend,
  sizeOf,
  understand,
} from "../lib/scentAssistant";

/* The assistant's conversation. It asks who the scent is for, the scent
   family, the occasion and the budget, then recommends real, in-stock
   products. Typing works at any point too. The rules are in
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
  { label: "Start again", action: "restart" },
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
  text: "Hello, I'm Ana, Anamyst's automated scent assistant. A few quick questions and I'll find your match. You can also type, for example “fresh perfume for men under 500”.",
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
    if (open) end.current?.scrollIntoView({ block: "end" });
  }, [messages, typing, open]);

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

  function choose(chip) {

    if (typing) return;

    setMessages((all) => [...all, { from: "you", text: chip.label }]);

    if (chip.action === "restart") {
      setPrefs({});
      reply([{ text: STEPS.who.text }], STEPS.who.chips);
    } else if (chip.action === "scent") {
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
        [{ label: "Find my scent", action: "restart" }, { label: "Talk to a person", action: "human" }]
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

    reply(
      [{ text: `${product.name} is in your cart.`, link: { label: "Open my cart", href: "/cart" } }],
      AFTER
    );

  }

  if (!open) return null;

  return (

    <div
      role="dialog"
      aria-label="Scent assistant"
      className="fixed inset-x-0 bottom-0 h-[85dvh] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[400px] sm:h-[640px] sm:max-h-[85dvh] z-[9999] flex flex-col bg-black text-white border border-gold/40 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
    >

      {/* HEADER */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gold/20 bg-surface">

        <span aria-hidden="true" className="w-10 h-10 rounded-full border border-gold/50 text-gold flex items-center justify-center">
          ✦
        </span>

        <div className="flex-1 min-w-0">
          <p className="font-semibold">Ana</p>
          <p className="text-xs text-white/60">Automated scent assistant</p>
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

      {/* CONVERSATION */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 space-y-3" aria-live="polite">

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

                {m.items.map(({ product, other }) => (

                  <div key={product._id} className="flex gap-3 border border-white/10 rounded-2xl p-3">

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

                ))}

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
          placeholder="Type your question…"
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
