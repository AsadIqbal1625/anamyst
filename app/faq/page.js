export const metadata = {
  title: "FAQ | Anamyst Affordable Luxury Perfumes",
  description:
    "Answers about Anamyst affordable luxury perfumes: prices, how long they last, delivery across India, secure payment and our refund policy.",
  alternates: {
    canonical: "https://www.anamyst.com/faq",
  },
};

/* One list feeds both the visible questions and the data Google reads,
   so the two always match (Google requires that). */
const FAQS = [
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
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: f.a,
    },
  })),
};

export default function FAQPage() {

  const faqs = FAQS;

  return (
    <>
      <script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema),
        }}
      />

      <div className="min-h-screen bg-black text-white overflow-hidden">

        {/* HERO */}
        <section className="relative px-6 py-20 border-b border-gold/20">

          <div className="absolute inset-0 bg-gradient-to-b from-gold/10 to-transparent" />

          <div className="relative max-w-5xl mx-auto text-center">

            <p className="uppercase tracking-[6px] text-gold text-xs mb-5">

              Help & Support

            </p>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">

              Frequently Asked Questions

            </h1>

            <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto leading-8">

              Everything you need to know about
              ANAMYST fragrances, shipping, and orders.

            </p>

          </div>

        </section>

        {/* FAQ ITEMS */}
        <section className="px-6 py-16">

          <div className="max-w-3xl mx-auto space-y-6">

            {faqs.map((faq, index) => (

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

                      {faq.q}

                    </h2>

                    <p className="text-gray-300 leading-8">

                      {faq.a}

                    </p>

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

              Our team is happy to help you choose
              the perfect fragrance.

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
