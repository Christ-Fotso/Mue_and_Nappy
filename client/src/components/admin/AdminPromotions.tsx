import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2 } from "lucide-react";

const createPromoSchema = z.object({
  title: z.string().min(2, "Le titre est requis"),
  bannerText: z.string().min(2, "Le texte de la bannière est requis"),
  type: z.enum(["PERCENTAGE", "FIXED"]),
  value: z.coerce.number().positive("La valeur doit être positive"),
  applicableTo: z.enum(["ALL", "BRAND"]),
  applicableBrandId: z.string().optional(),
  isActive: z.boolean().default(false),
});

type CreatePromoForm = z.infer<typeof createPromoSchema>;

export default function AdminPromotions() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);

  const { data: promotions = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/promotions"],
  });

  const { data: brands = [] } = useQuery<any[]>({
    queryKey: ["/api/brands"],
  });

  const form = useForm<CreatePromoForm>({
    resolver: zodResolver(createPromoSchema),
    defaultValues: {
      title: "",
      bannerText: "✨ -15% sur tout le site ! ✨",
      type: "PERCENTAGE",
      value: 10,
      applicableTo: "ALL",
      applicableBrandId: undefined,
      isActive: true,
    },
  });

  const createPromotion = useMutation({
    mutationFn: async (data: CreatePromoForm) => {
      // Validate brand if applicableTo is BRAND
      if (data.applicableTo === "BRAND" && !data.applicableBrandId) {
        throw new Error("Veuillez sélectionner une gamme");
      }
      const res = await apiRequest("POST", "/api/admin/promotions", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/promotions/active"] });
      toast({ title: "Promotion créée avec succès" });
      setShowForm(false);
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur lors de la création",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const togglePromotion = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/admin/promotions/${id}/toggle`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/promotions/active"] });
      toast({ title: "Statut mis à jour" });
    },
  });

  const deletePromotion = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/promotions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/promotions/active"] });
      toast({ title: "Promotion supprimée" });
    },
  });

  if (isLoading) return <div>Chargement...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Promotions Globales (Sans code)</h2>
          <p className="text-muted-foreground">
            Ces promotions s'appliquent automatiquement dans le panier et affichent une bannière dorée en haut du site.
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle Promotion
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Créer une promotion globale</CardTitle>
            <CardDescription>
              La réduction s'appliquera automatiquement au panier selon les conditions choisies.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createPromotion.mutate(data))} className="space-y-4">
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom de la promotion (Pour vous)</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Soldes d'été" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bannerText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Texte de la bannière dorée</FormLabel>
                      <FormControl>
                        <Input placeholder="✨ -15% sur tout le site ! ✨" {...field} />
                      </FormControl>
                      <FormDescription>Ce texte s'affichera tout en haut du site pour avertir les visiteurs.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type de réduction</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="PERCENTAGE">Pourcentage (%)</SelectItem>
                            <SelectItem value="FIXED">Montant fixe (CHF)</SelectItem>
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
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="applicableTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>S'applique sur</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ALL">Tout le site</SelectItem>
                            <SelectItem value="BRAND">Une gamme spécifique</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {form.watch("applicableTo") === "BRAND" && (
                    <FormField
                      control={form.control}
                      name="applicableBrandId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sélectionner la gamme</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Choisir une gamme" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {brands?.map((brand: any) => (
                                <SelectItem key={brand.id} value={brand.id}>
                                  {brand.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>

                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Activer immédiatement</FormLabel>
                        <FormDescription>
                          Si activé, cette promotion remplacera l'ancienne et s'affichera directement sur le site.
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

                <div className="flex justify-end gap-2">
                  <Button variant="outline" type="button" onClick={() => setShowForm(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={createPromotion.isPending}>
                    {createPromotion.isPending ? "Création..." : "Créer la promotion"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {promotions?.map((promo: any) => (
          <Card key={promo.id} className={promo.isActive ? "border-amber-400 border-2" : ""}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{promo.title}</CardTitle>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => deletePromotion.mutate(promo.id)}
                  disabled={deletePromotion.isPending}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
              <CardDescription>
                {promo.type === "PERCENTAGE" ? `-${promo.value}%` : `-${promo.value} CHF`}
                {promo.applicableTo === "ALL" ? " sur tout le site" : " sur une gamme"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm bg-muted p-2 rounded italic">
                  "{promo.bannerText}"
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-sm font-medium">Statut :</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={promo.isActive ? "default" : "secondary"}>
                      {promo.isActive ? "Active (En ligne)" : "Inactif"}
                    </Badge>
                    <Switch 
                      checked={promo.isActive} 
                      onCheckedChange={() => togglePromotion.mutate(promo.id)} 
                      disabled={togglePromotion.isPending}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {promotions?.length === 0 && !showForm && (
          <div className="col-span-full text-center py-12 text-muted-foreground border rounded-lg border-dashed">
            Aucune promotion globale pour le moment.
          </div>
        )}
      </div>
    </div>
  );
}
