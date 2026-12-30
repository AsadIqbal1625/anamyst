import Bottle3D from "../../components/Bottle3D";
import { lookOf } from "../../lib/scentWorlds";
import { getSiteContent, paragraphs } from "../../lib/siteContent";
import { connectDB } from "../../lib/mongodb";
import Product from "../../models/Product";

/* the bottle at the top of the page */
const BOTTLE = "Arabian Meadows";

/* its photo, shown until the 3D is ready and on devices without 3D */
async function bottlePhoto() {
  try {
    await connectDB();
    const p = await Product.findOne(
      { name: new RegExp(`^${BOTTLE}.*50\\s*ml`, "i") },
      "image"
    ).lean();
    return p?.image;
  } catch {
    return undefined;
  }
}

export const metadata = {
  title: "About Anamyst | Affordable Luxury Fragrances from Lucknow",
  description:
    "Anamyst is an affordable luxury fragrance brand from Lucknow, making long-lasting premium perfumes and attars that more people can enjoy every day. Discover our story.",
  alternates: {
    canonical: "https://www.anamyst.com/about",
  },
};

/* The text comes from admin → Site Content. Kept ready for an hour, and
   refreshed straight away whenever it is saved. */
export const revalidate = 3600;

export default async function AboutPage() {

  const [about, image] = await Promise.all([getSiteContent("about"), bottlePhoto()]);

  return (

    <div className="min-h-[50vh] bg-black text-white overflow-hidden">

      {/* HERO */}
      <section className="page-stage glow-gold relative px-6 py-9">

        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1fr_24rem] gap-6 items-center">

        <div className="text-center lg:text-left">

          {about.heroEyebrow && (
            <p className="uppercase tracking-[6px] text-gold text-xs mb-5">
              {about.heroEyebrow}
            </p>
          )}

          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
            {about.heroTitle}
          </h1>

          {paragraphs(about.heroText).map((p, i) => (
            <p
              key={i}
              className="text-gray-300 text-base md:text-xl max-w-3xl mx-auto lg:mx-0 leading-7 mb-4 last:mb-0"
            >
              {p}
            </p>
          ))}

        </div>

        <div className="relative h-80 lg:h-[26rem]">
          <Bottle3D name={BOTTLE} juice={lookOf(BOTTLE).juice} image={image} />
        </div>

        </div>

      </section>

      {/* CONTENT */}
      <section className="px-6 py-7">

        {about.sections.length > 0 && (

          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">

            {about.sections.map((s, i) => (

              <div
                key={i}
                className="tilt bg-white/5 border border-white/10 rounded-[28px] p-6 hover:border-gold/40 transition duration-300"
              >

                {s.eyebrow && (
                  <p className="uppercase tracking-[4px] text-gold text-xs mb-4">
                    {s.eyebrow}
                  </p>
                )}

                {s.heading && (
                  <h2 className="text-3xl font-bold mb-6">
                    {s.heading}
                  </h2>
                )}

                {paragraphs(s.body).map((p, j) => (
                  <p key={j} className="text-gray-300 leading-7 text-lg mb-5 last:mb-0">
                    {p}
                  </p>
                ))}

                {s.points.length > 0 && (

                  <div className={`space-y-5 ${s.body ? "mt-6" : ""}`}>

                    {s.points.map((item, j) => (

                      <div key={j} className="flex items-center gap-4">

                        <span className="w-8 h-[1px] bg-gold shrink-0" />

                        <span className="text-gray-300 text-lg">
                          {item}
                        </span>

                      </div>

                    ))}

                  </div>

                )}

              </div>

            ))}

          </div>

        )}

        {/* BRAND STATEMENT */}
        {about.quote && (

          <div className="max-w-4xl mx-auto text-center mt-9">

            {about.quoteLabel && (
              <p className="uppercase tracking-[6px] text-gold text-xs mb-6">
                {about.quoteLabel}
              </p>
            )}

            <p className="text-2xl md:text-3xl font-light leading-relaxed text-white/90">
              &ldquo;{about.quote}&rdquo;
            </p>

          </div>

        )}

      </section>

    </div>

  );

}
