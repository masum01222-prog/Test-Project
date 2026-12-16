"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "cart";
const EMPTY = [];

// --- A tiny store backed by localStorage ---------------------------------
const listeners = new Set();
let cacheRaw = null;
let cacheItems = EMPTY;

function readCart() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      const parsed = JSON.parse(raw || "[]");
      cacheItems = Array.isArray(parsed) ? parsed : EMPTY;
    } catch {
      cacheItems = EMPTY;
    }
  }
  return cacheItems;
}

function writeCart(updater) {
  const next = updater(readCart());
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  // Keep several open tabs in sync
  const onStorage = (e) => e.key === STORAGE_KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const noopSubscribe = () => () => {};
// ------------------------------------------------------------------------

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Server render (and first hydration pass) sees an empty cart
  const items = useSyncExternalStore(subscribe, readCart, () => EMPTY);
  const loaded = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const addToCart = useCallback((product, quantity = 1) => {
    writeCart((prev) => {
      const existing = prev.find((i) => i.productId === product._id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product._id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    writeCart((prev) =>
      quantity < 1
        ? prev.filter((i) => i.productId !== productId)
        : prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  }, []);

  const removeFromCart = useCallback(
    (productId) => writeCart((prev) => prev.filter((i) => i.productId !== productId)),
    []
  );

  const clearCart = useCallback(() => writeCart(() => []), []);

  const value = useMemo(
    () => ({
      items,
      loaded,
      count: items.reduce((n, i) => n + i.quantity, 0),
      total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [items, loaded, addToCart, updateQuantity, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
