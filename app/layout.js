
import "./globals.css";
import { Bodoni_Moda, Jost } from "next/font/google";
import Analytics from "../components/Analytics";
import SiteShell from "../components/layout/SiteShell";
import { connectDB } from "../lib/mongodb";
import { DEFAULT_COD_MIN } from "../lib/pricing";
import Coupon from "../models/Coupon";
import Setting from "../models/Setting";

/* the "spend more, save more" offers for the bar in the header, read on
   the server so the bar is there from the first paint */
async function getOfferSettings() {

  try {

    await connectDB();

    const s = await Setting.findOne(
      { key: "store" },
      "discountTiers campaign codEnabled codMinAmount"
    ).lean();

    if (!s) return null;

    return {
      codEnabled: s.codEnabled !== false,
      codMinAmount: s.codMinAmount ?? DEFAULT_COD_MIN,
      discountTiers: (s.discountTiers || []).map((t) => ({
        label: t.label || "",
        minAmount: Number(t.minAmount) || 0,
        discountPercent: Number(t.discountPercent) || 0,
        freeShipping: Boolean(t.freeShipping),
        active: t.active !== false,
      })),
      campaign: {
        enabled: Boolean(s.campaign?.enabled),
        title: s.campaign?.title || "",
        emoji: s.campaign?.emoji || "",
      },
    };

  } catch {

    return null;

  }

}

/* always shown, even on slow connections; Next.js sizes the stand-in font
   to match, so the text barely moves when they arrive */
const display = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--display",
});

const text = Jost({
  subsets: ["latin"],
  display: "swap",
  variable: "--text",
});

export const metadata = {
  metadataBase: new URL("https://www.anamyst.com"),

  title: "Anamyst | Affordable Luxury Perfumes in India",

  description:
    "Anamyst makes affordable luxury perfumes, attars and fresheners in Lucknow. Long-lasting premium fragrances, secure checkout and delivery across India.",

      verification: {
    other: {
      "msvalidate.01": "76B6550D116B1E5435C45F1489EB3A75", // Replace with your actual Bing code
    },
  },
  openGraph: {
    title: "Anamyst | Affordable Luxury Perfumes in India",
    description:
      "Affordable luxury perfumes by Anamyst. Long-lasting premium fragrances for everyday wear, delivered across India.",
    url: "https://www.anamyst.com",
    siteName: "ANAMYST",
    images: [
      {
        url: "/logo.jpeg",
        width: 1200,
        height: 630,
        alt: "Anamyst affordable luxury perfumes",
      },
    ],
    locale: "en_IN",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Anamyst | Affordable Luxury Perfumes in India",
    description:
      "Affordable luxury perfumes by Anamyst. Long-lasting premium fragrances, delivered across India.",
    images: ["/logo.jpeg"],
  },
};

/* Fetch the active promo coupon server-side so PromoBar renders with the
   right height on first paint instead of popping in after a client fetch
   (that pop-in was showing up as layout shift / CLS on mobile) */
async function getActiveCoupon() {

  try {

    await connectDB();

    const coupons = await Coupon.find({
      active: true,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gte: new Date() } },
      ],
    })
      .sort({ value: -1 })
      .limit(1)
      .lean();

    if (!coupons.length) return null;

    const c = coupons[0];

    return {
      code: c.code,
      discountType: c.discountType,
      value: c.value,
      minOrder: c.minOrder || 0,
      expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
    };

  } catch {

    return null;

  }

}

export default async function RootLayout({ children }) {

  const [initialCoupon, initialOfferSettings] = await Promise.all([
    getActiveCoupon(),
    getOfferSettings(),
  ]);

  return (
    /* light by default; the script below may switch to dark before React loads */
    <html lang="en" data-theme="light" className={`${display.variable} ${text.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>

      <head>

        {/* apply a saved dark choice before the first paint, so the
            page never flashes the wrong colours */}
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem(\"theme\")===\"dark\")delete document.documentElement.dataset.theme}catch(e){}" }}
        />

      </head>

      <body className="min-h-screen flex flex-col bg-black text-white">

                <script
                 id="organization-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Anamyst",
              alternateName: ["ANAMYST", "Anamyst Perfumes", "Anamyst Fragrances"],
              url: "https://www.anamyst.com/",
              logo: "https://www.anamyst.com/logo.jpeg",
              description:
                "Anamyst is an Indian affordable luxury fragrance brand based in Lucknow, offering long-lasting premium perfumes, attars, fresheners and gift sets.",
              slogan: "Affordable luxury, long-lasting fragrance",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Lucknow",
                addressRegion: "Uttar Pradesh",
                addressCountry: "IN",
              },
              email: "support@anamyst.com",
              telephone: "+91-8840305018",
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+91-8840305018",
                contactType: "customer support",
                areaServed: "IN",
                availableLanguage: ["English", "Hindi"],
              },
              sameAs: [
                "https://www.instagram.com/anamyst_official"
              ],
            }),
          }}
        />

        {/* STORE CHROME (navbar/footer hidden on /admin routes) */}

        <SiteShell
          initialCoupon={initialCoupon}
          initialOfferSettings={initialOfferSettings}
        >
          {children}
        </SiteShell>

        {/* Razorpay's checkout.js is loaded on the checkout page itself
            (app/checkout/page.js) — no need to ship it on every page */}

        {/* GOOGLE ANALYTICS (active only when NEXT_PUBLIC_GA_ID is set) */}

        <Analytics id={process.env.NEXT_PUBLIC_GA_ID} />

      </body>

    </html>
  );
}