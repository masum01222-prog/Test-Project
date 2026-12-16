"use client";

import { useState } from "react";
import { Package } from "lucide-react";

// Plain <img> so any image URL (Cloudinary or elsewhere) works without config
export default function ProductImage({ src, alt, className = "" }) {
  const [broken, setBroken] = useState(false);

  if (!src || broken) {
    return (
      <div className={`flex items-center justify-center bg-stone-100 text-stone-400 ${className}`}>
        <Package className="h-12 w-12" />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`object-cover ${className}`} onError={() => setBroken(true)} />;
}
