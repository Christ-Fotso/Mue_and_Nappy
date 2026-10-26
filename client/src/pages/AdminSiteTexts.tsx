import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/contexts/LanguageContext";
import AdminLayout from "@/layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, RotateCcw, FileText, Globe } from "lucide-react";

interface TextDefinition {
  key: string;
  label: string;
  type?: "input" | "textarea";
  defaultFr: string;
  defaultEn: string;
  defaultDe: string;
}

interface SectionDefinition {
  id: string;
  title: string;
  description: string;
  texts: TextDefinition[];
}

interface PageDefinition {
  id: string;
  title: string;
  sections: SectionDefinition[];
}

const editablePages: PageDefinition[] = [
  {
    id: "home",
    title: "Page d'Accueil",
    sections: [
      {
        id: "hero",
        title: "Bannière Principale (Haut de page)",
        description: "Textes d'accroche affichés tout en haut de la page d'accueil.",
        texts: [
          {
            key: "home.eyebrow",
            label: "Surtitre / Accroche",
            type: "input",
            defaultFr: "Beauté naturelle · Suisse",
            defaultEn: "Natural Beauty · Switzerland",
            defaultDe: "Natürliche Schönheit · Schweiz",
          },
          {
            key: "home.title",
            label: "Titre principal",
            type: "input",
            defaultFr: "Nappy & Müe",
            defaultEn: "Nappy & Müe",
            defaultDe: "Nappy & Müe",
          },
          {
            key: "home.subtitle",
            label: "Sous-titre / Description",
            type: "textarea",
            defaultFr: "Découvrez notre collection de produits de beauté premium",
            defaultEn: "Discover our collection of premium beauty products",
            defaultDe: "Entdecken Sie unsere Kollektion von Premium-Schönheitsprodukten",
          },
          {
            key: "home.cta",
            label: "Bouton d'action principal",
            type: "input",
            defaultFr: "Découvrir la collection",
            defaultEn: "Discover the collection",
            defaultDe: "Kollektion entdecken",
          },
        ],
      },
      {
        id: "routine",
        title: "Bannière Routine Beauté",
        description: "Bannière intermédiaire incitant à explorer les soins.",
        texts: [
          {
            key: "home.bannerTitle",
            label: "Titre de la bannière",
            type: "input",
            defaultFr: "Une beauté pensée pour chaque peau, chaque cheveu",
            defaultEn: "Beauty designed for every skin, every hair",
            defaultDe: "Schönheit für jede Haut und jedes Haar",
          },
          {
            key: "home.bannerDesc",
            label: "Description de la bannière",
            type: "textarea",
            defaultFr: "Des formules artisanales développées avec passion pour célébrer la diversité naturelle. Trouvez les soins qui vous ressemblent.",
            defaultEn: "Artisanal formulas developed with passion to celebrate natural diversity. Find the care that suits you.",
            defaultDe: "Handgefertigte Formeln mit Leidenschaft entwickelt, um die natürliche Vielfalt zu feiern.",
          },
          {
            key: "home.exploreCollection",
            label: "Bouton d'exploration",
            type: "input",
            defaultFr: "Explorer la collection",
            defaultEn: "Explore the collection",
            defaultDe: "Kollektion erkunden",
          },
        ],
      },
      {
        id: "commitments",
        title: "Nos Engagements & Valeurs",
        description: "Les 3 piliers de la marque affichés sur l'accueil.",
        texts: [
          {
            key: "home.ourCommitments",
            label: "Surtitre section",
            type: "input",
            defaultFr: "Nos engagements",
            defaultEn: "Our commitments",
            defaultDe: "Unsere Verpflichtungen",
          },
          {
            key: "home.whatWeBelieve",
            label: "Titre principal section",
            type: "input",
            defaultFr: "Ce en quoi nous croyons",
            defaultEn: "What we believe in",
            defaultDe: "Woran wir glauben",
          },
          {
            key: "home.naturalClean",
            label: "Pilier 1 : Titre",
            type: "input",
            defaultFr: "Naturel & Clean",
            defaultEn: "Natural & Clean",
            defaultDe: "Natürlich & Rein",
          },
          {
            key: "home.naturalCleanDesc",
            label: "Pilier 1 : Description",
            type: "textarea",
            defaultFr: "Nos formules privilégient les ingrédients d'origine naturelle, sans parabènes ni silicones. La nature au service de votre beauté.",
            defaultEn: "Our formulas prioritize natural ingredients, free of parabens and silicones.",
            defaultDe: "Unsere Formeln bevorzugen natürliche Inhaltsstoffe ohne Parabene oder Silikone.",
          },
          {
            key: "home.craftCare",
            label: "Pilier 2 : Titre",
            type: "input",
            defaultFr: "Artisanal & Soigné",
            defaultEn: "Artisanal & Handcrafted",
            defaultDe: "Handwerklich & Sorgfältig",
          },
          {
            key: "home.craftCareDesc",
            label: "Pilier 2 : Description",
            type: "textarea",
            defaultFr: "Chaque produit est élaboré avec une attention particulière à la qualité. Une approche artisanale qui respecte votre peau.",
            defaultEn: "Each product is crafted with special care for quality. An artisanal approach respecting your skin.",
            defaultDe: "Jedes Produkt wird mit besonderer Sorgfalt hergestellt. Ein handwerklicher Ansatz für Ihre Haut.",
          },
          {
            key: "home.effectiveProven",
            label: "Pilier 3 : Titre",
            type: "input",
            defaultFr: "Efficace & Prouvé",
            defaultEn: "Effective & Proven",
            defaultDe: "Wirksam & Bewährt",
          },
          {
            key: "home.effectiveProvenDesc",
            label: "Pilier 3 : Description",
            type: "textarea",
            defaultFr: "Des résultats visibles dès les premières utilisations. Nos formules sont testées et appréciées par nos clientes.",
            defaultEn: "Visible results from the first uses. Our formulas are tested and appreciated by our customers.",
            defaultDe: "Sichtbare Ergebnisse ab den ersten Anwendungen. Unsere Formeln werden von unseren Kundinnen geschätzt.",
          },
        ],
      },
      {
        id: "story",
        title: "Notre Histoire (Accueil)",
        description: "Présentation de la marque et de sa fondatrice.",
        texts: [
          {
            key: "home.ourStoryTitle",
            label: "Titre de section",
            type: "input",
            defaultFr: "Notre histoire — Müe & Nappy",
            defaultEn: "Our story — Müe & Nappy",
            defaultDe: "Unsere Geschichte — Müe & Nappy",
          },
          {
            key: "home.ourStorySub",
            label: "Sous-titre",
            type: "input",
            defaultFr: "Une passion pour la beauté naturelle",
            defaultEn: "A passion for natural beauty",
            defaultDe: "Eine Leidenschaft für natürliche Schönheit",
          },
          {
            key: "home.ourStoryText1",
            label: "Premier paragraphe",
            type: "textarea",
            defaultFr: "Müe & Nappy est née d'une conviction profonde : chaque peau, chaque cheveu mérite des soins pensés avec respect et amour. Nous avons créé une gamme qui célèbre la diversité et la beauté naturelle.",
            defaultEn: "Müe & Nappy was born from a deep conviction: every skin and hair type deserves care made with respect and love.",
            defaultDe: "Müe & Nappy entstand aus einer tiefen Überzeugung: Jede Haut und jedes Haar verdient Pflege mit Respekt und Liebe.",
          },
          {
            key: "home.ourStoryText2",
            label: "Deuxième paragraphe",
            type: "textarea",
            defaultFr: "Nos produits sont formulés avec des ingrédients soigneusement sélectionnés, sans compromis sur la qualité. De l'huile capillaire au sérum de nuit, chaque soin est une invitation au rituel beauté.",
            defaultEn: "Our products are formulated with carefully selected ingredients, with no compromise on quality.",
            defaultDe: "Unsere Produkte sind mit sorgfältig ausgewählten Inhaltsstoffen ohne Kompromisse bei der Qualität formuliert.",
          },
          {
            key: "home.learnMore",
            label: "Bouton En savoir plus",
            type: "input",
            defaultFr: "En savoir plus",
            defaultEn: "Learn more",
            defaultDe: "Mehr erfahren",
          },
        ],
      },
      {
        id: "testimonials",
        title: "Témoignages & Avis Clients",
        description: "Titres et invitations pour la section avis.",
        texts: [
          {
            key: "home.testimonialsEyebrow",
            label: "Surtitre",
            type: "input",
            defaultFr: "Elles ont essayé",
            defaultEn: "They tried it",
            defaultDe: "Sie haben es ausprobiert",
          },
          {
            key: "home.testimonialsTitle",
            label: "Titre de section",
            type: "input",
            defaultFr: "Ce que nos clientes disent",
            defaultEn: "What our customers say",
            defaultDe: "Was unsere Kundinnen sagen",
          },
          {
            key: "home.shareExperience",
            label: "Question d'incitation",
            type: "input",
            defaultFr: "Vous avez déjà utilisé nos produits ?",
            defaultEn: "Have you already used our products?",
            defaultDe: "Haben Sie unsere Produkte bereits verwendet?",
          },
          {
            key: "home.shareExperienceBtn",
            label: "Bouton de partage d'avis",
            type: "input",
            defaultFr: "Partagez votre expérience",
            defaultEn: "Share your experience",
            defaultDe: "Teilen Sie Ihre Erfahrung",
          },
        ],
      },
      {
        id: "newsletter",
        title: "Newsletter",
        description: "Bloc d'inscription à la newsletter en bas de l'accueil.",
        texts: [
          {
            key: "home.newsletterEyebrow",
            label: "Surtitre",
            type: "input",
            defaultFr: "Restez informée",
            defaultEn: "Stay tuned",
            defaultDe: "Bleiben Sie informiert",
          },
          {
            key: "home.newsletterTitle",
            label: "Titre",
            type: "input",
            defaultFr: "Inscrivez-vous à notre newsletter",
            defaultEn: "Subscribe to our newsletter",
            defaultDe: "Abonnieren Sie unseren Newsletter",
          },
          {
            key: "home.newsletterDesc",
            label: "Description",
            type: "textarea",
            defaultFr: "Recevez en exclusivité nos nouveautés, conseils beauté et offres spéciales.",
            defaultEn: "Receive exclusive updates, beauty tips and special offers.",
            defaultDe: "Erhalten Sie exklusive Neuigkeiten, Schönheitstipps und Sonderangebote.",
          },
        ],
      },
    ],
  },
  {
    id: "about",
    title: "Page À Propos",
    sections: [
      {
        id: "about-main",
        title: "En-tête & Mission",
        description: "La vision globale et la mission de la marque.",
        texts: [
          {
            key: "about.title",
            label: "Titre de la page",
            type: "input",
            defaultFr: "À Propos de Müe & Nappy",
            defaultEn: "About Müe & Nappy",
            defaultDe: "Über Müe & Nappy",
          },
          {
            key: "about.mission",
            label: "Titre de la Mission",
            type: "input",
            defaultFr: "Notre Mission",
            defaultEn: "Our Mission",
            defaultDe: "Unsere Mission",
          },
          {
            key: "about.missionText",
            label: "Texte de la Mission",
            type: "textarea",
            defaultFr: "Offrir des soins cosmétiques naturels d'exception, conçus avec exigence et passion pour sublimer toutes les beautés, en harmonie avec la nature.",
            defaultEn: "Provide exceptional natural cosmetic care, designed with passion to enhance all beauty types.",
            defaultDe: "Außergewöhnliche Naturkosmetik anbieten, die mit Leidenschaft entwickelt wurde.",
          },
        ],
      },
      {
        id: "about-story",
        title: "Histoire de la Marque",
        description: "Récit complet de la création de la marque.",
        texts: [
          {
            key: "about.story",
            label: "Titre de section Histoire",
            type: "input",
            defaultFr: "Notre Histoire",
            defaultEn: "Our Story",
            defaultDe: "Unsere Geschichte",
          },
          {
            key: "about.storyText",
            label: "Texte complet Histoire",
            type: "textarea",
            defaultFr: "Née d'une volonté d'offrir des soins sains et performants pour les peaux mixtes à foncées et les cheveux texturés, Müe & Nappy allie savoir-faire suisse et bienfaits de la nature.",
            defaultEn: "Born from the desire to offer healthy and high-performance care for diverse skin and textured hair.",
            defaultDe: "Entstanden aus dem Wunsch, gesunde und wirksame Pflege für diverse Hauttypen anzubieten.",
          },
        ],
      },
      {
        id: "about-values",
        title: "Nos 3 Valeurs Clés",
        description: "Les trois cartes de valeurs affichées sur la page À Propos.",
        texts: [
          {
            key: "about.values",
            label: "Titre de la section Valeurs",
            type: "input",
            defaultFr: "Nos Valeurs",
            defaultEn: "Our Values",
            defaultDe: "Unsere Werte",
          },
          {
            key: "about.value1",
            label: "Valeur 1 : Titre",
            type: "input",
            defaultFr: "Naturalité & Pureté",
            defaultEn: "Natural & Pure",
            defaultDe: "Natürlichkeit & Reinheit",
          },
          {
            key: "about.value1Text",
            label: "Valeur 1 : Description",
            type: "textarea",
            defaultFr: "Des ingrédients soigneusement sourcés, sans substances controversées.",
            defaultEn: "Carefully sourced ingredients without controversial substances.",
            defaultDe: "Sorgfältig ausgewählte Inhaltsstoffe ohne umstrittene Substanzen.",
          },
          {
            key: "about.value2",
            label: "Valeur 2 : Titre",
            type: "input",
            defaultFr: "Excellence Suisse",
            defaultEn: "Swiss Excellence",
            defaultDe: "Schweizer Exzellenz",
          },
          {
            key: "about.value2Text",
            label: "Valeur 2 : Description",
            type: "textarea",
            defaultFr: "Formulations et standards de qualité suisses irréprochables.",
            defaultEn: "Swiss formulation and uncompromising quality standards.",
            defaultDe: "Schweizer Rezeptur und einwandfreie Qualitätsstandards.",
          },
          {
            key: "about.value3",
            label: "Valeur 3 : Titre",
            type: "input",
            defaultFr: "Inclusivité",
            defaultEn: "Inclusivity",
            defaultDe: "Inklusivität",
          },
          {
            key: "about.value3Text",
            label: "Valeur 3 : Description",
            type: "textarea",
            defaultFr: "Des soins pensés pour célébrer chaque texture et chaque carnation.",
            defaultEn: "Care designed to celebrate every texture and complexion.",
            defaultDe: "Pflege entwickelt, um jede Textur und jeden Teint zu feiern.",
          },
        ],
      },
    ],
  },
  {
    id: "products",
    title: "Boutique & Produits",
    sections: [
      {
        id: "products-general",
        title: "Titres & Textes Boutique",
        description: "Textes d'en-tête de la page catalogue de produits.",
        texts: [
          {
            key: "products.title",
            label: "Titre de la boutique",
            type: "input",
            defaultFr: "Nos Produits",
            defaultEn: "Our Products",
            defaultDe: "Unsere Produkte",
          },
          {
            key: "products.search",
            label: "Texte indicatif de recherche",
            type: "input",
            defaultFr: "Rechercher des produits...",
            defaultEn: "Search products...",
            defaultDe: "Produkte suchen...",
          },
        ],
      },
    ],
  },
  {
    id: "footer",
    title: "Footer & Général",
    sections: [
      {
        id: "footer-brand",
        title: "Pied de page (Footer)",
        description: "Textes et mentions affichés dans le bas de page sur tout le site.",
        texts: [
          {
            key: "footer.tagline",
            label: "Slogan / Description de marque",
            type: "textarea",
            defaultFr: "Marque suisse spécialisée en soins naturels artisanaux pour peaux foncées, mixtes et cheveux texturés.",
            defaultEn: "Swiss brand specializing in natural artisanal care for textured hair and diverse skins.",
            defaultDe: "Schweizer Marke spezialisiert auf natürliche handgefertigte Pflege für texturiertes Haar.",
          },
        ],
      },
    ],
  },
];

