/* Gives this page its own title, description and canonical address,
   instead of repeating the homepage's (which made Google treat it as a
   copy of the homepage). */
export const metadata = {
  title: "New Launches & Updates | Anamyst",
  description:
    "The latest Anamyst fragrance launches, offers and announcements.",
  alternates: {
    canonical: "https://www.anamyst.com/notices",
  },
};

export default function Layout({ children }) {
  return children;
}
