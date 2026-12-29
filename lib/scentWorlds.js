/* The look of each fragrance on the homepage: background glow, and the
   colour of the juice in the 3D bottle, taken from its product photo.
   Names, scents, prices and stock always come from the database. */

const WORLDS = [
  { name: "Alchemy Paris", line: "Citrus first. Then it gets interesting.", glow: "#c8453f", deep: "#26060a", juice: "#e8641f" },
  { name: "Womenth", line: "A garden you can wear.", glow: "#a23c67", deep: "#1f0a19", juice: "#e58f8a" },
  { name: "Oud Al Yusuf", line: "Kashmiri oud, warmed by the sun.", glow: "#b57a34", deep: "#271404", juice: "#d9a13a" },
  { name: "Underberg", line: "The cold side of summer.", glow: "#4f82ba", deep: "#081728", juice: "#8fc3ee" },
  { name: "Dusky Oud", line: "For after dark.", glow: "#b04512", deep: "#1d0703", juice: "#a8480f" },
  { name: "Menth", line: "Made for the gym bag.", glow: "#2f5b4a", deep: "#060a09", juice: "#c99a2e" },
  { name: "Arabian Meadows", line: "Fruit up front, amber underneath.", glow: "#94701f", deep: "#1c1303", juice: "#e0a52a" },
];

/* a new fragrance without its own look yet still appears, in brand gold */
const DEFAULT = { line: "", glow: "#8a6d1f", deep: "#120d03", juice: "#d4af37" };

export const baseName = (name) => String(name || "").split("-")[0].trim();

export const lookOf = (name) =>
  WORLDS.find((w) => w.name === baseName(name)) || DEFAULT;

/* tags that describe an occasion or mood, not a scent */
const NOT_A_SCENT = /party|summerlife|luxury|royal|gym|nostalgia/i;

export const scentTags = (product) => {

  const seen = new Set();

  return (product.notesTags || [])
    .map((t) => String(t || "").trim())
    .filter((t) => {
      const key = t.toLowerCase();
      if (!t || seen.has(key) || NOT_A_SCENT.test(t)) return false;
      seen.add(key);
      return true;
    })
    .map((t) => t[0].toUpperCase() + t.slice(1));

};

/* One entry per perfume, with its in-stock sizes from small to large */
export function buildWorlds(products) {

  const groups = new Map();

  for (const p of products) {
    if (p.category !== "Perfumes" || !(p.stock > 0) || !p.image) continue;
    const key = baseName(p.name);
    groups.set(key, [...(groups.get(key) || []), p]);
  }

  const order = (name) => {
    const i = WORLDS.findIndex((w) => w.name === name);
    return i < 0 ? WORLDS.length : i;
  };

  return [...groups.entries()]
    .sort((a, b) => order(a[0]) - order(b[0]))
    .map(([name, sizes]) => {
      sizes.sort((a, b) => a.price - b.price);
      const large = sizes[sizes.length - 1];
      return {
        ...DEFAULT,
        ...WORLDS.find((w) => w.name === name),
        name,
        sizes,
        /* the larger bottle has the cleaner portrait photo */
        image: large.image,
        scents: scentTags(large).length ? scentTags(large) : scentTags(sizes[0]),
        who:
          large.genderCategory === "Men"
            ? "For him"
            : large.genderCategory === "Women"
            ? "For her"
            : "For everyone",
      };
    });

}

/* A right-sized Cloudinary copy, in the best format the browser supports */
export const photo = (url, width) =>
  String(url).replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);
