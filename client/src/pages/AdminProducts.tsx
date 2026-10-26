import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Edit, Trash2, Upload, X, ImagePlus, Loader2,
  Package, ChevronDown, ChevronUp, Link as LinkIcon, Copy
} from "lucide-react";
import type { Product, Brand } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminLayout from "@/layouts/AdminLayout";

/* ── Types ────────────────────────────────────────────── */
interface ImageSlot {
  file: File | null;
  preview: string | null;
  url: string;
  uploading: boolean;
}

/* ── Guard admin ──────────────────────────────────────── */
export default function AdminProducts() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user || user.role?.toUpperCase() !== "ADMIN") {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (!user) return null;

  return (
    <AdminLayout>
      <ProductsTab />
    </AdminLayout>
  );
}

/* ══════════════════════════════════════════════════════
   PRODUCTS TAB
══════════════════════════════════════════════════════ */
function ProductsTab() {
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "✓ Produit supprimé" });
    },
    onError: () => {
      toast({ title: "Erreur lors de la suppression", variant: "destructive" });
    },
  });

  const generateToken = useMutation({
    mutationFn: async (productId: string) => {
      const res = await apiRequest("POST", "/api/admin/review-tokens", { productId });
      return await res.json();
    },
    onSuccess: (data) => {
      setGeneratedToken(data.token);
    },
    onError: () => {
      toast({ title: "Erreur lors de la génération du lien", variant: "destructive" });
    }
  });

  const generateGenericToken = useMutation({
    mutationFn: async () => {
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

  return (
    <div className="space-y-6 max-w-5xl">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-widest uppercase text-primary mb-1">Administration</p>
          <h1 className="font-serif text-3xl font-medium">Gestion des Produits</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => generateGenericToken.mutate()}
            disabled={generateGenericToken.isPending}
          >
            <LinkIcon className="w-4 h-4" />
            Lien d'avis générique
          </Button>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-add-product">
                <Plus className="w-4 h-4" />
                Ajouter un produit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
              <ProductForm onSuccess={() => { setIsAddOpen(false); }} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* ── Products list ── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Chargement des produits…
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
          <Package className="w-12 h-12 mb-4 opacity-30" />
          <p className="font-serif text-lg mb-1">Aucun produit pour l'instant</p>
          <p className="text-sm">Cliquez sur "Ajouter un produit" pour commencer.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <Card
              key={product.id}
              className="overflow-hidden border border-border"
              data-testid={`card-admin-product-${product.id}`}
            >
              <CardContent className="p-0">
                {/* Row principale */}
                <div className="flex items-center gap-4 p-4">
                  {/* Miniature */}
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                    {product.imageUrl1 ? (
                      <img
                        src={product.imageUrl1}
                        alt={product.altTextFr}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImagePlus className="w-6 h-6 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-serif font-semibold truncate">{product.titleFr}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">CHF {parseFloat(product.price).toFixed(2)}</span>
                      <span>·</span>
                      <span>Stock : {product.quantityInStock}</span>
                      {(product as any).category && (
                        <>
                          <span>·</span>
                          <span className="text-xs bg-muted px-2 py-0.5 rounded-full uppercase tracking-wider">
                            {(product as any).category}
                          </span>
                        </>
                      )}
                      {product.discountPercentage && product.discountPercentage > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-primary font-medium">-{product.discountPercentage}%</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Expand/collapse */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => setExpandedProduct(expandedProduct === product.id ? null : product.id)}
                    >
                      {expandedProduct === product.id
                        ? <ChevronUp className="w-4 h-4" />
                        : <ChevronDown className="w-4 h-4" />
                      }
                    </Button>

                    {/* Generate Link */}
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8 text-primary"
                      onClick={() => generateToken.mutate(product.id)}
                      title="Générer un lien d'avis unique"
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                    </Button>

                    {/* Edit */}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="w-8 h-8"
                          onClick={() => setEditingProduct(product)}
                          data-testid={`button-edit-${product.id}`}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
                        <ProductForm
                          product={editingProduct}
                          onSuccess={() => setEditingProduct(null)}
                        />
                      </DialogContent>
                    </Dialog>

                    {/* Delete */}
                    <Button
                      variant="destructive"
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => {
                        if (confirm(`Supprimer "${product.titleFr}" ?`)) {
                          deleteProduct.mutate(product.id);
                        }
                      }}
                      data-testid={`button-delete-${product.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Détails dépliables */}
                {expandedProduct === product.id && (
                  <div className="border-t border-border bg-muted/30 px-4 py-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Description (FR)</p>
                      <p className="font-light leading-relaxed">{product.descriptionFr || "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Images</p>
                      <div className="flex gap-2">
                        {product.imageUrl1 && (
                          <img src={product.imageUrl1} alt="Image 1" className="w-20 h-20 object-cover rounded-lg" />
                        )}
                        {product.imageUrl2 && (
                          <img src={product.imageUrl2} alt="Image 2" className="w-20 h-20 object-cover rounded-lg" />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   IMAGE UPLOADER COMPONENT
══════════════════════════════════════════════════════ */
interface ImageUploaderProps {
  label: string;
  slot: ImageSlot;
  fieldName: "image1" | "image2";
  onFileSelected: (fieldName: "image1" | "image2", file: File) => void;
  onRemove: (fieldName: "image1" | "image2") => void;
  required?: boolean;
  testId?: string;
}

function ImageUploader({ label, slot, fieldName, onFileSelected, onRemove, required, testId }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Veuillez sélectionner une image (JPEG, PNG, GIF ou WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("L'image ne doit pas dépasser 5 Mo.");
      return;
    }
    onFileSelected(fieldName, file);
  }, [fieldName, onFileSelected]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Reset input so same file can be re-selected
    e.target.value = "";
  }, [handleFile]);

  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>

      {/* Preview ou zone de drop */}
      {slot.preview ? (
        <div className="relative group rounded-xl overflow-hidden aspect-square bg-muted border border-border">
          <img src={slot.preview} alt="Aperçu" className="w-full h-full object-cover" />
          {/* Overlay avec bouton supprimer */}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-white border-white/50 hover:bg-white/20 text-xs"
              onClick={() => inputRef.current?.click()}
            >
              Changer
            </Button>
            <Button
              type="button"
              size="icon"
              variant="destructive"
              className="w-8 h-8"
              onClick={() => onRemove(fieldName)}
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
          {/* Indicateur upload en cours */}
          {slot.uploading && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          )}
        </div>
      ) : (
        <div
          className={`
            relative rounded-xl border-2 border-dashed aspect-square flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200
            ${isDragging
              ? "border-primary bg-primary/5 scale-[1.02]"
              : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/60"
            }
          `}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          data-testid={testId}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${isDragging ? "bg-primary/15" : "bg-muted"}`}>
            <Upload className={`w-5 h-5 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
          </div>
          <div className="text-center px-4">
            <p className="text-sm font-medium text-foreground">
              {isDragging ? "Déposer ici" : "Cliquer ou glisser-déposer"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">JPEG, PNG, WebP · max 5 Mo</p>
          </div>
        </div>
      )}

      {/* Input caché */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        className="hidden"
        onChange={handleChange}
      />

      {/* URL affichée si upload fait */}
      {slot.url && !slot.preview && (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-muted text-xs text-muted-foreground">
          <span className="truncate flex-1">{slot.url}</span>
          <Button type="button" size="icon" variant="ghost" className="w-5 h-5 shrink-0" onClick={() => onRemove(fieldName)}>
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   PRODUCT FORM
══════════════════════════════════════════════════════ */
const emptySlot = (): ImageSlot => ({ file: null, preview: null, url: "", uploading: false });

function ProductForm({ product, onSuccess }: { product?: Product | null; onSuccess: () => void }) {
  const { toast } = useToast();

  const { data: brands = [] } = useQuery<Brand[]>({
    queryKey: ["/api/brands"],
  });

  const [formData, setFormData] = useState({
    brandId: product?.brandId || "none",
    category: (product as any)?.category || "none",
    titleFr: product?.titleFr || "",
    titleDe: product?.titleDe || "",
    titleEn: product?.titleEn || "",
    descriptionFr: product?.descriptionFr || "",
    descriptionDe: product?.descriptionDe || "",
    descriptionEn: product?.descriptionEn || "",
    price: product?.price || "",
    quantityInStock: product?.quantityInStock ?? 0,
    discountPercentage: product?.discountPercentage ?? 0,
    altTextFr: product?.altTextFr || "",
    altTextDe: product?.altTextDe || "",
    altTextEn: product?.altTextEn || "",
  });

  const [image1, setImage1] = useState<ImageSlot>(() =>
    product?.imageUrl1 ? { ...emptySlot(), url: product.imageUrl1, preview: product.imageUrl1 } : emptySlot()
  );
  const [image2, setImage2] = useState<ImageSlot>(() =>
    product?.imageUrl2 ? { ...emptySlot(), url: product.imageUrl2, preview: product.imageUrl2 } : emptySlot()
  );

  /* ── Upload helper ──────────────────────────────────── */
  const uploadFile = useCallback(async (file: File) => {
    const { getAuthToken } = await import("@/lib/queryClient");
    const token = await getAuthToken();
    const formPayload = new FormData();
    // The backend multer expects the field to be named "image"
    formPayload.append("image", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formPayload,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Erreur d'upload" }));
      throw new Error(err.error || err.message || "Erreur d'upload");
    }
    // The backend returns { url: "/uploads/filename.ext" }
    return res.json() as Promise<{ url: string }>;
  }, []);

  /* ── Sélection d'un fichier ─────────────────────────── */
  const handleFileSelected = useCallback(async (fieldName: "image1" | "image2", file: File) => {
    const preview = URL.createObjectURL(file);
    const setter = fieldName === "image1" ? setImage1 : setImage2;

    setter({ file, preview, url: "", uploading: true });

    try {
      const result = await uploadFile(file);
      const url = result.url || "";
      setter({ file, preview, url, uploading: false });
      toast({ title: `✓ Image ${fieldName === "image1" ? "principale" : "de survol"} uploadée` });
    } catch (err: any) {
      setter(emptySlot());
      toast({ title: "Erreur d'upload", description: err.message, variant: "destructive" });
    }
  }, [uploadFile, toast]);

  /* ── Suppression ────────────────────────────────────── */
  const handleRemove = useCallback((fieldName: "image1" | "image2") => {
    const slot = fieldName === "image1" ? image1 : image2;
    if (slot.preview?.startsWith("blob:")) URL.revokeObjectURL(slot.preview);
    (fieldName === "image1" ? setImage1 : setImage2)(emptySlot());
  }, [image1, image2]);

  /* ── Soumission ─────────────────────────────────────── */
  const mutation = useMutation({
    mutationFn: async () => {
      if (!image1.url) throw new Error("L'image principale est obligatoire.");

      const payload = {
        ...formData,
        brandId: formData.brandId === "none" ? null : formData.brandId,
        category: formData.category === "none" ? null : formData.category,
        imageUrl1: image1.url,
        imageUrl2: image2.url || undefined,
        price: formData.price.toString(),
        quantityInStock: Number(formData.quantityInStock),
        discountPercentage: Number(formData.discountPercentage) || 0,
      };

      const url = product ? `/api/products/${product.id}` : "/api/products";
      const method = product ? "PUT" : "POST";
      await apiRequest(method, url, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: product ? "✓ Produit mis à jour" : "✓ Produit créé" });
      onSuccess();
    },
    onError: (error: any) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    },
  });

  const isUploading = image1.uploading || image2.uploading;

  const field = (key: keyof typeof formData) => ({
    value: formData[key] as string | number,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFormData((prev) => ({ ...prev, [key]: e.target.value })),
  });

  const handleKeyDownTab = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    key: "descriptionFr" | "descriptionDe" | "descriptionEn"
  ) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const val = target.value;
      const tabChar = "\t";
      const nextVal = val.substring(0, start) + tabChar + val.substring(end);
      setFormData((prev) => ({ ...prev, [key]: nextVal }));
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + tabChar.length;
      }, 0);
    }
  };

  const insertTextAtEnd = (
    key: "descriptionFr" | "descriptionDe" | "descriptionEn",
    textToInsert: string
  ) => {
    setFormData((prev) => {
      const current = (prev[key] as string) || "";
      const separator = current && !current.endsWith("\n") ? "\n\n" : "";
      return {
        ...prev,
        [key]: current + separator + textToInsert,
      };
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-serif text-2xl" data-testid="text-product-form-title">
          {product ? "Modifier le produit" : "Ajouter un produit"}
        </DialogTitle>
        <DialogDescription>
          Remplissez les informations ci-dessous. L'image principale est obligatoire.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}
        className="space-y-8 mt-4"
      >
        {/* ── Section images ──────────────────────────── */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            📷 Photos du produit
          </h3>
          <div className="grid grid-cols-2 gap-6">
            <ImageUploader
              label="Image principale"
              slot={image1}
              fieldName="image1"
              onFileSelected={handleFileSelected}
              onRemove={handleRemove}
              required
              testId="upload-image1"
            />
            <ImageUploader
              label="Image de survol (optionnel)"
              slot={image2}
              fieldName="image2"
              onFileSelected={handleFileSelected}
              onRemove={handleRemove}
              testId="upload-image2"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            💡 L'image de survol s'affiche quand le client passe la souris sur la carte produit.
          </p>
        </div>

        {/* ── Marque & Catégorie ─────────────────────────────────── */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            🏷️ Classification
          </h3>
          <div className="grid grid-cols-2 gap-6 max-w-2xl">
            <div className="space-y-2">
              <Label>Marque</Label>
              <Select
                value={formData.brandId}
                onValueChange={(val) => setFormData({ ...formData, brandId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aucune marque sélectionnée" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucune marque</SelectItem>
                  {brands.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Gamme / Catégorie</Label>
              <Select
                value={formData.category}
                onValueChange={(val) => setFormData({ ...formData, category: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aucune catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucune</SelectItem>
                  <SelectItem value="CORPS">Soins Corporels</SelectItem>
                  <SelectItem value="CHEVEUX">Soins Capillaires</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* ── Titres ─────────────────────────────────── */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            📝 Nom du produit
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="titleFr">Français <span className="text-destructive">*</span></Label>
              <Input id="titleFr" {...field("titleFr")} required placeholder="ex: Sérum Nuit" data-testid="input-title-fr" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="titleDe">Allemand</Label>
              <Input id="titleDe" {...field("titleDe")} placeholder="ex: Nachtserum" data-testid="input-title-de" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="titleEn">Anglais</Label>
              <Input id="titleEn" {...field("titleEn")} placeholder="ex: Night Serum" data-testid="input-title-en" />
            </div>
          </div>
        </div>

        {/* ── Descriptions ────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              📄 Description du produit
            </h3>
            <span className="text-xs text-primary/80 font-medium">
              ✓ Retours à la ligne et tabulations conservés
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Vous pouvez faire des retours à la ligne (Entrée) et des tabulations (touche Tab) pour aérer la description ou créer une section Conseils d'utilisation.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Français */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="descFr">Français <span className="text-destructive">*</span></Label>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
                    onClick={() => insertTextAtEnd("descriptionFr", "\t")}
                  >
                    ⇥ Tab
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-[10px] text-primary hover:text-primary/80"
                    onClick={() => insertTextAtEnd("descriptionFr", "Conseils d'utilisation :\n\t• ")}
                  >
                    + Conseils
                  </Button>
                </div>
              </div>
              <Textarea
                id="descFr"
                {...field("descriptionFr")}
                onKeyDown={(e) => handleKeyDownTab(e, "descriptionFr")}
                required
                rows={7}
                placeholder={"Description du produit…\n\nConseils d'utilisation :\n\t• Appliquer matin et soir"}
                className="font-sans [tab-size:4] resize-y"
                data-testid="input-desc-fr"
              />
            </div>

            {/* Allemand */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="descDe">Allemand</Label>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
                    onClick={() => insertTextAtEnd("descriptionDe", "\t")}
                  >
                    ⇥ Tab
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-[10px] text-primary hover:text-primary/80"
                    onClick={() => insertTextAtEnd("descriptionDe", "Anwendungshinweise :\n\t• ")}
                  >
                    + Tipps
                  </Button>
                </div>
              </div>
              <Textarea
                id="descDe"
                {...field("descriptionDe")}
                onKeyDown={(e) => handleKeyDownTab(e, "descriptionDe")}
                rows={7}
                placeholder="Produktbeschreibung…"
                className="font-sans [tab-size:4] resize-y"
                data-testid="input-desc-de"
              />
            </div>

            {/* Anglais */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="descEn">Anglais</Label>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
                    onClick={() => insertTextAtEnd("descriptionEn", "\t")}
                  >
                    ⇥ Tab
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-[10px] text-primary hover:text-primary/80"
                    onClick={() => insertTextAtEnd("descriptionEn", "How to use :\n\t• ")}
                  >
                    + Tips
                  </Button>
                </div>
              </div>
              <Textarea
                id="descEn"
                {...field("descriptionEn")}
                onKeyDown={(e) => handleKeyDownTab(e, "descriptionEn")}
                rows={7}
                placeholder="Product description…"
                className="font-sans [tab-size:4] resize-y"
                data-testid="input-desc-en"
              />
            </div>
          </div>
        </div>

        {/* ── Prix & Stock ─────────────────────────────── */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            💰 Prix & Stock
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Prix (CHF) <span className="text-destructive">*</span></Label>
              <Input id="price" type="number" step="0.01" min="0" {...field("price")} required placeholder="0.00" data-testid="input-price" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Quantité en stock <span className="text-destructive">*</span></Label>
              <Input id="stock" type="number" min="0" {...field("quantityInStock")} required data-testid="input-stock" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount">Remise (%)</Label>
              <Input id="discount" type="number" min="0" max="100" {...field("discountPercentage")} placeholder="0" />
            </div>
          </div>
        </div>

        {/* ── Textes alternatifs (SEO & Accessibilité) ── */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            ♿ Texte alternatif (accessibilité)
          </h3>
          <p className="text-xs text-muted-foreground mb-4">Description courte des photos pour les lecteurs d'écran et le SEO.</p>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="altFr">Français</Label>
              <Input id="altFr" {...field("altTextFr")} placeholder="Photo du Sérum Nuit" data-testid="input-alt-fr" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="altDe">Allemand</Label>
              <Input id="altDe" {...field("altTextDe")} placeholder="Foto des Nachtserums" data-testid="input-alt-de" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="altEn">Anglais</Label>
              <Input id="altEn" {...field("altTextEn")} placeholder="Night Serum photo" data-testid="input-alt-en" />
            </div>
          </div>
        </div>

        {/* ── Submit ───────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
          <p className="text-xs text-muted-foreground flex-1">
            {isUploading && (
              <span className="flex items-center gap-1.5 text-primary">
                <Loader2 className="w-3 h-3 animate-spin" />
                Upload en cours…
              </span>
            )}
          </p>
          <Button
            type="submit"
            disabled={mutation.isPending || isUploading}
            className="min-w-32"
            data-testid="button-save-product"
          >
            {mutation.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Enregistrement…</>
            ) : (
              product ? "Mettre à jour" : "Créer le produit"
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
