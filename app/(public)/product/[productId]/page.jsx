'use client'
import ProductDescription from "@/components/ProductDescription";
import ProductDetails from "@/components/ProductDetails";
import Loading from "@/components/Loading";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useSelector } from "react-redux";

export default function Product() {
  const { productId } = useParams();
  const products = useSelector((state) => state.product.list || []);
  const product = products.find((p) => p.id === productId) || null;

  useEffect(() => {
    scrollTo(0, 0);
  }, [productId]);

  if (products.length === 0) {
    return <Loading />;
  }

  if (!product) {
    return (
      <div className="mx-6 min-h-[60vh] flex items-center justify-center text-slate-400">
        <h1 className="text-2xl sm:text-3xl font-semibold">Product not found</h1>
      </div>
    );
  }

  return (
    <div className="mx-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-gray-600 text-sm mt-8 mb-5">
          Home / Products / {product.category}
        </div>
        <ProductDetails product={product} />
        <ProductDescription product={product} />
      </div>
    </div>
  );
}
