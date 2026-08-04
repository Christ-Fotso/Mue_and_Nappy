import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, MessageSquarePlus } from "lucide-react";
import type { Product } from "@shared/schema";
import ReviewDialog from "@/components/ReviewDialog";

export default function LeaveReview() {
  const { t } = useLanguage();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { data: products = [], isLoading: isProductsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  useEffect(() => {
    if (!isAuthLoading && !user) {
      // Redirige vers la page de login, l'utilisateur devra revenir ici manuellement (ou on pourrait passer un redirect param)
      setLocation("/login");
    }
  }, [user, isAuthLoading, setLocation]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null; // Redirection en cours

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-12 md:py-20 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif mb-4">Laissez-nous votre avis</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Vous avez testé nos produits ? Partagez votre expérience avec la communauté. 
            Sélectionnez le produit que vous souhaitez évaluer ci-dessous.
          </p>
        </div>

        {isProductsLoading ? (
          <div className="flex justify-center py-20 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin mr-2" />
            Chargement des produits...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Card 
                key={product.id} 
                className="group cursor-pointer hover:border-primary/50 hover:shadow-lg transition-all overflow-hidden"
                onClick={() => setSelectedProduct(product)}
              >
                <div className="aspect-square relative overflow-hidden bg-muted">
                  {product.imageUrl1 ? (
                    <img 
                      src={product.imageUrl1} 
                      alt={product.titleFr} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-secondary/20">
                      Sans image
                    </div>
                  )}
                </div>
                <CardContent className="p-4 text-center">
                  <h3 className="font-medium text-sm line-clamp-2 mb-4 h-10 flex items-center justify-center">
                    {product.titleFr}
                  </h3>
                  <Button variant="outline" className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <MessageSquarePlus className="w-4 h-4" />
                    Évaluer ce produit
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {selectedProduct && (
          <ReviewDialog
            productId={selectedProduct.id}
            productTitle={selectedProduct.titleFr}
            onClose={() => setSelectedProduct(null)}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