export default function AdminSiteTexts() {
  const { toast } = useToast();
  const { reloadTexts } = useLanguage();
  const [selectedPage, setSelectedPage] = useState("home");
  const [formData, setFormData] = useState<Record<string, { fr: string; en: string; de: string }>>({});
  const [activeLangTab, setActiveLangTab] = useState<"fr" | "en" | "de">("fr");

  // Load existing custom texts from API
  const { data: dbTexts = {}, isLoading } = useQuery<Record<string, { fr?: string; en?: string; de?: string }>>({
    queryKey: ["/api/site-texts"],
  });

  // Initialize formData with DB texts or default fallback
  useEffect(() => {
    const initial: Record<string, { fr: string; en: string; de: string }> = {};
    for (const page of editablePages) {
      for (const section of page.sections) {
        for (const item of section.texts) {
          const dbItem = dbTexts[item.key] || {};
          initial[item.key] = {
            fr: dbItem.fr !== undefined ? dbItem.fr : item.defaultFr,
            en: dbItem.en !== undefined ? dbItem.en : item.defaultEn,
            de: dbItem.de !== undefined ? dbItem.de : item.defaultDe,
          };
        }
      }
    }
    setFormData(initial);
  }, [dbTexts]);

  const saveMutation = useMutation({
    mutationFn: async (items: Array<{ key: string; fr: string; en: string; de: string }>) => {
      await apiRequest("PUT", "/api/admin/site-texts", { items });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/site-texts"] });
      await reloadTexts();
      toast({
        title: "Textes enregistrés avec succès !",
        description: "Vos modifications sont désormais visibles en direct sur le site dans les 3 langues.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Erreur lors de l'enregistrement",
        description: err.message || "Une erreur est survenue.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (key: string, lang: "fr" | "en" | "de", value: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [lang]: value,
      },
    }));
  };

  const handleSaveSection = (section: SectionDefinition) => {
    const itemsToSave = section.texts.map((t) => ({
      key: t.key,
      fr: formData[t.key]?.fr || t.defaultFr,
      en: formData[t.key]?.en || t.defaultEn,
      de: formData[t.key]?.de || t.defaultDe,
    }));
    saveMutation.mutate(itemsToSave);
  };

  const handleSaveAllPage = () => {
    const currentPage = editablePages.find((p) => p.id === selectedPage);
    if (!currentPage) return;

    const itemsToSave: Array<{ key: string; fr: string; en: string; de: string }> = [];
    for (const section of currentPage.sections) {
      for (const t of section.texts) {
        itemsToSave.push({
          key: t.key,
          fr: formData[t.key]?.fr || t.defaultFr,
          en: formData[t.key]?.en || t.defaultEn,
          de: formData[t.key]?.de || t.defaultDe,
        });
      }
    }
    saveMutation.mutate(itemsToSave);
  };

  const handleResetSection = (section: SectionDefinition) => {
    setFormData((prev) => {
      const updated = { ...prev };
      for (const t of section.texts) {
        updated[t.key] = {
          fr: t.defaultFr,
          en: t.defaultEn,
          de: t.defaultDe,
        };
      }
      return updated;
    });
    toast({
      title: "Valeurs réinitialisées",
      description: "Les textes ont été remis aux valeurs par défaut. N'oubliez pas d'enregistrer.",
    });
  };

  const currentPage = editablePages.find((p) => p.id === selectedPage) || editablePages[0];

  return (
    <AdminLayout>
      <div className="space-y-6 pb-12">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <FileText className="w-8 h-8 text-primary" />
              Gestion des Textes du Site
            </h1>
            <p className="text-muted-foreground mt-1">
              Personnalisez les textes de votre boutique dans les 3 langues (Français, Anglais, Allemand).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleSaveAllPage}
              disabled={saveMutation.isPending || isLoading}
              className="gap-2 shadow-sm font-semibold"
            >
              {saveMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Enregistrer toute la page
            </Button>
          </div>
        </div>

        {/* Global Language Selector Tab */}
        <div className="bg-card p-4 rounded-xl border border-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Globe className="w-4 h-4 text-primary" />
            <span>Langue en cours d'édition :</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={activeLangTab === "fr" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveLangTab("fr")}
              className="gap-1.5"
            >
              <span>🇫🇷</span>
              <span>Français</span>
            </Button>
            <Button
              type="button"
              variant={activeLangTab === "en" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveLangTab("en")}
              className="gap-1.5"
            >
              <span>🇬🇧</span>
              <span>English</span>
            </Button>
            <Button
              type="button"
              variant={activeLangTab === "de" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveLangTab("de")}
              className="gap-1.5"
            >
              <span>🇩🇪</span>
              <span>Deutsch</span>
            </Button>
          </div>
        </div>

        {/* Navigation Tabs for Pages */}
        <Tabs value={selectedPage} onValueChange={setSelectedPage} className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full h-auto p-1 bg-muted/60">
            {editablePages.map((page) => (
              <TabsTrigger
                key={page.id}
                value={page.id}
                className="py-2.5 font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                {page.title}
              </TabsTrigger>
            ))}
          </TabsList>

          {editablePages.map((page) => (
            <TabsContent key={page.id} value={page.id} className="space-y-8 mt-6">
              {page.sections.map((section) => (
                <Card key={section.id} className="shadow-sm border-border">
                  <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b bg-muted/20 pb-4">
                    <div>
                      <CardTitle className="text-xl">{section.title}</CardTitle>
                      <CardDescription className="mt-1">{section.description}</CardDescription>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleResetSection(section)}
                        className="text-xs text-muted-foreground gap-1 hover:text-foreground"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Par défaut
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleSaveSection(section)}
                        disabled={saveMutation.isPending}
                        className="gap-1.5 text-xs"
                      >
                        {saveMutation.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        Enregistrer la section
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-6 space-y-6">
                    {section.texts.map((item) => {
                      const currentVal = formData[item.key]?.[activeLangTab] ?? "";
                      const langLabel =
                        activeLangTab === "fr" ? "Français 🇫🇷" : activeLangTab === "en" ? "English 🇬🇧" : "Deutsch 🇩🇪";

                      return (
                        <div key={item.key} className="space-y-2 rounded-lg p-4 bg-background/50 border border-border/60">
                          <div className="flex items-center justify-between">
                            <Label className="font-semibold text-sm text-foreground flex items-center gap-2">
                              <span>{item.label}</span>
                              <span className="text-xs font-normal text-muted-foreground">({langLabel})</span>
                            </Label>
                            <span className="text-[11px] font-mono text-muted-foreground/70">{item.key}</span>
                          </div>

                          {item.type === "textarea" ? (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs text-muted-foreground pb-0.5">
                                <span className="text-[11px] text-primary/80 font-medium">
                                  ✓ Retours à la ligne et tabulations conservés
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-6 px-2 text-[10px] text-muted-foreground hover:text-foreground"
                                    onClick={() => {
                                      handleInputChange(item.key, activeLangTab, currentVal + "\t");
                                    }}
                                  >
                                    ⇥ Tabulation
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-6 px-2 text-[10px] text-primary hover:text-primary/80"
                                    onClick={() => {
                                      const separator = currentVal && !currentVal.endsWith("\n") ? "\n\n" : "";
                                      handleInputChange(item.key, activeLangTab, currentVal + separator + "Conseils d'utilisation :\n\t• ");
                                    }}
                                  >
                                    + Conseils
                                  </Button>
                                </div>
                              </div>
                              <Textarea
                                rows={4}
                                value={currentVal}
                                onChange={(e) => handleInputChange(item.key, activeLangTab, e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Tab") {
                                    e.preventDefault();
                                    const target = e.currentTarget;
                                    const start = target.selectionStart;
                                    const end = target.selectionEnd;
                                    const val = target.value;
                                    const tabChar = "\t";
                                    const nextVal = val.substring(0, start) + tabChar + val.substring(end);
                                    handleInputChange(item.key, activeLangTab, nextVal);
                                    setTimeout(() => {
                                      target.selectionStart = target.selectionEnd = start + tabChar.length;
                                    }, 0);
                                  }
                                }}
                                placeholder={`Texte en ${langLabel}...`}
                                className="bg-card resize-y font-sans [tab-size:4]"
                              />
                            </div>
                          ) : (
                            <Input
                              type="text"
                              value={currentVal}
                              onChange={(e) => handleInputChange(item.key, activeLangTab, e.target.value)}
                              placeholder={`Texte en ${langLabel}...`}
                              className="bg-card"
                            />
                          )}

                          {/* Preview of the other 2 languages at a glance */}
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            {activeLangTab !== "fr" && (
                              <div className="text-[11px] text-muted-foreground truncate bg-muted/40 px-2 py-1 rounded">
                                <span className="font-medium mr-1">FR:</span>
                                <span>{formData[item.key]?.fr || item.defaultFr}</span>
                              </div>
                            )}
                            {activeLangTab !== "en" && (
                              <div className="text-[11px] text-muted-foreground truncate bg-muted/40 px-2 py-1 rounded">
                                <span className="font-medium mr-1">EN:</span>
                                <span>{formData[item.key]?.en || item.defaultEn}</span>
                              </div>
                            )}
                            {activeLangTab !== "de" && (
                              <div className="text-[11px] text-muted-foreground truncate bg-muted/40 px-2 py-1 rounded">
                                <span className="font-medium mr-1">DE:</span>
                                <span>{formData[item.key]?.de || item.defaultDe}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </AdminLayout>
  );
}
