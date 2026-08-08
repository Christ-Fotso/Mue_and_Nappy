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
import { apiRequest } from "@/lib/queryClient";

export default function LeaveReview() {
  const { t } = useLanguage();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [tokenParam, setTokenParam] = useState<string | null>(null);
  const [isTokenValidating, setIsTokenValidating] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const { data: products = [], isLoading: isProductsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  // Extract token from URL
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const token = searchParams.get("token");
    if (token) {
      setTokenParam(token);
    }
  }, []);

  // Redirect if not logged in, but only if they have a token
  useEffect(() => {
    if (!isAuthLoading && !user && tokenParam) {
      const redirectUrl = `/laisser-un-avis?token=${tokenParam}`;
      setLocation(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  }, [user, isAuthLoading, setLocation, tokenParam]);

  // Validate token and pre-select product
  useEffect(() => {
    if (!tokenParam || !products.length) return;

    const validateToken = async () => {
      setIsTokenValidating(true);
      try {
        const res = await apiRequest("GET", `/api/review-tokens/${tokenParam}`);
        const data = await res.json();
        
        if (data.valid) {
          if (data.productId) {
            const product = products.find(p => p.id === data.productId);
            if (product) {
              setSelectedProduct(product);
            } else {
              setTokenError("Le produit lié à ce lien est introuvable.");
            }
          }
          // Si c'est un lien générique (pas de productId), on ne sélectionne rien, l'utilisateur choisira
        } else {
          setTokenError(data.message || "Lien invalide ou expiré.");
        }
      } catch (err) {
        setTokenError("Erreur lors de la validation du lien.");
      } finally {
        setIsTokenValidating(false);
      }
    };

    validateToken();
  }, [tokenParam, products]);

  if (isAuthLoading || isTokenValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (tokenParam && !user) return null; // Redirection en cours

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

        {!tokenParam ? (
          <div className="bg-muted p-8 rounded-lg text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-serif mb-4">Lien d'invitation requis</h2>
            <p className="text-muted-foreground mb-6">
              Pour garantir l'authenticité de nos avis clients, le dépôt d'avis se fait uniquement via un lien d'invitation unique fourni suite à votre achat. 
            </p>
            <Button onClick={() => setLocation("/")}>Retour à l'accueil</Button>
          </div>
        ) : tokenError ? (
          <div className="bg-destructive/10 text-destructive p-4 rounded-lg text-center mb-8 max-w-2xl mx-auto">
            <p className="font-medium">{tokenError}</p>
          </div>
        ) : isProductsLoading ? (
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
            token={tokenParam || undefined}
            onClose={() => {
              setSelectedProduct(null);
            }}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
