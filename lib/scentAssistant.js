/* SCENT ASSISTANT — the rules behind the shop's chat assistant.
   No AI service and no cost: it reads what the customer taps or types,
   and matches it to the scent tags, notes, gender, price and stock of the
   real products. It only ever states what the product data says. */

const words = (list) => new RegExp(`\\b(?:${list})\\b`, "gi");

/* "flavours": the scent families, and the words that point to each */
export const FAMILIES = {
  fresh: {
    label: "Fresh & Citrus",
    match: words("fresh|citrus|citrusy|lemon|lime|orange|bergamot|mint|minty|menth|aquatic|cool|summer|summerlife|light"),
  },
  floral: {
    label: "Floral",
    match: words("floral|flower|flowers|flowery|rose|roses|jasmine|lily|peony|gulab"),
  },
  woody: {
    label: "Oud & Woody",
    match: words("oud|oudh|wood|woods|woody|sandal|sandalwood|smoke|smoky|kashmiri|patchouli|strong|arabic"),
  },
  sweet: {
    label: "Sweet & Fruity",
    match: words("sweet|fruit|fruits|fruity|vanilla|vanills|chocolate|amber|musk|musky"),
  },
};

export const OCCASIONS = {
  daily: {
    label: "Everyday & office",
    asked: words("daily|everyday|office|work|college|casual|regular"),
    families: ["fresh"],
    product: words("summerlife|summer|fresh"),
  },
  gym: {
    label: "Gym & sport",
    asked: words("gym|sport|sports|workout|running"),
    families: ["fresh"],
    product: words("gym|mint|minty"),
  },
  evening: {
    label: "Party & date",
    asked: words("party|parties|date|evening|night|wedding|shaadi|function|festive|partywear"),
    families: ["woody", "sweet"],
    product: words("partywear|party|royal|luxury"),
  },
  gift: {
    label: "A gift",
    asked: words("gift|gifting|present|birthday|anniversary"),
    families: [],
    product: words("luxury|premium|royal|rose"),
  },
};

const has = (regex, text) => {
  regex.lastIndex = 0;
  return regex.test(text);
};

const isFreshener = (p) => /freshener|freshner/i.test(`${p.category} ${p.name}`);

/* "Underberg - 20ml Eau de Parfum" -> "Underberg" */
export const baseName = (p) => String(p.name || "").split("-")[0].trim();

export const sizeOf = (p) => {
  const m = String(p.name || "").match(/(\d+)\s*ml/i);
  return m ? `${m[1]}ml` : "";
};

/* The scent words on record for a product. The long description is used
   only when there are no tags or notes, because it is mostly marketing. */
function scentText(p) {

  const facts = [...(p.notesTags || []), p.topNotes, p.heartNotes, p.baseNotes]
    .filter(Boolean)
    .join(" ")
    .trim();

  return `${baseName(p)} ${facts || p.description || ""}`;

}

export function familiesOf(p) {

  const text = scentText(p);

  return Object.keys(FAMILIES).filter((key) => has(FAMILIES[key].match, text));

}

/* ---------- choosing products ---------- */

/* prefs: { type: "perfume"|"car", gender: "Men"|"Women"|"Unisex",
            family, avoid: [], occasion, budget, size } */
