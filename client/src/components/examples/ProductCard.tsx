import ProductCard from "../ProductCard";
import serumImage1 from "@assets/generated_images/Luxury_face_serum_product_ebb63e00.png";
import serumImage2 from "@assets/generated_images/Face_serum_alternate_angle_d2eb6748.png";

export default function ProductCardExample() {
  return (
    <div className="p-6 max-w-xs">
      <ProductCard
        product={{
          id: "1",
          brandId: null,
          category: null,
          brandName: null,
          titleFr: "Sérum de Luxe pour le Visage",
          titleDe: "Sérum de Luxe pour le Visage",
          titleEn: "Sérum de Luxe pour le Visage",
          descriptionFr: "",
          descriptionDe: "",
          descriptionEn: "",
          price: "89.90",
          discountPercentage: 0,
          quantityInStock: 10,
          imageUrl1: serumImage1,
          imageUrl2: serumImage2,
          altTextFr: "",
          altTextDe: "",
          altTextEn: "",
          averageRating: "0",
          reviewCount: 0,
          orderCount: 0,
          createdAt: new Date(),
          ratingAverage: 0,
          ratingCount: 0,
          brandName: null
        }}
        onAddToCart={() => console.log(`Product added to cart`)}
        onClick={() => console.log(`Product clicked`)}
      />
    </div>
  );
}
