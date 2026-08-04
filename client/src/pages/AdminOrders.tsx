import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Package, User, Calendar, CreditCard, FileText, ExternalLink, Loader2 } from "lucide-react";
import AdminLayout from "@/layouts/AdminLayout";

interface Order {
  id: string;
  userId: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  trackingNumber?: string;
  user?: {
    name: string;
    email: string;
  };
  items?: Array<{
    productId: string;
    quantity: number;
    priceAtPurchase: string;
  }>;
}

export default function AdminOrders() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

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
      <OrdersTab />
    </AdminLayout>
  );
}

function OrdersTab() {
  const { toast } = useToast();
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const updateOrder = useMutation({
    mutationFn: async ({ id, status, trackingNumber }: { id: string; status: string; trackingNumber?: string }) => {
      await apiRequest("PATCH", `/api/orders/${id}/status`, { status, trackingNumber });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Commande mise à jour avec succès" });
    },
    onError: (error: any) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    },
  });

  const generateLabelMutation = useMutation({
    mutationFn: async (orderId: string) => {
      setGeneratingId(orderId);
      const res = await apiRequest("POST", `/api/orders/${orderId}/shipping-label`, {});
      return await res.json();
    },
    onSuccess: (data) => {
      setGeneratingId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Étiquette Shippo générée !",
        description: `Numéro de suivi : ${data.trackingNumber}`,
      });
      if (data.labelUrl) {
        window.open(data.labelUrl, "_blank");
      }
    },
    onError: (error: any) => {
      setGeneratingId(null);
      toast({ title: "Erreur de génération", description: error.message, variant: "destructive" });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-500 text-white";
      case "PROCESSING":
        return "bg-blue-500 text-white";
      case "SHIPPED":
        return "bg-purple-500 text-white";
      case "DELIVERED":
        return "bg-green-500 text-white";
      case "CANCELLED":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING":
        return "En attente";
      case "PROCESSING":
        return "En traitement";
      case "SHIPPED":
        return "Expédiée";
      case "DELIVERED":
        return "Livrée";
      case "CANCELLED":
        return "Annulée";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Gestion des Commandes</h1>
          <p className="text-sm text-muted-foreground">Consultez et gérez les commandes clients et étiquettes de livraison</p>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin" /> Chargement des commandes...
        </div>
      ) : orders && orders.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-12 text-center text-muted-foreground">
            Aucune commande enregistrée pour le moment.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {orders?.map((order) => (
            <Card key={order.id} className="bg-card border border-border shadow-sm">
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-lg font-serif">
                        Commande #{order.id.slice(0, 8)}
                      </CardTitle>
                      <Badge className={getStatusColor(order.status)}>
                        {getStatusLabel(order.status)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-sm pt-1">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="w-4 h-4 text-primary shrink-0" />
                        <span>{order.user?.name || "Client Müe & Nappy"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4 text-primary shrink-0" />
                        <span>{new Date(order.createdAt).toLocaleDateString("fr-FR")}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CreditCard className="w-4 h-4 text-primary shrink-0" />
                        <span className="font-semibold text-foreground">CHF {order.totalAmount}</span>
                      </div>
                      {order.trackingNumber && (
                        <div className="flex items-center gap-2 text-purple-600 font-medium">
                          <Package className="w-4 h-4 shrink-0" />
                          <span>Suivi: {order.trackingNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={generatingId === order.id}
                      onClick={() => generateLabelMutation.mutate(order.id)}
                      className="text-xs border-primary/40 text-primary hover:bg-primary/10"
                    >
                      {generatingId === order.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 mr-1.5" />
                      )}
                      Étiquette Shippo
                    </Button>

                    <Select
                      value={order.status}
                      onValueChange={(newStatus) =>
                        updateOrder.mutate({ id: order.id, status: newStatus })
                      }
                    >
                      <SelectTrigger className="w-36 h-9 text-xs">
                        <SelectValue placeholder="Statut" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">En attente</SelectItem>
                        <SelectItem value="PROCESSING">En traitement</SelectItem>
                        <SelectItem value="SHIPPED">Expédiée</SelectItem>
                        <SelectItem value="DELIVERED">Livrée</SelectItem>
                        <SelectItem value="CANCELLED">Annulée</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>

              {order.items && order.items.length > 0 && (
                <CardContent className="border-t border-border pt-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Articles commandés ({order.items.length})
                    </p>
                    {order.items.map((item, idx) => (
                      <div key={idx} className="text-sm text-foreground flex justify-between items-center py-1 border-b border-border/50 last:border-none">
                        <span className="font-light">Produit ID: {item.productId.slice(0, 8)}...</span>
                        <span className="font-medium">
                          {item.quantity} × CHF {item.priceAtPurchase}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
