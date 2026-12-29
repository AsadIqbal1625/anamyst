import { connectDB } from "../../../lib/mongodb";
import Product from "../../../models/Product";
import CategoryClient from "./CategoryClient";
import { COLLECTIONS, countByCollection } from "../../../lib/shopFilters";

/* kept ready for up to 60 seconds instead of rebuilt for every visitor */
export const revalidate = 60;

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }) {
  const { category } = await params;

  const categoryName = decodeURIComponent(category)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  const lower = categoryName.toLowerCase();

  /* a collection with nothing in it yet shouldn't be indexed */
  let empty = false;

  try {
    await connectDB();
    const all = await Product.find({}, "category").lean();
    empty = !all.some(
      (p) =>
        (p.category || "").toLowerCase().replace(/\s+/g, "-") ===
        decodeURIComponent(category).toLowerCase()
    );
  } catch {
    /* unknown: leave the page indexable */
  }

  return {
    ...(empty && { robots: { index: false, follow: true } }),
    title: `Affordable Luxury ${categoryName} | Long Lasting | Anamyst`,
    description: `Shop Anamyst ${lower}: affordable luxury ${lower} made with premium fragrance oils for long-lasting wear. Secure checkout and delivery across India.`,
    alternates: {
      canonical: `https://www.anamyst.com/shop/${category}`,
    },
  };
}

export default async function CategoryPage({ params }) {
  const { category } = await params;

  await connectDB();

  const products = await Product.find({}).sort({ createdAt: -1 }).lean();

  const filteredProducts = products
    .filter(
      (product) =>
        product.category
          ?.toLowerCase()
          .replace(/\s+/g, "-") ===
        decodeURIComponent(category).toLowerCase()
    )
    .map((product) => ({
      ...product,
      _id: product._id.toString(),
    }));

  return (
    <CategoryClient
      category={category}
      initialProducts={filteredProducts}
      counts={countByCollection(products)}
    />
  );
}