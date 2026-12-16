"use client";

import Link from "next/link";
import { ShoppingCart, Store, ShieldCheck } from "lucide-react";
import { useCart } from "./CartContext";

export default function Navbar() {
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-stone-900">
          <Store className="h-6 w-6 text-emerald-600" />
          ShopEasy
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/login"
            className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-100 sm:flex"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin
          </Link>
          <Link
            href="/cart"
            className="relative flex items-center gap-2 rounded-lg bg-stone-900 px-3 py-2 text-sm font-medium text-white hover:bg-stone-700"
            aria-label={`Cart, ${count} items`}
          >
            <ShoppingCart className="h-4 w-4" />
            Cart
            {count > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-xs font-bold">
                {count}
              </span>
            )}
          </Link>
        </div>
      </nav>
    </header>
  );
}
