"use client";

import Link from "next/link";
import BrandWordmark from "./BrandWordmark";
import { usePathname, useRouter } from "next/navigation";

const menus = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: "🏠",
  },
  {
    title: "Products",
    href: "/admin/products",
    icon: "📦",
  },
  {
    title: "Orders",
    href: "/admin/orders",
    icon: "🛒",
  },
  {
    title: "Customers",
    href: "/admin/customers",
    icon: "👥",
  },
  {
    title: "Invoices",
    href: "/admin/invoices",
    icon: "🧾",
  },
  {
    title: "Analytics",
    href: "/admin/analytics",
    icon: "📊",
  },
  {
    title: "Marketing",
    href: "/admin/marketing",
    icon: "📢",
  },
  {
    title: "Abandoned Carts",
    href: "/admin/abandoned",
    icon: "🧺",
  },
  {
    title: "Testimonials",
    href: "/admin/testimonials",
    icon: "💬",
  },
  {
    title: "Reviews",
    href: "/admin/reviews",
    icon: "⭐",
  },
  {
    title: "Site Content",
    href: "/admin/content",
    icon: "📝",
  },
  {
    title: "Notices",
    href: "/admin/notices",
    icon: "📰",
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: "⚙",
  },
];

export default function AdminSidebar({ isOpen = false, onClose = () => {} }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.push("/admin-login");
  }

  return (
    <>

      {/* MOBILE BACKDROP */}
      {isOpen && (

        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
        />

      )}

      <aside
        className={`w-72 min-h-screen bg-surface border-r border-gold/20 flex flex-col
          fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 overflow-y-auto
          lg:static lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >

        <div className="p-8 flex items-center justify-between">

          <div>

            <h1 className="text-white">
              <BrandWordmark className="h-7 w-auto" />
            </h1>

            <p className="text-gold text-sm mt-2">
              Admin Dashboard
            </p>

          </div>

          {/* CLOSE (mobile only) */}
          <button
            onClick={onClose}
            className="lg:hidden text-white text-2xl leading-none"
          >
            ×
          </button>

        </div>

        <nav className="px-4 flex-1">

          {menus.map((menu) => (

            <Link
              key={menu.href}
              href={menu.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-5 py-4 rounded-xl mb-2 transition

              ${
                pathname === menu.href
                  ? "bg-gold text-black font-semibold"
                  : "text-gray-300 hover:bg-gold/10 hover:text-white"
              }
              `}
            >
              <span className="text-xl">
                {menu.icon}
              </span>

              <span>
                {menu.title}
              </span>

            </Link>

          ))}

        </nav>

        <div className="p-4 border-t border-white/10">

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-5 py-4 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
          >
            <span className="text-xl">
              🚪
            </span>

            <span>
              Logout
            </span>
          </button>

        </div>

      </aside>

    </>
  );
}
