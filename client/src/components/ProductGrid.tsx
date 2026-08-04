import ProductCard from "./ProductCard";

import type { Product } from "@shared/schema";

interface ProductGridProps {
  products: any[];
  onAddToCart?: (id: string) => void;
  onProductClick?: (id: string) => void;
}

export default function ProductGrid({
  products,
  onAddToCart,
  onProductClick,
}: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart ? () => onAddToCart(product.id) : undefined}
          onClick={onProductClick ? () => onProductClick(product.id) : undefined}
        />
      ))}
    </div>
  );
}
