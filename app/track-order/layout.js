/* Gives this page its own title, description and canonical address,
   instead of repeating the homepage's (which made Google treat it as a
   copy of the homepage). */
export const metadata = {
  title: "Track Your Order | Anamyst",
  description:
    "Track your Anamyst order with your Order ID and the phone number or email used at checkout. See your order and delivery status at any time.",
  alternates: {
    canonical: "https://www.anamyst.com/track-order",
  },
};

export default function Layout({ children }) {
  return children;
}
