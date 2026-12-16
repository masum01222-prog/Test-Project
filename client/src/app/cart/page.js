"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Loader2, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import api, { errorMessage, formatPrice } from "@/lib/api";
import { useCart } from "@/components/CartContext";
import ProductImage from "@/components/ProductImage";
import Spinner from "@/components/Spinner";

const emptyForm = { customerName: "", phone: "", address: "" };

export default function CartPage() {
  const { items, loaded, total, updateQuantity, removeFromCart, clearCart } = useCart();
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const placeOrder = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        ...form,
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      setPlacedOrder(data);
      clearCart();
      setForm(emptyForm);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <CircleCheck className="mx-auto mb-4 h-14 w-14 text-emerald-600" />
        <h1 className="mb-2 text-2xl font-bold">Order placed!</h1>
        <p className="text-stone-600">
          Thank you, {placedOrder.customerName}. Your order of{" "}
          <strong>{formatPrice(placedOrder.totalAmount)}</strong> will be delivered to your address. Please keep
          the cash ready.
        </p>
        <p className="mt-2 text-sm text-stone-500">Order ID: {placedOrder._id}</p>
        <Link
          href="/"
          onClick={() => setPlacedOrder(null)}
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  if (!loaded) return <Spinner label="Loading cart..." />;

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <ShoppingCart className="mx-auto mb-4 h-12 w-12 text-stone-300" />
        <p className="mb-4 text-stone-600">Your cart is empty.</p>
        <Link href="/" className="rounded-lg bg-emerald-600 px-5 py-2.5 text-white hover:bg-emerald-700">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Your Cart</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-4 p-4">
              <ProductImage src={item.image} alt={item.name} className="h-20 w-20 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <Link href={`/product/${item.productId}`} className="font-medium hover:underline">
                  {item.name}
                </Link>
                <p className="text-sm text-stone-500">{formatPrice(item.price)} each</p>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="rounded border border-stone-300 p-1 hover:bg-stone-100"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="rounded border border-stone-300 p-1 hover:bg-stone-100"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                <button
                  onClick={() => removeFromCart(item.productId)}
                  className="text-stone-400 hover:text-red-600"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <form onSubmit={placeOrder} className="h-fit space-y-4 rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Checkout (Cash on Delivery)</h2>
          <div className="flex justify-between border-b border-stone-200 pb-3 text-lg">
            <span>Total</span>
            <span className="font-bold">{formatPrice(total)}</span>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block font-medium">Full name</span>
            <input
              name="customerName"
              value={form.customerName}
              onChange={onChange}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-emerald-600"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Phone number</span>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={onChange}
              required
              pattern="[0-9+\-\s]{6,20}"
              title="Enter a valid phone number"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-emerald-600"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Delivery address</span>
            <textarea
              name="address"
              value={form.address}
              onChange={onChange}
              required
              rows={3}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-emerald-600"
            />
          </label>

          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirm Order
          </button>
        </form>
      </div>
    </div>
  );
}
