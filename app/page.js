/* The campaign is read from the DB below. Without this the homepage
   would be prerendered once at build time and the banner would stay
   frozen until the next deploy — this re-generates it at most once a
   minute, so toggling the campaign in admin goes live on its own. */
export const revalidate = 60;

export const metadata = {
  title: "Anamyst | Affordable Luxury Perfumes & Attars in India",
  description:
    "Shop Anamyst affordable luxury perfumes, attars and fresheners. Long-lasting premium fragrances for men and women, secure checkout, delivered across India.",
  alternates: {
    canonical: "https://www.anamyst.com/",
  },
  keywords: [
    "affordable luxury perfume",
    "affordable perfume india",
    "long lasting perfume",
    "premium perfume",
    "perfume for men",
    "perfume for women",
    "attar",
    "Anamyst perfume",
  ],
};

import Image from "next/image";
import Link from "next/link";
import LazyVideo from "../components/home/LazyVideo";
import ScentRing from "../components/ScentRing";
import { buildWorlds } from "../lib/scentWorlds";
import RevealOnScroll from "../components/RevealOnScroll";
import HomeExperience from "../components/home/HomeExperience";
import SpotlightCards from "../components/SpotlightCards";
import Testimonials from "../components/Testimonials";
import LatestNotices from "../components/LatestNotices";
import OccasionBanner from "../components/OccasionBanner";
import { connectDB } from "../lib/mongodb";
import Setting from "../models/Setting";
import Product from "../models/Product";

/* Read the campaign server-side (same approach as the promo coupon in
   layout.js) so the page knows on first paint whether the banner is
   running — the hero is sized to share the screen with it instead of
   both claiming a full viewport, and there's no pop-in/layout shift. */

async function getCampaignData() {

  try {

    await connectDB();

    const settings = await Setting.findOne({ key: "store" }).lean();

    if (!settings?.campaign?.enabled) return null;

    const tiers = (settings.discountTiers || [])
      .filter((t) => t && t.active !== false)
      .map((t) => ({
        label: t.label || "",
        minAmount: Number(t.minAmount) || 0,
        discountPercent: Number(t.discountPercent) || 0,
        freeShipping: Boolean(t.freeShipping),
        active: true,
      }));

    if (tiers.length === 0) return null;

    return {
      campaign: {
        enabled: true,
        title: settings.campaign.title || "",
        tagline: settings.campaign.tagline || "",
        emoji: settings.campaign.emoji || "",
        image: settings.campaign.image || "",
      },
      discountTiers: tiers,
    };

  } catch {

    return null;

  }

}

const COLLECTIONS = [
  {
    title: "Perfumes",
    category: "perfumes",
    href: "/shop/perfumes",
    desc: "Signature scents crafted for timeless elegance and modern luxury.",
  },
  {
    title: "Attars",
    category: "attars",
    href: "/shop/attars",
    desc: "Rich alcohol-free attars inspired by heritage and sophistication.",
  },
  {
    title: "Fresheners",
    category: "fresheners",
    href: "/shop/fresheners",
    desc: "Elevate your surroundings with refreshing premium aromas.",
  },
  {
    title: "Premium Gifts",
    category: "premium gifts",
    href: "/shop/premium-gifts",
    desc: "Luxurious gifting collections for unforgettable impressions.",
  },
  {
    title: "Combos",
    category: "combos",
    href: "/shop/combos",
    desc: "Carefully paired fragrance collections for premium experiences.",
  },
];

/* A tile only appears once its collection has something to sell, so
   adding the first attar makes that tile show up on its own. */

async function getShowcase() {

  try {

    await connectDB();

    const products = await Product.find(
      {},
      "name category price oldPrice image tag badge stock rating reviews notesTags topNotes heartNotes baseNotes genderCategory"
    )
      .sort({ createdAt: -1 })
      .lean();

    const collections = COLLECTIONS.map((c) => ({
      ...c,
      image: products.find(
        (p) => (p.category || "").toLowerCase() === c.category
      )?.image,
    })).filter((c) => c.image);

    return {
      collections,
      products: JSON.parse(JSON.stringify(products)),
    };

  } catch {

    return { collections: [], products: [] };

  }

}

const RIBBON = [
  "Affordable Luxury",
  "Long Lasting",
  "Premium Fragrance Oils",
  "Secure Payments",
  "Delivered Across India",
];

const SCENT_LAYERS = [
  {
    name: "Top Notes",
    title: "The first impression",
    desc: "Bright and immediate. What the world meets first.",
  },
  {
    name: "Heart Notes",
    title: "The character",
    desc: "As the opening settles, the fragrance reveals who it is.",
  },
  {
    name: "Base Notes",
    title: "The presence",
    desc: "Deep and slow. What stays with you, and stays with them.",
  },
];

