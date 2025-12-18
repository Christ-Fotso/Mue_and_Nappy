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
  Users
} from "lucide-react";

const dashboardCards = [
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
    title: "Clients",
    description: "Gérer les clients",
    icon: Users,
    href: "/admin/customers",
    color: "text-pink-600"
  },
];

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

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

        {/* Statistiques rapides */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>Commandes aujourd'hui</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Revenus du mois</CardDescription>
              <CardTitle className="text-3xl">0 CHF</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Produits actifs</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
