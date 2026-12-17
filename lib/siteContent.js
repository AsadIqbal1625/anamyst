import { connectDB } from "./mongodb";
import SiteContent from "../models/SiteContent";

/* EDITABLE PAGE CONTENT (server only)
   The About and FAQ pages read their text from the database, edited in
   admin → Site Content. Until something is saved, they show the defaults
   below, which are the original page texts. */

export const CONTENT_PAGES = {
  about: "/about",
  faq: "/faq",
};

export const DEFAULTS = {
  about: {
    heroEyebrow: "Our Story",
    heroTitle: "About ANAMYST",
    heroText:
      "ANAMYST is a premium fragrance brand crafted to bring elegance, confidence, and identity through scent.",
    sections: [
      {
        eyebrow: "Our Vision",
        heading: "Fragrance Is Identity",
        body:
          "We believe fragrance is more than a scent — it is personality, emotion, and presence. Every ANAMYST perfume is designed to create unforgettable impressions with luxurious, long-lasting notes.",
        points: [],
      },
      {
        eyebrow: "Why ANAMYST",
        heading: "Crafted For Presence",
        body: "",
        points: [
          "Premium Luxury Fragrances",
          "Long Lasting Performance",
          "Inspired by Global Perfume Houses",
          "Elegant Packaging & Identity",
          "Fast & Secure Delivery",
        ],
      },
    ],
    quoteLabel: "ANAMYST",
    quote: "Discover fragrances that define your presence.",
  },

  faq: {
    heroEyebrow: "Help & Support",
    heroTitle: "Frequently Asked Questions",
    heroText:
      "Everything you need to know about ANAMYST fragrances, shipping, and orders.",
    items: [
      {
        q: "What is Anamyst?",
        a: "Anamyst is an Indian affordable luxury fragrance brand based in Lucknow, Uttar Pradesh. We make long-lasting perfumes, attars, fresheners, gift sets and combos with premium fragrance oils, and deliver across India.",
      },
      {
        q: "Are Anamyst perfumes affordable?",
        a: "Yes. Affordable luxury is the idea behind Anamyst: premium fragrance oils and luxury presentation at everyday prices. Our fragrances start from ₹199, and most cost under ₹500.",
      },
      {
        q: "Are Anamyst perfumes long lasting?",
        a: "Yes. Anamyst fragrances are made with premium fragrance oils for long-lasting wear. How long a scent lasts also depends on the fragrance, your skin and the weather; applying to pulse points such as the wrists and neck helps it last longer.",
      },
      {
        q: "Is Anamyst a trustworthy brand to buy from?",
        a: "Anamyst is an Indian brand based in Lucknow. Online payments are processed securely by Razorpay, every order can be tracked on our Track Order page, product reviews on our site come only from verified buyers, and if your order arrives damaged it is covered by our Refund Policy.",
      },
      {
        q: "Do you deliver across India?",
        a: "Yes. We deliver across India. Standard delivery takes 3 to 7 business days, and remote areas may take up to 7 to 10 business days.",
      },
      {
        q: "Do you have perfumes for men and women?",
        a: "Yes. We offer fragrances for men, for women, and unisex fragrances.",
      },
      {
        q: "What payment methods do you accept?",
        a: "You can pay online with UPI, cards or net banking. Payments are processed securely by Razorpay.",
      },
    ],
  },
};

/* ---------- checking what admin sends ---------- */

const text = (value, max) =>
  String(value ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, max);

const list = (value) => (Array.isArray(value) ? value : []);

export function cleanAbout(data) {

  return {
    heroEyebrow: text(data?.heroEyebrow, 60),
    heroTitle: text(data?.heroTitle, 120) || DEFAULTS.about.heroTitle,
    heroText: text(data?.heroText, 1000),
    sections: list(data?.sections)
      .slice(0, 50)
      .map((s) => ({
        eyebrow: text(s?.eyebrow, 60),
        heading: text(s?.heading, 120),
        body: text(s?.body, 3000),
        /* one bullet point per line in the editor */
        points: (Array.isArray(s?.points) ? s.points : String(s?.points || "").split("\n"))
          .map((p) => text(p, 160))
          .filter(Boolean)
          .slice(0, 20),
      }))
      .filter((s) => s.heading || s.body || s.points.length)
      .slice(0, 12),
    quoteLabel: text(data?.quoteLabel, 60),
    quote: text(data?.quote, 300),
  };

}

export function cleanFaq(data) {

  return {
    heroEyebrow: text(data?.heroEyebrow, 60),
    heroTitle: text(data?.heroTitle, 120) || DEFAULTS.faq.heroTitle,
    heroText: text(data?.heroText, 600),
    items: list(data?.items)
      .map((i) => ({ q: text(i?.q, 200), a: text(i?.a, 2000) }))
      .filter((i) => i.q && i.a)
      .slice(0, 60),
  };

}

export const CLEANERS = {
  about: cleanAbout,
  faq: cleanFaq,
};

/* ---------- reading ---------- */

/* Saved content, or the defaults if nothing is saved yet (or the
   database can't be reached, so the page never breaks). */
export async function getSiteContent(key) {

  const fallback = DEFAULTS[key];

  try {

    await connectDB();

    const doc = await SiteContent.findOne({ key }).lean();

    if (!doc?.data) return { ...fallback, isDefault: true };

    return { ...CLEANERS[key](doc.data), isDefault: false };

  } catch {

    return { ...fallback, isDefault: true };

  }

}

/* A paragraph per blank-line-separated block of text */
export function paragraphs(body) {

  return String(body || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

}
