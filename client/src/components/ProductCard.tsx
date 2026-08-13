import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart, Eye } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product & {
    averageRating: number | string;
    reviewCount: number;
    brandName: string | null;
  };
  onAddToCart?: () => void;
  onClick?: () => void;
}

export default function ProductCard({ product, onAddToCart, onClick }: ProductCardProps) {
  const { t, language } = useLanguage();

  const titleKey = `title${language.charAt(0).toUpperCase() + language.slice(1)}` as keyof Product;
  const altKey   = `altText${language.charAt(0).toUpperCase() + language.slice(1)}` as keyof Product;

  const originalPrice   = parseFloat(product.price);
  const discountPct     = product.discountPercentage || 0;
  const discountedPrice = discountPct > 0 ? originalPrice * (1 - discountPct / 100) : originalPrice;
  const isOutOfStock    = product.quantityInStock === 0;

  return (
    <article
      className="card-product-hover group flex flex-col bg-card rounded-xl overflow-hidden cursor-pointer"
      style={{ boxShadow: "0 1px 4px hsl(38 20% 0% / 0.06)" }}
      onClick={onClick}
      data-testid={`card-product-${product.id}`}
    >
      {/* ── Image area — ratio carré 1:1 ─────────────────── */}
      <div
        className="relative overflow-hidden bg-muted"
        style={{ paddingTop: "100%" }}
      >
        {/* Badge remise — pill élégant */}
        {discountPct > 0 && (
          <div className="absolute top-3 left-3 z-10">
            <span
              className="inline-flex items-center text-[11px] font-semibold tracking-wide px-2.5 py-1 rounded-full bg-foreground text-background"
              data-testid={`badge-discount-${product.id}`}
            >
              -{discountPct}%
            </span>
          </div>
        )}

        {/* Badge épuisé */}
        {isOutOfStock && (
          <div className="absolute top-3 left-3 z-10">
            <Badge variant="secondary" className="text-[11px] px-2 py-0.5">
              Épuisé
            </Badge>
          </div>
        )}

        {/* Badge marque */}
        {product.brandName && (
          <div className="absolute top-3 right-3 z-10">
            <Badge
              variant="outline"
              className="text-[10px] px-2 py-0.5 bg-background/80 backdrop-blur-sm border-border/60"
              data-testid={`badge-brand-${product.id}`}
            >
              {product.brandName}
            </Badge>
          </div>
        )}

        {/* Image principale */}
        <img
          src={product.imageUrl1}
          alt={product[altKey] as string}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-500 group-hover:scale-105 group-hover:opacity-0"
          data-testid={`img-product-${product.id}`}
          loading="lazy"
        />

        {/* Image hover */}
        {product.imageUrl2 && (
          <img
            src={product.imageUrl2}
            alt={product[altKey] as string}
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105"
            data-testid={`img-product-hover-${product.id}`}
            loading="lazy"
          />
        )}

        {/* Slide-up overlay actions */}
        <div
          className="absolute inset-x-0 bottom-0 flex gap-2 p-3 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 bg-gradient-to-t from-black/65 via-black/30 to-transparent pt-10"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Voir */}
          <Button
            size="sm"
            variant="outline"
            className="flex-1 h-9 text-xs bg-white/15 border-white/35 text-white hover:bg-white/25 backdrop-blur-sm px-0 sm:px-3"
            onClick={(e) => { e.stopPropagation(); onClick?.(); }}
            data-testid={`button-view-${product.id}`}
            title="Voir"
          >
            <Eye className="w-4 h-4 sm:mr-1.5 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">Voir</span>
          </Button>

          {/* Ajouter au panier */}
          <Button
            size="sm"
            className={`flex-1 h-9 text-xs transition-colors px-0 sm:px-3 ${
              isOutOfStock
                ? "bg-muted text-muted-foreground cursor-not-allowed"
                : "bg-primary hover:bg-primary/90 text-primary-foreground"
            }`}
            disabled={isOutOfStock}
            onClick={(e) => { e.stopPropagation(); onAddToCart?.(); }}
            data-testid={`button-add-to-cart-${product.id}`}
            title={isOutOfStock ? t("products.outOfStock") : t("products.addToCart")}
          >
            <ShoppingCart className="w-4 h-4 sm:mr-1.5 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">
              {isOutOfStock ? t("products.outOfStock") : t("products.addToCart")}
            </span>
          </Button>
        </div>
      </div>

      {/* ── Info produit ─────────────────────────────────── */}
      <div className="flex flex-col flex-1 px-4 pt-4 pb-4">
        {/* Rating Placeholder to maintain height */}
        <div
          className="flex items-center gap-1.5 mb-2 min-h-[16px]"
          data-testid={`text-product-rating-${product.id}`}
        >
          {product.reviewCount > 0 && (
            <>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const ratingAvg = Number(product.averageRating) || 0;
                  const fillPercentage = Math.max(0, Math.min(100, (ratingAvg - (star - 1)) * 100));
                  return (
                    <div key={star} className="relative w-3 h-3">
                      <Star className="absolute inset-0 w-3 h-3 text-muted-foreground/30 fill-muted" />
                      <div 
                        className="absolute inset-y-0 left-0 overflow-hidden" 
                        style={{ width: `${fillPercentage}%` }}
                      >
                        <Star className="w-3 h-3 text-primary fill-primary" />
                      </div>
                    </div>
                  );
                })}
              </div>
              <span className="text-[11px] text-muted-foreground">
                {Number(product.averageRating).toFixed(1)} ({product.reviewCount})
              </span>
            </>
          )}
        </div>

        {/* Title */}
        <h3
          className="font-serif text-sm md:text-[15px] font-semibold leading-snug mb-3 hover:text-primary transition-colors line-clamp-2 flex-1"
          data-testid={`text-product-title-${product.id}`}
        >
          {product[titleKey] as string}
        </h3>

        {/* Price */}
        <div data-testid={`text-product-price-${product.id}`}>
          {discountPct > 0 ? (
            <div className="flex items-baseline gap-2">
              <span
                className="text-base font-semibold text-primary"
                data-testid={`text-product-price-discounted-${product.id}`}
              >
                CHF {discountedPrice.toFixed(2)}
              </span>
              <span
                className="text-xs text-muted-foreground line-through"
                data-testid={`text-product-price-original-${product.id}`}
              >
                CHF {originalPrice.toFixed(2)}
              </span>
            </div>
          ) : (
            <span className="text-base font-semibold text-foreground">
              CHF {originalPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
