import { connectDB } from "../lib/mongodb";
import Product from "../models/Product";
import Notice from "../models/Notice";
import { COLLECTIONS, countByCollection } from "../lib/shopFilters";

/* Lists the pages Google should index. Collections with no products yet
   are left out: an empty "Coming Soon" page is the kind Google crawls and
   then declines to index. They are added automatically once a product is
   in them. Rebuilt at most once an hour. */

export const revalidate = 3600;

const baseUrl = "https://www.anamyst.com";

const page = (path, changeFrequency, priority, lastModified = new Date()) => ({
  url: `${baseUrl}${path}`,
  lastModified,
  changeFrequency,
  priority,
});

export default async function sitemap() {

  let products = [];
  let notices = [];

  try {

    await connectDB();

    [products, notices] = await Promise.all([
      Product.find({}, "_id category updatedAt").lean(),
      Notice.find({ published: true }, "slug updatedAt").lean(),
    ]);

  } catch {

    /* the fixed pages below are still listed */

  }

  const counts = countByCollection(products);

  return [
    page("", "daily", 1.0),
    page("/shop", "daily", 0.9),

    ...COLLECTIONS.filter((c) => counts[c.label] > 0).map((c) =>
      page(`/shop/${c.slug}`, "weekly", 0.8)
    ),

    ...products.map((p) =>
      page(`/product/${p._id}`, "weekly", 0.8, p.updatedAt || new Date())
    ),

    page("/notices", "weekly", 0.6),

    ...notices
      .filter((n) => n.slug)
      .map((n) => page(`/notices/${n.slug}`, "monthly", 0.5, n.updatedAt || new Date())),

    page("/about", "monthly", 0.7),
    page("/faq", "monthly", 0.7),
    page("/contact", "monthly", 0.6),
    page("/track-order", "monthly", 0.4),
    page("/shipping-policy", "yearly", 0.3),
    page("/refund-policy", "yearly", 0.3),
    page("/privacy-policy", "yearly", 0.3),
    page("/terms-and-conditions", "yearly", 0.3),
  ];

}
