import React from "react";
import { PRODUCTS, getProductBySlug } from "@/data/products";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  const related = PRODUCTS.filter((p) => p.slug !== slug).slice(0, 4);

  return (
    <ProductDetailClient
      slug={slug}
      initialProduct={product}
      initialRelated={related}
    />
  );
}
