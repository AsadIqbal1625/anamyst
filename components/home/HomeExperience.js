"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { addToCart } from "../../lib/cart";
import { FAMILIES, recommend, sizeOf } from "../../lib/scentAssistant";
import Bottle3D from "../Bottle3D";
import ProductCard from "../ProductCard";
import { baseName, buildWorlds, photo } from "../../lib/scentWorlds";
import s from "./home.module.css";

const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

const isCar = (p) => p.category === "Fresheners";
const isBest = (p) => /best\s*seller/i.test(p.tag || "");

function add(product) {
  addToCart(product);
  toast.success(`${product.name} added to your cart`);
}

/* plain <img>: Cloudinary already resizes and converts these */
function Photo({ src, alt = "", width, sizes, eager }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo(src, width)}
      srcSet={`${photo(src, Math.round(width / 2))} ${Math.round(width / 2)}w, ${photo(src, width)} ${width}w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

export default function HomeExperience({ products, ribbon, banner, collections }) {

  const worlds = useMemo(() => buildWorlds(products), [products]);

  return (
    <>
      {worlds.length > 0 && <Stage worlds={worlds} />}
      {ribbon}
      {banner}
      {collections}
      <Store products={products} />
      <Finder products={products} />
    </>
  );

}

/* ================= THE 3D STAGE ================= */

function Stage({ worlds }) {

  const [index, setIndex] = useState(0);
  /* null = the largest size, which is the bottle shown in 3D */
  const [sizeIndex, setSizeIndex] = useState(null);

  const world = worlds[index];
  const product = world.sizes[sizeIndex ?? world.sizes.length - 1];

  function choose(next) {
    const i = (next + worlds.length) % worlds.length;
    if (i === index) return;
    setIndex(i);
    setSizeIndex(null);
  }

  return (

    <section className={`${s.stage} theme-dark`} style={{ "--glow": world.glow, "--deep": world.deep }}>

      <h1 className={s.promise}>
        {NUMBERS[worlds.length] || worlds.length} scents. One of them is you.
      </h1>

      <span key={world.name} aria-hidden="true" className={s.ghost}>{world.name}</span>

      <div className={s.plinth}>
        <Bottle3D name={world.name} juice={world.juice} image={world.image} onDark />
      </div>

      <div className={s.details} key={`d-${world.name}`}>
        <h2>{world.name}</h2>
        {world.line && <p className={s.line}>{world.line}</p>}
        <p className={s.scents}>{[...world.scents, world.who].join(" / ")}</p>

        <div className={s.sizeRow} role="group" aria-label="Size">
          {world.sizes.map((p, i) => (
            <button key={p._id} type="button" aria-pressed={p === product} onClick={() => setSizeIndex(i)}>
              {sizeOf(p) || "Standard"}
            </button>
          ))}
        </div>

        <div className={s.buyRow}>
          <b>₹{product.price}</b>
          <button type="button" className={s.gold} onClick={() => add(product)}>Add to cart</button>
          <Link href={`/product/${product._id}`}>Details</Link>
        </div>

        {sizeOf(product) !== "50ml" && (
          <p className={s.sizeNote}>
            The bottle shown is the 50ml. See Details for the {sizeOf(product) || "size"} you chose.
          </p>
        )}
      </div>

      <div className={s.picker}>
        <button type="button" onClick={() => choose(index - 1)} aria-label="Previous scent">‹</button>
        <div>
          {worlds.map((w, i) => (
            <button key={w.name} type="button" aria-pressed={i === index} onClick={() => choose(i)}>
              <Photo src={w.image} width={160} sizes="72px" eager />
              <span>{w.name}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => choose(index + 1)} aria-label="Next scent">›</button>
      </div>

    </section>

  );

}

/* ================= THE STORE ================= */

const TABS = {
  best: { label: "Bestsellers", keep: (p) => !isCar(p), sort: (a, b) => isBest(b) - isBest(a) || a.price - b.price },
  him: { label: "For him", keep: (p) => p.genderCategory === "Men" },
  her: { label: "For her", keep: (p) => p.genderCategory === "Women" },
  all: { label: "For everyone", keep: (p) => p.genderCategory === "Unisex" },
  car: { label: "For your car", keep: isCar },
};

function Store({ products }) {

  const [tab, setTab] = useState("best");

  const stock = products.filter((p) => p.stock > 0 && p.image);
  const { keep, sort } = TABS[tab];

  const shown = stock
    .filter(keep)
    .sort(sort || ((a, b) => a.price - b.price))
    .slice(0, 8);

  return (

    <section id="signature" className={s.store}>

      <div className={s.storeHead}>
        <h2>Shop the favourites</h2>
        <Link href="/shop">See all {stock.length}</Link>
      </div>

      <div className={s.tabs} role="group" aria-label="Show">
        {Object.entries(TABS)
          .filter(([, t]) => stock.some(t.keep))
          .map(([key, t]) => (
            <button key={key} type="button" aria-pressed={key === tab} onClick={() => setTab(key)}>
              {t.label}
            </button>
          ))}
      </div>

      <div className={s.grid} key={tab}>
        {shown.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>

    </section>

  );

}

/* ================= FIND YOUR SCENT ================= */

const WHO = [["Men", "Him"], ["Women", "Her"], ["Unisex", "Anyone"]];
/* each mood, and the perfume whose photo stands for it */
const MOODS = {
  fresh: ["Cold citrus, mint, a clean shirt", "Underberg"],
  floral: ["Roses and a garden in bloom", "Womenth"],
  woody: ["Oud, smoke, slow evenings", "Dusky Oud"],
  sweet: ["Fruit, amber, second helpings", "Arabian Meadows"],
};

function Finder({ products }) {

  const [gender, setGender] = useState("Unisex");
  const [family, setFamily] = useState("");

  /* the 20ml photos show the ingredients */
  const photos = Object.fromEntries(
    products
      .filter((p) => p.image)
      .sort((a, b) => b.price - a.price)
      .map((p) => [baseName(p.name), p.image])
  );

  const result = family ? recommend(products, { type: "perfume", gender, family }) : null;

  return (

    <section className={`${s.finder} panel theme-dark`}>

      <h2>Find the one that&apos;s yours</h2>

      <div className={s.who} role="group" aria-label="Who is it for?">
        <span>It&apos;s for</span>
        {WHO.map(([key, name]) => (
          <button key={key} type="button" aria-pressed={gender === key} onClick={() => setGender(key)}>{name}</button>
        ))}
      </div>

      <div className={s.moods}>
        {Object.entries(MOODS).map(([key, [mood, scent]]) => (
          <button key={key} type="button" className="tilt" data-mood={key} aria-pressed={family === key} onClick={() => setFamily(key)}>
            {photos[scent] && <Photo src={photos[scent]} width={640} sizes="(max-width: 900px) 46vw, 320px" />}
            <b>{FAMILIES[key].label}</b>
            <span>{mood}</span>
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {result && (
          <>
            <p className={s.matchNote}>
              {result.relaxed.includes("family")
                ? "Nothing in stock is exactly that, but these come closest."
                : result.items.length === 1
                ? "This is your match."
                : "These are your matches."}
            </p>
            <div className={`${s.grid} ${s.matches}`} key={gender + family}>
              {result.items.map(({ product }) => <ProductCard key={product._id} product={product} />)}
            </div>
          </>
        )}
      </div>

    </section>

  );

}
