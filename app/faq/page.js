import { getSiteContent, paragraphs } from "../../lib/siteContent";

export const metadata = {
  title: "FAQ | Anamyst Affordable Luxury Perfumes",
  description:
    "Answers about Anamyst affordable luxury perfumes: prices, how long they last, delivery across India, secure payment and our refund policy.",
  alternates: {
    canonical: "https://www.anamyst.com/faq",
  },
};

/* The questions come from admin → Site Content. Kept ready for an hour,
   and refreshed straight away whenever they are saved. */
export const revalidate = 3600;

export default async function FAQPage() {

  const faq = await getSiteContent("faq");

  const faqs = faq.items;

  /* the same list feeds the page and the data Google reads, so the two
     always match (Google requires that) */
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  return (
    <>
      {faqs.length > 0 && (
        <script
          id="faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            /* "<" escaped so typed text can never close this script tag */
            __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <div className="min-h-screen bg-black text-white overflow-hidden">

        {/* HERO */}
        <section className="relative px-6 py-20 border-b border-gold/20">

          <div className="absolute inset-0 bg-gradient-to-b from-gold/10 to-transparent" />

          <div className="relative max-w-5xl mx-auto text-center">

            {faq.heroEyebrow && (
              <p className="uppercase tracking-[6px] text-gold text-xs mb-5">
                {faq.heroEyebrow}
              </p>
            )}

            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              {faq.heroTitle}
            </h1>

            {faq.heroText && (
              <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto leading-8">
                {faq.heroText}
              </p>
            )}

          </div>

        </section>

        {/* FAQ ITEMS */}
        <section className="px-6 py-16">

          <div className="max-w-3xl mx-auto space-y-6">

            {faqs.map((item, index) => (

              <div
                key={index}
                className="bg-white/5 border border-white/10 rounded-[28px] p-8 hover:border-gold/40 transition duration-300"
              >

                <div className="flex items-start gap-4">

                  <span className="text-gold text-sm font-semibold mt-1.5">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div>

                    <h2 className="text-xl md:text-2xl font-semibold mb-3">
                      {item.q}
                    </h2>

                    {paragraphs(item.a).map((p, i) => (
                      <p key={i} className="text-gray-300 leading-8 mb-3 last:mb-0">
                        {p}
                      </p>
                    ))}

                  </div>

                </div>

              </div>

            ))}

          </div>

          {/* CONTACT CTA */}
          <div className="max-w-3xl mx-auto mt-14 text-center bg-gold/5 border border-gold/20 rounded-[28px] p-10">

            <p className="uppercase tracking-[5px] text-gold text-xs mb-4">
              Still Have Questions?
            </p>

            <p className="text-gray-300 mb-6">
              Our team is happy to help you choose the perfect fragrance.
            </p>

            <a
              href="/contact"
              className="inline-block bg-gold text-black px-8 py-3.5 rounded-full font-semibold hover:opacity-90 transition"
            >
              Contact Us
            </a>

          </div>

        </section>

      </div>
    </>
  );

}
