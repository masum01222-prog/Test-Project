import { Suspense } from "react";
import Spinner from "@/components/Spinner";
import ProductDetail from "./ProductDetail";

// The id is only known at request time, so the client part sits inside Suspense.
export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<Spinner label="Loading product..." />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
