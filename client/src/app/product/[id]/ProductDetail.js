"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingCart } from "lucide-react";
import api, { errorMessage, formatPrice } from "@/lib/api";
import { useCart } from "@/components/CartContext";
import ProductImage from "@/components/ProductImage";
import Spinner from "@/components/Spinner";
import Toast from "@/components/Toast";

export default function ProductDetail({ params }) {
  const { id } = use(params);
  const { addToCart } = useCart();
  // result = { id, product?, error? } for the last id we fetched
  const [result, setResult] = useState(null);
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/products/${id}`)
      .then(({ data }) => !cancelled && setResult({ id, product: data }))
      .catch((err) => !cancelled && setResult({ id, error: errorMessage(err) }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (result?.id !== id) return <Spinner label="Loading product..." />;
  const { product, error } = result;

  if (error || !product) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-red-600">{error || "Product not found"}</p>
        <Link href="/" className="text-emerald-700 underline">
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/" className="mb-6 inline-flex items-center gap-1 text-sm text-stone-600 hover:text-stone-900">
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-square w-full rounded-2xl border border-stone-200"
        />

        <div className="flex flex-col gap-4">
          <span className="text-sm font-medium uppercase tracking-wide text-emerald-700">{product.category}</span>
          <h1 className="text-3xl font-bold text-stone-900">{product.name}</h1>
          <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
          <p className="whitespace-pre-line leading-relaxed text-stone-600">
            {product.description || "No description provided."}
          </p>

          {product.inStock ? (
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-stone-300 bg-white">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-stone-100"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-medium">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="p-2.5 hover:bg-stone-100"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => {
                  addToCart(product, qty);
                  setToast({ type: "success", message: `${qty} × ${product.name} added to cart` });
                }}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 font-medium text-white hover:bg-emerald-700"
              >
                <ShoppingCart className="h-5 w-5" /> Add to Cart
              </button>
            </div>
          ) : (
            <p className="font-medium text-red-600">Currently out of stock</p>
          )}
        </div>
      </div>

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
