"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleAlert } from "lucide-react";
import api, { errorMessage } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import Spinner from "@/components/Spinner";
import Toast from "@/components/Toast";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  const fetchProducts = useCallback(() => {
    api
      .get("/products")
      .then(({ data }) => {
        setProducts(data);
        setError("");
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const retry = () => {
    setLoading(true);
    setError("");
    fetchProducts();
  };

  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );
  const visible = category === "All" ? products : products.filter((p) => p.category === category);

  return (
    <div>
      <section className="mb-8 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-10 text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">Shop simple. Pay on delivery.</h1>
        <p className="mt-2 max-w-xl text-emerald-50">
          Browse our products, add them to your cart and order with Cash on Delivery. No account needed.
        </p>
      </section>

      {loading && <Spinner label="Loading products..." />}

      {!loading && error && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          <CircleAlert className="h-6 w-6" />
          <p>{error}</p>
          <button onClick={retry} className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="py-16 text-center text-stone-500">No products yet. Check back soon!</p>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          {categories.length > 2 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                    category === c
                      ? "bg-stone-900 text-white"
                      : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                onAdded={(prod) => setToast({ type: "success", message: `${prod.name} added to cart` })}
              />
            ))}
          </div>
        </>
      )}

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
