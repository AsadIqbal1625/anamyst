"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { addToCart } from "../lib/cart";
import { scentTags } from "../lib/scentWorlds";
import s from "./ProductCard.module.css";

/* The product card used across the store. It tilts toward the mouse,
   like a card held in the hand. */

export default function ProductCard({ product: p, priority = false }) {

  const card = useRef(null);

  const tilt = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = card.current.getBoundingClientRect();
    card.current.style.setProperty("--rx", `${((e.clientY - box.top) / box.height - 0.5) * -9}deg`);
    card.current.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 11}deg`);
  };

  const flat = () => {
    card.current.style.setProperty("--rx", "0deg");
    card.current.style.setProperty("--ry", "0deg");
  };

  const href = `/product/${p._id}`;
  const soldOut = typeof p.stock === "number" && p.stock <= 0;
  const off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const stars = Math.max(0, Math.min(5, Math.round(p.rating || 0)));

  return (

    <article ref={card} className={s.card} onPointerMove={tilt} onPointerLeave={flat}>

      <Link href={href} className={s.photo}>
        <Image
          fill
          src={p.image}
          alt={p.name}
          preload={priority}
          sizes="(max-width: 768px) 48vw, (max-width: 1024px) 32vw, 300px"
        />
        {p.tag && <span>{p.tag}</span>}
        {p.badge && <span className={s.badge}>{p.badge}</span>}
      </Link>

      <Link href={href} className={s.name}>{p.name}</Link>

      <p className={s.scents}>
        {scentTags(p).join(", ") || (p.category === "Fresheners" ? "Car freshener" : "")}
      </p>

      {p.reviews > 0 && (
        <p className={s.stars} aria-label={`${p.rating} out of 5, ${p.reviews} reviews`}>
          {"★".repeat(stars)}{"☆".repeat(5 - stars)} <span>({p.reviews})</span>
        </p>
      )}

      <p className={s.price}>
        <b>₹{p.price}</b>
        {off > 0 && <><s>₹{p.oldPrice}</s><em>{off}% off</em></>}
      </p>

      <button
        type="button"
        disabled={soldOut}
        onClick={() => {
          addToCart(p);
          toast.success(`${p.name} added to your cart`);
        }}
      >
        {soldOut ? "Out of stock" : "Add to cart"}
      </button>

    </article>

  );

}
