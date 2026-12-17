"use client";

import { useEffect, useState } from "react";

/* SITE CONTENT — edit the About and FAQ pages.
   Nothing changes on the live site until "Save" is pressed; the page
   then updates within a few seconds. */

const input =
  "w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold/60";

const label = "block text-xs uppercase tracking-wide text-gray-400 mb-1.5";

function Field({ title, hint, children }) {

  return (
    <label className="block">
      <span className={label}>{title}</span>
      {children}
      {hint && <span className="block text-xs text-gray-500 mt-1">{hint}</span>}
    </label>
  );

}

/* move an item up (-1) or down (+1) in a list */
const move = (list, index, step) => {
  const next = [...list];
  const target = index + step;
  if (target < 0 || target >= next.length) return list;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};

function RowButtons({ index, total, onMove, onDelete, what }) {

  const btn =
    "px-3 py-1.5 rounded-lg border border-white/15 text-xs hover:border-gold/60 disabled:opacity-30 disabled:pointer-events-none transition";

  return (
    <div className="flex gap-2">
      <button type="button" className={btn} disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${what} up`}>
        ↑
      </button>
      <button type="button" className={btn} disabled={index === total - 1} onClick={() => onMove(1)} aria-label={`Move ${what} down`}>
        ↓
      </button>
      <button
        type="button"
        className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-400 text-xs hover:bg-red-500/10 transition"
        onClick={onDelete}
      >
        Delete
      </button>
    </div>
  );

}

export default function SiteContentPage() {

  const [tab, setTab] = useState("faq");
  const [about, setAbout] = useState(null);
  const [faq, setFaq] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", ok: true });

  useEffect(() => {

    let alive = true;

    for (const key of ["about", "faq"]) {

      fetch(`/api/site-content/${key}`)
        .then((res) => res.json())
        .then((data) => {

          if (!alive) return;

          if (!data.success) {
            setMessage({ text: data.error || "Could not load content", ok: false });
            return;
          }

          if (key === "about") {
            setAbout({
              ...data.content,
              /* bullet points are edited as one per line */
              sections: data.content.sections.map((s) => ({
                ...s,
                points: s.points.join("\n"),
              })),
            });
          } else {
            setFaq(data.content);
          }

        })
        .catch(() => alive && setMessage({ text: "Could not load content", ok: false }));

    }

    return () => {
      alive = false;
    };

  }, []);

  async function save(key, content) {

    setSaving(true);
    setMessage({ text: "", ok: true });

    try {

      const res = await fetch(`/api/site-content/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      const data = await res.json();

      if (!data.success) {
        setMessage({ text: data.error || "Could not save", ok: false });
        return;
      }

      setMessage({
        text: `Saved. The ${key === "faq" ? "FAQ" : "About"} page updates within a few seconds.`,
        ok: true,
      });

    } catch {

      setMessage({ text: "Could not save. Please try again.", ok: false });

    } finally {

      setSaving(false);

    }

  }

  /* ---------- FAQ ---------- */

  const setFaqItem = (index, field, value) =>
    setFaq((f) => ({
      ...f,
      items: f.items.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));

  const faqEditor = faq && (

    <div className="space-y-6">

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 grid md:grid-cols-2 gap-4">

        <Field title="Small heading">
          <input className={input} value={faq.heroEyebrow} onChange={(e) => setFaq({ ...faq, heroEyebrow: e.target.value })} />
        </Field>

        <Field title="Page title">
          <input className={input} value={faq.heroTitle} onChange={(e) => setFaq({ ...faq, heroTitle: e.target.value })} />
        </Field>

        <div className="md:col-span-2">
          <Field title="Intro text">
            <textarea rows={2} className={input} value={faq.heroText} onChange={(e) => setFaq({ ...faq, heroText: e.target.value })} />
          </Field>
        </div>

      </div>

      {faq.items.map((item, i) => (

        <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-gold text-sm font-semibold">Question {i + 1}</span>
            <RowButtons
              index={i}
              total={faq.items.length}
              what="question"
              onMove={(step) => setFaq({ ...faq, items: move(faq.items, i, step) })}
              onDelete={() => {
                if (confirm("Delete this question? It is removed from the site when you press Save.")) {
                  setFaq({ ...faq, items: faq.items.filter((_, j) => j !== i) });
                }
              }}
            />
          </div>

          <Field title="Question">
            <input className={input} value={item.q} maxLength={200} onChange={(e) => setFaqItem(i, "q", e.target.value)} />
          </Field>

          <Field title="Answer" hint="Leave a blank line to start a new paragraph.">
            <textarea rows={4} className={input} value={item.a} maxLength={2000} onChange={(e) => setFaqItem(i, "a", e.target.value)} />
          </Field>

        </div>

      ))}

      <div className="flex flex-wrap gap-3">

        <button
          type="button"
          onClick={() => setFaq({ ...faq, items: [...faq.items, { q: "", a: "" }] })}
          className="px-5 py-3 rounded-xl border border-gold/40 text-gold text-sm hover:bg-gold/10 transition"
        >
          + Add Question
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => save("faq", faq)}
          className="px-6 py-3 rounded-xl bg-gold text-black text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition"
        >
          {saving ? "Saving…" : "Save FAQ"}
        </button>

      </div>

      <p className="text-xs text-gray-500">
        Questions with an empty question or answer are skipped when saving.
      </p>

    </div>

  );

  /* ---------- ABOUT ---------- */

  const setSection = (index, field, value) =>
    setAbout((a) => ({
      ...a,
      sections: a.sections.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    }));

  const aboutEditor = about && (

    <div className="space-y-6">

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 grid md:grid-cols-2 gap-4">

        <Field title="Small heading">
          <input className={input} value={about.heroEyebrow} onChange={(e) => setAbout({ ...about, heroEyebrow: e.target.value })} />
        </Field>

        <Field title="Page title">
          <input className={input} value={about.heroTitle} onChange={(e) => setAbout({ ...about, heroTitle: e.target.value })} />
        </Field>

        <div className="md:col-span-2">
          <Field title="Intro text" hint="Leave a blank line to start a new paragraph.">
            <textarea rows={3} className={input} value={about.heroText} onChange={(e) => setAbout({ ...about, heroText: e.target.value })} />
          </Field>
        </div>

      </div>

      {about.sections.map((s, i) => (

        <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-gold text-sm font-semibold">Section {i + 1}</span>
            <RowButtons
              index={i}
              total={about.sections.length}
              what="section"
              onMove={(step) => setAbout({ ...about, sections: move(about.sections, i, step) })}
              onDelete={() => {
                if (confirm("Delete this section? It is removed from the site when you press Save.")) {
                  setAbout({ ...about, sections: about.sections.filter((_, j) => j !== i) });
                }
              }}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">

            <Field title="Small heading">
              <input className={input} value={s.eyebrow} onChange={(e) => setSection(i, "eyebrow", e.target.value)} />
            </Field>

            <Field title="Heading">
              <input className={input} value={s.heading} onChange={(e) => setSection(i, "heading", e.target.value)} />
            </Field>

          </div>

          <Field title="Text (optional)" hint="Leave a blank line to start a new paragraph.">
            <textarea rows={4} className={input} value={s.body} onChange={(e) => setSection(i, "body", e.target.value)} />
          </Field>

          <Field title="Bullet points (optional)" hint="One point per line.">
            <textarea rows={4} className={input} value={s.points} onChange={(e) => setSection(i, "points", e.target.value)} />
          </Field>

        </div>

      ))}

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 grid md:grid-cols-2 gap-4">

        <Field title="Closing quote label">
          <input className={input} value={about.quoteLabel} onChange={(e) => setAbout({ ...about, quoteLabel: e.target.value })} />
        </Field>

        <Field title="Closing quote" hint="Leave empty to hide it.">
          <input className={input} value={about.quote} onChange={(e) => setAbout({ ...about, quote: e.target.value })} />
        </Field>

      </div>

      <div className="flex flex-wrap gap-3">

        <button
          type="button"
          onClick={() =>
            setAbout({
              ...about,
              sections: [...about.sections, { eyebrow: "", heading: "", body: "", points: "" }],
            })
          }
          className="px-5 py-3 rounded-xl border border-gold/40 text-gold text-sm hover:bg-gold/10 transition"
        >
          + Add Section
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => save("about", about)}
          className="px-6 py-3 rounded-xl bg-gold text-black text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition"
        >
          {saving ? "Saving…" : "Save About Page"}
        </button>

      </div>

    </div>

  );

  return (

    <div className="text-white space-y-6">

      <p className="text-gray-400">
        Edit the text of your About and FAQ pages. Changes go live when you
        press Save.
      </p>

      <div className="flex flex-wrap gap-2">

        {[
          { key: "faq", title: "FAQ", href: "/faq" },
          { key: "about", title: "About", href: "/about" },
        ].map((t) => (

          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setMessage({ text: "", ok: true });
            }}
            className={`px-4 py-2 rounded-xl text-sm border transition ${
              tab === t.key
                ? "bg-gold text-black border-gold"
                : "border-white/10 text-gray-300 hover:border-gold/50"
            }`}
          >
            {t.title}
          </button>

        ))}

        <a
          href={tab === "faq" ? "/faq" : "/about"}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-xl text-sm text-gray-400 hover:text-gold transition"
        >
          View live page ↗
        </a>

      </div>

      {message.text && (
        <p className={`text-sm ${message.ok ? "text-green-400" : "text-red-400"}`}>
          {message.text}
        </p>
      )}

      {tab === "faq"
        ? faqEditor || <p className="text-gray-400">Loading…</p>
        : aboutEditor || <p className="text-gray-400">Loading…</p>}

    </div>

  );

}
