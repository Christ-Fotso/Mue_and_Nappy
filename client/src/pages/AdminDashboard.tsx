import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import AdminLayout from "@/layouts/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Package,
  Tag,
  Percent,
  ShoppingCart,
  Users,
  MessageSquarePlus,
  Link as LinkIcon,
  Copy,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const dashboardCards = [
  {
    title: "Textes du site",
    description: "Modifier les textes (FR, EN, DE)",
    icon: FileText,
    href: "/admin/texts",
    color: "text-amber-600"
  },
  {
    title: "Produits",
    description: "Gérer les produits",
    icon: Package,
    href: "/admin/products",
    color: "text-blue-600"
  },
  {
    title: "Marques",
    description: "Gérer les marques",
    icon: Tag,
    href: "/admin/brands",
    color: "text-purple-600"
  },
  {
    title: "Promotions",
    description: "Codes promo et réductions",
    icon: Percent,
    href: "/admin/discounts",
    color: "text-green-600"
  },
  {
    title: "Commandes",
    description: "Voir les commandes",
    icon: ShoppingCart,
    href: "/admin/orders",
    color: "text-orange-600"
  },
  {
    title: "Avis Clients",
    description: "Page de dépôt d'avis",
    icon: MessageSquarePlus,
    href: "/laisser-un-avis",
    color: "text-pink-600"
  },
];

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);

  const generateToken = useMutation({
    mutationFn: async () => {
      // Pas de productId = lien générique
      const res = await apiRequest("POST", "/api/admin/review-tokens", {});
      return await res.json();
    },
    onSuccess: (data) => {
      setGeneratedToken(data.token);
    },
    onError: () => {
      toast({ title: "Erreur lors de la génération du lien", variant: "destructive" });
    }
  });

  useEffect(() => {
    if (!user || user.role?.toUpperCase() !== 'ADMIN') {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (!user) {
    return null;
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">
            Bienvenue, {user.name}
          </p>
        </div>

        {/* Cartes cliquables - Responsive */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {dashboardCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.href} href={card.href}>
                <a>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{card.title}</CardTitle>
                        <Icon className={`w-8 h-8 ${card.color}`} />
                      </div>
                      <CardDescription>{card.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </a>
              </Link>
            );
          })}
        </div>

        {/* Outils Rapides */}
        <div className="mt-8 pt-8 border-t border-border">
          <h2 className="text-xl font-semibold mb-4">Outils Rapides</h2>
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-primary" />
                Lien d'avis générique
              </CardTitle>
              <CardDescription>
                Générez un lien d'avis unique à envoyer à une cliente. Elle pourra choisir le produit qu'elle souhaite évaluer.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => generateToken.mutate()} disabled={generateToken.isPending}>
                Générer un lien générique
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Token Dialog */}
      <Dialog open={!!generatedToken} onOpenChange={(open) => !open && setGeneratedToken(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lien d'avis généré</DialogTitle>
            <DialogDescription>Ce lien est unique et ne peut être utilisé qu'une seule fois.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex gap-2 items-center">
              <Input readOnly value={`${window.location.origin}/laisser-un-avis?token=${generatedToken}`} />
              <Button onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/laisser-un-avis?token=${generatedToken}`);
                toast({ title: "Lien copié !" });
              }}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
