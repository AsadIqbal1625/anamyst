/* Gives this page its own title, description and canonical address,
   instead of repeating the homepage's (which made Google treat it as a
   copy of the homepage). */
export const metadata = {
  title: "Refund Policy | Anamyst",
  description:
    "Anamyst refund policy: when an order can be returned or refunded, how to report a damaged delivery, and how long refunds take.",
  alternates: {
    canonical: "https://www.anamyst.com/refund-policy",
  },
};

export default function Layout({ children }) {
  return children;
}
