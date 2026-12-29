/* Gives this page its own title, description and canonical address,
   instead of repeating the homepage's (which made Google treat it as a
   copy of the homepage). */
export const metadata = {
  title: "Privacy Policy | Anamyst",
  description:
    "How Anamyst collects, uses and protects your personal information when you browse the site and place an order.",
  alternates: {
    canonical: "https://www.anamyst.com/privacy-policy",
  },
};

export default function Layout({ children }) {
  return children;
}
