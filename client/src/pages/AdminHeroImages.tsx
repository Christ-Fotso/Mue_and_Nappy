import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/contexts/LanguageContext";
import AdminLayout from "@/layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, ImagePlus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { HeroImage } from "@shared/schema";

export default function AdminHeroImages() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [orderIndex, setOrderIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("HERO");

  const { data: images = [], isLoading } = useQuery<HeroImage[]>({
    queryKey: ["/api/hero-images"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch("/api/hero-images", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Erreur lors de l'upload");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      toast({ title: "Image ajoutée avec succès" });
      setSelectedFile(null);
      setTitle("");
      setOrderIndex(0);
    },
    onError: (error: Error) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/hero-images/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      toast({ title: "Image supprimée" });
    },
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("title", title);
    formData.append("isActive", isActive.toString());
    formData.append("orderIndex", orderIndex.toString());
    formData.append("section", activeTab);

    uploadMutation.mutate(formData);
  };

  const currentSectionImages = images.filter(img => (img.section || "HERO") === activeTab);

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-medium mb-2">Images du Carrousel</h1>
          <p className="text-muted-foreground">Gérez les images défilantes de la page d'accueil par section.</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="HERO">Carrousel Principal</TabsTrigger>
            <TabsTrigger value="STORY">Carrousel Notre Histoire</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-8 mt-6">
            {/* Upload Form */}
            <div className="bg-card border border-border p-6 rounded-lg">
              <h2 className="text-lg font-medium mb-4">
                Ajouter une image au carrousel {activeTab === "HERO" ? "Principal" : "Notre Histoire"}
              </h2>
              <form onSubmit={handleUpload} className="space-y-4 max-w-xl">
                <div className="space-y-2">
                  <Label>Image (JPG, PNG)</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Titre (optionnel)</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="ex: Promotion de Noël"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Ordre d'affichage</Label>
                    <Input
                      type="number"
                      value={orderIndex}
                      onChange={(e) => setOrderIndex(parseInt(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2 flex flex-col justify-end">
                    <div className="flex items-center space-x-2 h-10">
                      <Switch
                        checked={isActive}
                        onCheckedChange={setIsActive}
                        id="active"
                      />
                      <Label htmlFor="active">Image active</Label>
                    </div>
                  </div>
                </div>

                <Button type="submit" disabled={!selectedFile || uploadMutation.isPending}>
                  {uploadMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <ImagePlus className="mr-2 h-4 w-4" />
                  Ajouter au carrousel
                </Button>
              </form>
            </div>

            {/* Images List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                <div className="col-span-full flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : currentSectionImages.length === 0 ? (
                <div className="col-span-full text-center py-12 bg-muted/30 rounded-lg border border-dashed">
                  <p className="text-muted-foreground">Aucune image configurée pour cette section. L'image par défaut sera affichée.</p>
                </div>
              ) : (
                currentSectionImages.map((img) => (
                  <div key={img.id} className="relative group rounded-lg border bg-card overflow-hidden">
                    <div className="aspect-video relative">
                      <img
                        src={img.imageUrl}
                        alt={img.title || "Hero"}
                        className="w-full h-full object-cover"
                      />
                      {!img.isActive && (
                        <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center">
                          <span className="bg-background px-3 py-1 rounded-full text-sm font-medium">Inactif</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{img.title || "Sans titre"}</p>
                        <p className="text-xs text-muted-foreground">Ordre: {img.orderIndex}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          if (confirm("Supprimer cette image ?")) {
                            deleteMutation.mutate(img.id);
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
