/* Gives this page its own title, description and canonical address,
   instead of repeating the homepage's (which made Google treat it as a
   copy of the homepage). */
export const metadata = {
  title: "Terms and Conditions | Anamyst",
  description:
    "The terms and conditions that apply when you use the Anamyst website and buy Anamyst perfumes, attars and fresheners.",
  alternates: {
    canonical: "https://www.anamyst.com/terms-and-conditions",
  },
};

export default function Layout({ children }) {
  return children;
}
