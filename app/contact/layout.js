/* Gives this page its own title, description and canonical address,
   instead of repeating the homepage's (which made Google treat it as a
   copy of the homepage). */
export const metadata = {
  title: "Contact Anamyst | Customer Support for Orders & Fragrances",
  description:
    "Contact Anamyst for help with orders, delivery or choosing a fragrance. Reach us by email or WhatsApp; we're based in Lucknow and deliver across India.",
  alternates: {
    canonical: "https://www.anamyst.com/contact",
  },
};

export default function Layout({ children }) {
  return children;
}
