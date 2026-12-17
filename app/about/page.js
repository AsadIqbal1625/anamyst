import { getSiteContent, paragraphs } from "../../lib/siteContent";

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

  const about = await getSiteContent("about");

  return (

    <div className="min-h-screen bg-black text-white overflow-hidden">

      {/* HERO */}
      <section className="relative px-6 py-20 border-b border-gold/20">

        <div className="absolute inset-0 bg-gradient-to-b from-gold/10 to-transparent" />

        <div className="relative max-w-5xl mx-auto text-center">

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
              className="text-gray-300 text-base md:text-xl max-w-3xl mx-auto leading-9 mb-4 last:mb-0"
            >
              {p}
            </p>
          ))}

        </div>

      </section>

      {/* CONTENT */}
      <section className="px-6 py-16">

        {about.sections.length > 0 && (

          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">

            {about.sections.map((s, i) => (

              <div
                key={i}
                className="bg-white/5 border border-white/10 rounded-[28px] p-10 hover:border-gold/40 transition duration-300"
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
                  <p key={j} className="text-gray-300 leading-9 text-lg mb-5 last:mb-0">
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

          <div className="max-w-4xl mx-auto text-center mt-20">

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