const EXPERIENCE = [
  {
    title: "Affordable Luxury",
    desc: "Premium fragrance oils and luxury presentation, at prices made for everyday wear.",
  },
  {
    title: "Long Lasting",
    desc: "Designed for lasting presence throughout your day and evenings.",
  },
  {
    title: "Luxury Packaging",
    desc: "Elegant packaging created for premium gifting experiences.",
  },
  {
    title: "Shop With Confidence",
    desc: "Secure payments by Razorpay, order tracking, and reviews only from verified buyers.",
  },
];

function SectionLabel({ children }) {

  return (

    <p className="flex items-center gap-4 uppercase tracking-[0.35em] text-gold text-[11px] mb-6">

      <span className="w-8 h-px bg-gold" />

      {children}

    </p>

  );

}

export default async function Home() {

  const [campaignData, { collections, products }] = await Promise.all([
    getCampaignData(),
    getShowcase(),
  ]);

  const prices = products.filter((p) => p.stock > 0).map((p) => p.price);
  /* the ring of perfumes: each once, opening its larger bottle */
  const scents = buildWorlds(products).map((w) => ({
    name: w.name,
    image: w.image,
    href: `/product/${w.sizes[w.sizes.length - 1]._id}`,
  }));

  /* the 20ml Alchemy Paris photo shows the box as well as the bottle */
  const boxPhoto = (
    products.find((p) => /alchemy paris.*20ml/i.test(p.name)) || products[0]
  )?.image;

  const priceFrom = prices.length ? Math.min(...prices) : 0;

  return (

    <main
      className="w-full bg-black overflow-hidden text-white"
    >

      <RevealOnScroll />

      <SpotlightCards />

      {/* 3D bottle, promises, ribbon, festive banner, collections, store and
          scent finder, in that order */}
      <HomeExperience
        products={products}
        banner={<OccasionBanner initialSettings={campaignData} />}
        ribbon={
          <div className="border-b border-white/10 py-4 overflow-hidden">

        <div className="ribbon flex w-max">

          {[0, 1].map((copy) => (

            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0"
            >

              {[...RIBBON, ...RIBBON].map((item, i) => (

                <span
                  key={i}
                  className="flex items-center gap-7 pr-10 uppercase tracking-[0.3em] text-[11px] text-white/50 whitespace-nowrap"
                >

                  {item}

                  <span className="w-1 h-1 rotate-45 bg-gold" />

                </span>

              ))}

            </div>

          ))}

        </div>

      </div>
        }
        collections={
          collections.length > 0 && (

        <section className="px-4 sm:px-6 lg:px-[clamp(2rem,5vw,6rem)] pt-6 lg:pt-7 pb-4">

          <div>

            <div className="reveal mb-8">

              <SectionLabel>The Collections</SectionLabel>

              <h2 className="text-4xl md:text-6xl font-light tracking-tight">

                Shop By <span className="accent">Collection</span>

              </h2>

            </div>

            <div className={`grid gap-x-6 gap-y-8 sm:grid-cols-2 ${collections.length > 2 ? "lg:grid-cols-3" : ""}`}>

              {collections.map((c, i) => (

                <Link
                  key={c.href}
                  href={c.href}
                  className="reveal group block"
                  style={{ "--d": `${(i % 3) * 110}ms` }}
                >

                  <span className="tilt block relative aspect-[4/3] overflow-hidden rounded-xl">
                    <Image
                      src={c.image}
                      alt={`Anamyst ${c.title}`}
                      fill
                      sizes="(max-width: 640px) 92vw, 46vw"
                      className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                    />
                  </span>

                  <span className="flex items-baseline justify-between gap-6 mt-5">
                    <h3 className="text-3xl group-hover:text-gold transition-colors">{c.title}</h3>
                    <span className="shrink-0 text-gold">Explore →</span>
                  </span>

                  <span className="block mt-1.5 text-white/70 max-w-md leading-relaxed">{c.desc}</span>

                </Link>

              ))}

            </div>

          </div>

        </section>

      )
        }
      />

      {/* ANATOMY OF A SCENT */}
      <section className="panel page-stage glow-amber theme-dark px-6 lg:px-10 py-7 lg:py-9">

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">

          <div className="reveal relative aspect-[4/5] max-w-sm mx-auto w-full border border-gold/20 shadow-[0_0_120px_rgba(212,175,55,0.12)]">

            <span className="absolute -inset-3 border border-gold/10 pointer-events-none" />

            <LazyVideo
              src="/perfume.mp4"
              poster="/perfume-poster.jpg"
              label="Anamyst attar bottle with gold cap"
            />

          </div>

          <div>

            <div className="reveal">

              <SectionLabel>The Craft</SectionLabel>

              <h2 className="text-4xl md:text-6xl font-light tracking-tight mb-6">

                A Scent Unfolds In <span className="accent">Three Acts</span>

              </h2>

            </div>

            <div className="relative border-l border-gold/20">

              {/* gold line that draws itself down the three stages */}
              <span className="reveal act-fill absolute -left-px top-0 w-px h-full bg-gold origin-top" />

              {SCENT_LAYERS.map((layer, i) => (

                <div
                  key={layer.name}
                  className="reveal relative pl-8 pb-6 last:pb-0"
                  style={{ "--d": `${i * 220}ms` }}
                >

                  <span className="absolute -left-[4px] top-2 w-2 h-2 rotate-45 bg-gold" />

                  <p className="uppercase tracking-[0.3em] text-[11px] text-gold mb-2">

                    {layer.name}

                  </p>

                  <h3 className="text-2xl font-light mb-2">

                    {layer.title}

                  </h3>

                  <p className="text-white/60 font-light leading-relaxed">

                    {layer.desc}

                  </p>

                </div>

              ))}

            </div>

          </div>

        </div>

      </section>

      {/* WHAT YOU GET */}
      <section className="px-4 sm:px-6 lg:px-[clamp(2rem,5vw,6rem)] py-7 lg:py-9">

        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-7 lg:gap-12 items-center">

          <div>

            <h2 className="reveal text-4xl md:text-6xl mb-6 lg:mb-6">
              Luxury, without the <span className="accent">luxury price</span>
            </h2>

            <dl>
              {EXPERIENCE.map((item, i) => (
                <div
                  key={item.title}
                  className="reveal grid sm:grid-cols-[13rem_1fr] gap-x-8 gap-y-1 py-5 border-t border-white/15"
                  style={{ "--d": `${i * 90}ms` }}
                >
                  <dt className="text-xl text-gold">{item.title}</dt>
                  <dd className="text-white/75 leading-relaxed">{item.desc}</dd>
                </div>
              ))}
            </dl>

          </div>

          {boxPhoto && (
            <div className="tilt relative aspect-[4/5] max-h-[500px] w-full rounded-xl overflow-hidden order-first lg:order-none">
              <Image
                src={boxPhoto}
                alt="Anamyst perfume with its gift box"
                fill
                sizes="(max-width: 1024px) 92vw, 44vw"
                className="object-cover"
              />
            </div>
          )}

        </div>

      </section>

      {/* Tells Google the site's name, including the spellings people use */}
      <script
        id="website-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Anamyst",
            alternateName: ["ANAMYST", "Anamyst Perfumes", "Anamyst Fragrances"],
            url: "https://www.anamyst.com/",
          }),
        }}
      />

      {/* WHAT IS ANAMYST — real text, because the logo is a drawing */}
      <section className="px-6 pt-4 pb-7 lg:pb-9">

        <div className="reveal max-w-3xl mx-auto text-center">

          <h2 className="text-3xl md:text-4xl font-light mb-6">

            What is Anamyst?

          </h2>

          <p className="text-white/60 text-lg font-light leading-7">

            Anamyst is an Indian affordable luxury fragrance brand based in
            Lucknow, Uttar Pradesh. Anamyst creates long-lasting perfumes,
            attars, fresheners, gift sets and combos with premium fragrance
            oils{priceFrom ? `, priced from ₹${priceFrom}` : ""}, with secure
            online payment and delivery across India.

          </p>

        </div>

      </section>

      <LatestNotices />

      <Testimonials />

      {/* CLOSING */}
      <section className="panel page-stage glow-rose theme-dark px-6 py-7 lg:py-9 text-center">

        {scents.length > 2 && <ScentRing scents={scents} />}

        <div className="reveal max-w-3xl mx-auto">

          <h2 className="text-5xl md:text-7xl font-light tracking-tight mb-6">

            Crafted For <span className="accent">Presence</span>

          </h2>

          <p className="text-white/60 text-lg font-light leading-7 mb-6">

            ANAMYST blends sophistication, elegance, and timeless fragrance artistry into every bottle.

          </p>

          <Link
            href="/shop"
            className="btn-gold inline-block bg-gold hover:bg-gold-bright text-black px-10 py-4 text-sm uppercase tracking-[0.2em] font-medium transition-colors duration-300"
          >
            Explore All Collections
          </Link>

        </div>

      </section>

    </main>

  );

}
