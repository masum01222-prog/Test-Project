"use client";

import { useEffect } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

// Small notification. toast = { type: "success" | "error", message }
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const ok = toast.type !== "error";
  return (
    <div
      role="status"
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
        ok ? "bg-emerald-600" : "bg-red-600"
      }`}
    >
      {ok ? <CircleCheck className="h-4 w-4" /> : <CircleAlert className="h-4 w-4" />}
      {toast.message}
    </div>
  );
}
