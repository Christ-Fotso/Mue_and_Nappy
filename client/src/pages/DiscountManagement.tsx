import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import AdminLayout from "@/layouts/AdminLayout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminPromotions from "@/components/admin/AdminPromotions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit } from "lucide-react";

const createDiscountSchema = z.object({
  code: z.string().min(3, "Le code doit contenir au moins 3 caractères").toUpperCase(),
  type: z.enum(["PERCENTAGE", "FIXED"]),
  value: z.coerce.number().positive("La valeur doit être positive"),
  isSingleUse: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

type CreateDiscountForm = z.infer<typeof createDiscountSchema>;

interface DiscountCode {
  id: string;
  code: string;
  type: string;
  value: string;
  isSingleUse: boolean;
  isActive: boolean;
  usedBy: string | null;
  createdAt: string;
}

export default function DiscountManagement() {
  const { user, isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<DiscountCode | null>(null);

  const isAuthorized = !!(user && isAdmin);

  const { data: discounts = [], isLoading } = useQuery<DiscountCode[]>({
    queryKey: ["/api/discount"],
    enabled: isAuthorized,
  });

  const form = useForm<CreateDiscountForm>({
    resolver: zodResolver(createDiscountSchema),
    defaultValues: {
      code: "",
      type: "PERCENTAGE",
      value: 0,
      isSingleUse: false,
      isActive: true,
    },
  });

  const createDiscount = useMutation({
    mutationFn: async (data: CreateDiscountForm) => {
      const payload = {
        ...data,
        value: data.value.toString(),
      };
      await apiRequest("POST", "/api/discount", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/discount"] });
      toast({ title: "Code promo créé avec succès" });
      form.reset();
      setShowForm(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de créer le code promo",
        variant: "destructive",
      });
    },
  });

  const deleteDiscount = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/discount/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/discount"] });
      toast({ title: "Code promo supprimé" });
    },
  });

  const updateDiscount = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CreateDiscountForm }) => {
      const payload = {
        ...data,
        value: data.value.toString(),
      };
      await apiRequest("PUT", `/api/discount/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/discount"] });
      toast({ title: "Code promo modifié avec succès" });
      setEditingDiscount(null);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de modifier le code promo",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateDiscountForm) => {
    if (editingDiscount) {
      updateDiscount.mutate({ id: editingDiscount.id, data });
    } else {
      createDiscount.mutate(data);
    }
  };

  const handleEdit = (discount: DiscountCode) => {
    setEditingDiscount(discount);
    form.reset({
      code: discount.code,
      type: discount.type as "PERCENTAGE" | "FIXED",
      value: parseFloat(discount.value),
      isSingleUse: discount.isSingleUse,
      isActive: discount.isActive,
    });
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingDiscount(null);
    form.reset();
    setShowForm(false);
  };

  useEffect(() => {
    if (!isAuthorized) {
      setLocation("/");
    }
  }, [isAuthorized, setLocation]);

  if (!isAuthorized) {
    return null;
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Gestion des Codes Promo</h1>
            <p className="text-muted-foreground mt-2">
              Créez et gérez les codes de réduction pour vos clients
            </p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            data-testid="button-toggle-form"
          >
            <Plus className="w-4 h-4 mr-2" />
            {showForm ? "Annuler" : "Nouveau Code"}
          </Button>
        </div>

        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingDiscount ? "Modifier le code promo" : "Créer un nouveau code promo"}</CardTitle>
              <CardDescription>
                Les codes peuvent être à usage unique ou réutilisables
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Code Promo</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="PROMO2024"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
        <div>
          <h1 className="text-3xl font-bold">Promotions & Codes</h1>
          <p className="text-muted-foreground mt-2">
            Gérez vos promotions globales et vos codes de réduction.
          </p>
        </div>

        <Tabs defaultValue="global" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="global">Promotions Globales</TabsTrigger>
            <TabsTrigger value="codes">Codes Promo</TabsTrigger>
          </TabsList>

          <TabsContent value="global">
            <AdminPromotions />
          </TabsContent>

          <TabsContent value="codes" className="space-y-6">
            <div className="flex justify-end">
              <Button onClick={() => setShowForm(!showForm)}>
                <Plus className="w-4 h-4 mr-2" />
                Nouveau code promo
              </Button>
            </div>

            {showForm && (
              <Card>
                <CardHeader>
                  <CardTitle>Créer un code promo</CardTitle>
                  <CardDescription>
                    Créez un nouveau code promotionnel pour vos clients.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit((data) =>
                        createDiscount.mutate(data)
                      )}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="code"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Code promo</FormLabel>
                              <FormControl>
                                <Input placeholder="EX: MUE2026" {...field} />
                              </FormControl>
                              <FormDescription>Le code que le client devra saisir.</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Type de réduction</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Sélectionner le type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="PERCENTAGE">
                                    Pourcentage (%)
                                  </SelectItem>
                                  <SelectItem value="FIXED">
                                    Montant fixe (CHF)
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="value"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Valeur</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="Ex: 10 pour 10%"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="isSingleUse"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  Usage unique
                                </FormLabel>
                                <FormDescription>
                                  Le code ne pourra être utilisé qu'une seule fois
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="isActive"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">Actif</FormLabel>
                                <FormDescription>
                                  Le code peut être utilisé immédiatement
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          type="button"
                          onClick={() => setShowForm(false)}
                        >
                          Annuler
                        </Button>
                        <Button
                          type="submit"
                          disabled={createDiscount.isPending}
                        >
                          {createDiscount.isPending
                            ? "Création..."
                            : "Créer le code"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            )}

            {discounts?.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground border rounded-lg border-dashed">
                Aucun code promo existant.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {discounts?.map((discount: DiscountCode) => (
                  <Card
                    key={discount.id}
                    className={!discount.isActive ? "opacity-60" : ""}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl">
                            {discount.code}
                          </CardTitle>
                          <CardDescription>
                            {discount.type === "PERCENTAGE"
                              ? `-${discount.value}%`
                              : `-${discount.value} CHF`}
                          </CardDescription>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => toggleDiscount.mutate(discount)}
                            disabled={toggleDiscount.isPending}
                            title={
                              discount.isActive
                                ? "Désactiver le code"
                                : "Activer le code"
                            }
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteDiscount.mutate(discount.id)}
                            disabled={deleteDiscount.isPending}
                            data-testid={`button-delete-${discount.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                          {discount.isActive ? (
                            <Badge variant="default">Actif</Badge>
                          ) : (
                            <Badge variant="secondary">Inactif</Badge>
                          )}
                          {discount.isSingleUse && (
                            <Badge variant="outline">Usage unique</Badge>
                          )}
                          {discount.usedBy && (
                            <Badge variant="destructive">Utilisé</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Créé le {new Date(discount.createdAt).toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
