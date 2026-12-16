"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "./CartContext";
import ProductImage from "./ProductImage";
import { formatPrice } from "@/lib/api";

export default function ProductCard({ product, onAdded }) {
  const { addToCart } = useCart();

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:shadow-lg">
      <Link href={`/product/${product._id}`} className="block">
        <ProductImage src={product.image} alt={product.name} className="aspect-square w-full" />
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-emerald-700">
          {product.category}
        </span>
        <Link href={`/product/${product._id}`} className="font-semibold text-stone-900 hover:underline">
          {product.name}
        </Link>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-bold text-stone-900">{formatPrice(product.price)}</span>
          {product.inStock ? (
            <button
              onClick={() => {
                addToCart(product);
                onAdded?.(product);
              }}
              className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <ShoppingCart className="h-4 w-4" />
              Add
            </button>
          ) : (
            <span className="text-sm font-medium text-red-600">Out of stock</span>
          )}
        </div>
      </div>
    </div>
  );
}