export function recommend(products, prefs = {}, limit = 3) {

  const relaxed = [];

  /* the 20ml and 50ml of a fragrance smell the same, so what is recorded
     on either one counts for both */
  const shared = new Map();

  for (const p of products) {
    const key = baseName(p).toLowerCase();
    shared.set(key, new Set([...(shared.get(key) || []), ...familiesOf(p)]));
  }

  const scents = (p) => [...shared.get(baseName(p).toLowerCase())];

  let pool = products.filter(
    (p) =>
      Number(p.stock) > 0 &&
      p.image &&
      (prefs.type === "car" ? isFreshener(p) : !isFreshener(p))
  );

  if (prefs.type !== "car" && (prefs.gender === "Men" || prefs.gender === "Women")) {
    pool = pool.filter(
      (p) => p.genderCategory === prefs.gender || p.genderCategory === "Unisex"
    );
  }

  /* each wish narrows the list; if nothing is left, drop that wish and
     say so, instead of showing an empty answer */
  const narrow = (name, keep) => {
    const next = pool.filter(keep);
    if (next.length > 0) pool = next;
    else if (pool.length > 0) relaxed.push(name);
  };

  if (prefs.budget) narrow("budget", (p) => Number(p.price) <= prefs.budget);

  if (prefs.avoid?.length) {
    narrow("avoid", (p) => !scents(p).some((f) => prefs.avoid.includes(f)));
  }

  if (prefs.family) narrow("family", (p) => scents(p).includes(prefs.family));

  if (prefs.size) narrow("size", (p) => sizeOf(p) === prefs.size);

  const occasion = OCCASIONS[prefs.occasion];

  const score = (p) => {

    let points = 0;

    if (prefs.gender && p.genderCategory === prefs.gender) points += 2;

    if (occasion) {
      const facts = [...(p.notesTags || []), p.badge].filter(Boolean).join(" ");
      if (has(occasion.product, facts)) points += 3;
      if (scents(p).some((f) => occasion.families.includes(f))) points += 1;
    }

    if (/best\s*seller/i.test(p.tag || "")) points += 1;

    return points;

  };

  const ranked = pool
    .map((p) => ({ p, points: score(p) }))
    .sort(
      (a, b) =>
        /* over budget anyway: show the most affordable first */
        (relaxed.includes("budget") ? a.p.price - b.p.price : 0) ||
        b.points - a.points ||
        a.p.price - b.p.price
    );

  /* each fragrance once, not its 20ml and 50ml side by side */
  const seen = new Map();

  for (const { p } of ranked) {
    const key = baseName(p).toLowerCase();
    if (!seen.has(key)) seen.set(key, { product: p, other: null });
    else if (!seen.get(key).other) seen.get(key).other = p;
  }

  return { items: [...seen.values()].slice(0, limit), relaxed };

}

/* One honest line about a product, from its own data */
export function describe(p) {

  const tags = (p.notesTags || []).map((t) => String(t).trim()).filter(Boolean);

  const scent = tags.length
    ? tags.join(", ")
    : familiesOf(p).map((f) => FAMILIES[f].label).join(", ");

  const who =
    p.genderCategory === "Men"
      ? "For him"
      : p.genderCategory === "Women"
      ? "For her"
      : p.genderCategory === "Unisex"
      ? "For everyone"
      : "";

  return [scent, who].filter(Boolean).join(" · ");

}

/* ---------- understanding typed messages ---------- */

