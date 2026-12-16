"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Plus, Trash2 } from "lucide-react";
import api, { clearToken, errorMessage, formatPrice, getToken } from "@/lib/api";
import ProductImage from "@/components/ProductImage";
import Spinner from "@/components/Spinner";
import Toast from "@/components/Toast";

const STATUSES = ["Pending", "Confirmed", "Delivered", "Cancelled"];
const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-blue-100 text-blue-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-stone-200 text-stone-700",
};
const noopSubscribe = () => () => {};
const emptyProduct = { name: "", description: "", price: "", image: "", category: "", inStock: true };

export default function AdminDashboardPage() {
  const router = useRouter();
  // null during server render, then true/false once we can read localStorage
  const hasToken = useSyncExternalStore(noopSubscribe, () => !!getToken(), () => null);
  const [tab, setTab] = useState("orders");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);
  const notify = (type, message) => setToast({ type, message });

  const logout = useCallback(() => {
    clearToken();
    router.replace("/admin/login");
  }, [router]);

  // Expired/invalid token -> back to login
  const handleError = useCallback(
    (err) => {
      if (err?.response?.status === 401) return logout();
      setToast({ type: "error", message: errorMessage(err) });
    },
    [logout]
  );

  const loadAll = useCallback(() => {
    Promise.all([api.get("/products"), api.get("/orders")])
      .then(([p, o]) => {
        setProducts(p.data);
        setOrders(o.data);
      })
      .catch(handleError)
      .finally(() => setLoading(false));
  }, [handleError]);

  useEffect(() => {
    if (hasToken === false) router.replace("/admin/login");
    else if (hasToken) loadAll();
  }, [hasToken, router, loadAll]);

  if (!hasToken) return <Spinner label="Checking login..." />;

  const tabs = [
    { id: "orders", label: `Orders (${orders.length})` },
    { id: "products", label: `Products (${products.length})` },
    { id: "add", label: "Add Product" },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <button
          onClick={logout}
          className="flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-2 text-sm hover:bg-stone-100"
        >
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>

      <div className="mb-6 flex gap-1 border-b border-stone-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t.id
                ? "border-emerald-600 text-emerald-700"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <>
          {tab === "orders" && (
            <OrdersSection
              orders={orders}
              onUpdated={(o) => {
                setOrders((list) => list.map((x) => (x._id === o._id ? o : x)));
                notify("success", `Order marked ${o.status}`);
              }}
              onError={handleError}
            />
          )}
          {tab === "products" && (
            <ProductsSection
              products={products}
              onDeleted={(id) => {
                setProducts((list) => list.filter((p) => p._id !== id));
                notify("success", "Product deleted");
              }}
              onError={handleError}
            />
          )}
          {tab === "add" && (
            <AddProductSection
              onCreated={(p) => {
                setProducts((list) => [p, ...list]);
                notify("success", `${p.name} added`);
                setTab("products");
              }}
              onError={handleError}
            />
          )}
        </>
      )}

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}

function OrdersSection({ orders, onUpdated, onError }) {
  const [busyId, setBusyId] = useState(null);

  const changeStatus = async (id, status) => {
    setBusyId(id);
    try {
      const { data } = await api.patch(`/orders/${id}`, { status });
      onUpdated(data);
    } catch (err) {
      onError(err);
    } finally {
      setBusyId(null);
    }
  };

  if (orders.length === 0) return <p className="py-10 text-center text-stone-500">No orders yet.</p>;

  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <div key={o._id} className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{o.customerName}</p>
              <p className="text-sm text-stone-600">{o.phone}</p>
              <p className="text-sm whitespace-pre-line text-stone-600">{o.address}</p>
              <p className="mt-1 text-xs text-stone-400">
                {new Date(o.createdAt).toLocaleString()} · #{o._id.slice(-6)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[o.status]}`}>
                {o.status}
              </span>
              <select
                value={o.status}
                disabled={busyId === o._id}
                onChange={(e) => changeStatus(o._id, e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-sm"
                aria-label="Update order status"
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {busyId === o._id && <Loader2 className="h-4 w-4 animate-spin text-stone-400" />}
            </div>
          </div>
          <ul className="mt-3 space-y-1 border-t border-stone-100 pt-3 text-sm">
            {o.items.map((i, idx) => (
              <li key={idx} className="flex justify-between">
                <span>
                  {i.name} × {i.quantity}
                </span>
                <span>{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-right font-bold">Total: {formatPrice(o.totalAmount)}</p>
        </div>
      ))}
    </div>
  );
}

function ProductsSection({ products, onDeleted, onError }) {
  const [busyId, setBusyId] = useState(null);

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    setBusyId(p._id);
    try {
      await api.delete(`/products/${p._id}`);
      onDeleted(p._id);
    } catch (err) {
      onError(err);
    } finally {
      setBusyId(null);
    }
  };

  if (products.length === 0) return <p className="py-10 text-center text-stone-500">No products yet.</p>;

  return (
    <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
      {products.map((p) => (
        <li key={p._id} className="flex items-center gap-4 p-3">
          <ProductImage src={p.image} alt={p.name} className="h-14 w-14 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{p.name}</p>
            <p className="text-sm text-stone-500">
              {p.category} · {formatPrice(p.price)} · {p.inStock ? "In stock" : "Out of stock"}
            </p>
          </div>
          <button
            onClick={() => remove(p)}
            disabled={busyId === p._id}
            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {busyId === p._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}

function AddProductSection({ onCreated, onError }) {
  const [form, setForm] = useState(emptyProduct);
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/products", { ...form, price: Number(form.price) });
      setForm(emptyProduct);
      onCreated(data);
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const input = "w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-emerald-600";

  return (
    <form onSubmit={onSubmit} className="grid max-w-2xl gap-4 rounded-xl border border-stone-200 bg-white p-5 sm:grid-cols-2">
      <label className="block text-sm sm:col-span-2">
        <span className="mb-1 block font-medium">Product name *</span>
        <input name="name" value={form.name} onChange={onChange} required className={input} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Price (৳) *</span>
        <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={onChange} required className={input} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Category</span>
        <input name="category" value={form.category} onChange={onChange} placeholder="e.g. Clothing" className={input} />
      </label>
      <label className="block text-sm sm:col-span-2">
        <span className="mb-1 block font-medium">Image URL</span>
        <input name="image" type="url" value={form.image} onChange={onChange} placeholder="https://res.cloudinary.com/..." className={input} />
      </label>
      <label className="block text-sm sm:col-span-2">
        <span className="mb-1 block font-medium">Description</span>
        <textarea name="description" rows={4} value={form.description} onChange={onChange} className={input} />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input name="inStock" type="checkbox" checked={form.inStock} onChange={onChange} className="h-4 w-4" />
        In stock
      </label>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add Product
        </button>
      </div>
    </form>
  );
}