const NEGATION = /\b(?:no|not|without|avoid|hate|dislike|don'?t\s+(?:like|want))\b[\w\s]*$/i;

const GENDER = [
  ["Women", words("women|woman|female|her|she|girl|girls|girlfriend|wife|mother|mom|mum|sister|ladies|lady|ladki")],
  ["Men", words("men|man|male|him|he|boy|boys|boyfriend|husband|father|dad|brother|gents|ladka")],
  ["Unisex", words("unisex|anyone|everyone|both")],
];

export const ANSWERS = [
  {
    match: /\b(?:return|refund|exchange|replace|damaged|broken|leaking|defective|wrong)\b/i,
    text: "If your order arrives damaged, leaking, defective or incorrect, tell us within 24 hours of delivery and our refund policy covers it. Opened or used perfumes can't be returned otherwise.",
    link: { label: "Refund policy", href: "/refund-policy" },
  },
  {
    match: /\b(?:track|where.*order|order status|my order)\b/i,
    text: "You can follow your order on our Track Order page, using your Order ID and the phone or email you ordered with.",
    link: { label: "Track my order", href: "/track-order" },
  },
  {
    match: /\b(?:deliver|delivery|shipping|ship|dispatch)\b/i,
    text: "We deliver across India. Standard delivery takes 3 to 7 business days, and remote areas can take 7 to 10. Any shipping charge is shown in your cart before you pay.",
    link: { label: "Shipping policy", href: "/shipping-policy" },
  },
  {
    match: /\b(?:cod|cash|pay|payment|upi|card|netbanking)\b/i,
    text: "You can pay online with UPI, cards or net banking, processed securely by Razorpay. The checkout shows every option available for your order.",
  },
  {
    match: /\b(?:offer|offers|discount|coupon|sale|code)\b/i,
    text: "Current offers are shown in the bar at the top of the page, and your cart applies them automatically. If you have a coupon code, enter it at checkout.",
    link: { label: "Open my cart", href: "/cart" },
  },
  {
    match: /\b(?:last|lasting|longevity|hours|long)\b/i,
    text: "Our fragrances are made for long-lasting wear. How long one lasts also depends on your skin and the weather. For the best result, apply to pulse points such as the wrists and neck.",
  },
  {
    match: /\b(?:human|person|agent|talk|call|whatsapp|help|contact)\b/i,
    text: "Of course. Our team is on WhatsApp and happy to help.",
    whatsapp: true,
  },
];

/* Turns a typed message into wishes, a question, or a named product */
export function understand(text, products = []) {

  const message = String(text || "").slice(0, 300);
  const prefs = {};

  /* a fragrance mentioned by name */
  const lower = message.toLowerCase();
  const named = products.find((p) => {
    const name = baseName(p).toLowerCase();
    return name.length > 3 && new RegExp(`\\b${name.replace(/[^a-z0-9 ]/g, "\\$&")}\\b`).test(lower);
  });

  if (named) return { named: baseName(named), prefs };

  if (
    /\b(?:attar|attars|ittar)\b/i.test(message) &&
    products.length > 0 &&
    !products.some((p) => /attar/i.test(p.category || "") && Number(p.stock) > 0)
  ) {
    return {
      prefs,
      answer: {
        text: "We don't have attars in stock at the moment. If you enjoy that rich style, our oud perfumes are the closest. Just type “oud” and I'll show you.",
      },
    };
  }

  if (/\b(?:car|gaadi|freshener|freshner|fresheners)\b/i.test(message)) prefs.type = "car";

  for (const [gender, regex] of GENDER) {
    if (has(regex, message)) {
      prefs.gender = gender;
      break;
    }
  }

  for (const [key, { match }] of Object.entries(FAMILIES)) {

    match.lastIndex = 0;
    const found = match.exec(message);

    if (!found) continue;

    if (NEGATION.test(message.slice(0, found.index))) {
      (prefs.avoid ||= []).push(key);
    } else if (!prefs.family) {
      prefs.family = key;
    }

  }

  for (const [key, { asked }] of Object.entries(OCCASIONS)) {
    if (has(asked, message)) {
      prefs.occasion = key;
      break;
    }
  }

  const size = message.match(/\b(\d{2,3})\s*ml\b/i);
  if (size) prefs.size = `${size[1]}ml`;

  /* "under 500", "₹400", "budget 700" — a bottle size is not a budget */
  const amount = message.replace(/\b\d+\s*ml\b/gi, "").match(/(?<!\d)(\d{3,5})(?!\d)/);
  if (amount) prefs.budget = Number(amount[1]);
  else if (/\b(?:cheap|cheapest|affordable|sasta|budget)\b/i.test(message)) prefs.budget = 500;

  if (Object.keys(prefs).length > 0) return { prefs };

  const answer = ANSWERS.find((a) => a.match.test(message));

  if (answer) return { answer, prefs };

  if (/\b(?:hi|hii|hello|hey|namaste|salam)\b/i.test(message)) return { greeting: true, prefs };

  if (/\b(?:perfume|perfumes|fragrance|scent|suggest|recommend|attar)\b/i.test(message)) {
    return { start: true, prefs };
  }

  return { unknown: true, prefs };

}
