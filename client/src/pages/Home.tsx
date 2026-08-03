import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import Footer from "@/components/Footer";
import SearchDialog from "@/components/SearchDialog";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import type { Product } from "@shared/schema";
import { Leaf, Droplets, Sparkles, Star, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface ProductWithReviews extends Product {
  ratingAverage: number;
  ratingCount: number;
  brandName: string | null;
}

/* ── Testimonials ─────────────────────────────────────── */
const staticTestimonials = [
  {
    id: 1,
    name: "Amina K.",
    location: "Genève, CH",
    rating: 5,
    text: "Le Sérum Nuit a transformé ma peau en quelques semaines. Ma peau est visiblement plus lumineuse et hydratée. Je ne peux plus m'en passer !",
    product: "Sérum Nuit",
    avatar: null,
  },
  {
    id: 2,
    name: "Fatou D.",
    location: "Lausanne, CH",
    rating: 5,
    text: "La Nappy Care Oil est incroyable pour mes cheveux bouclés. Mes boucles sont définies, hydratées et brillantes. Un vrai miracle en flacon !",
    product: "Nappy Care Oil",
    avatar: null,
  },
  {
    id: 3,
    name: "Priya M.",
    location: "Berne, CH",
    rating: 5,
    text: "La crème de visage est légère et absorbe vite. J'ai une peau mixte et c'est parfait. Le résultat est visible dès les premières applications.",
    product: "Crème de visage",
    avatar: null,
  },
];

/* ── Values ───────────────────────────────────────────── */
const brandValues = [
  {
    icon: Leaf,
    title: "Naturel & Clean",
    desc: "Nos formules privilégient les ingrédients d'origine naturelle, sans parabènes ni silicones. La nature au service de votre beauté.",
  },
  {
    icon: Droplets,
    title: "Artisanal & Soigné",
    desc: "Chaque produit est élaboré avec une attention particulière à la qualité. Une approche artisanale qui respecte votre peau.",
  },
  {
    icon: Sparkles,
    title: "Efficace & Prouvé",
    desc: "Des résultats visibles dès les premières utilisations. Nos formules sont testées et appréciées par nos clientes.",
  },
];

/* ── useScrollReveal hook ─────────────────────────────── */
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            // Un-observe après révélation pour économiser les ressources
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    const targets = document.querySelectorAll(
      ".section-reveal, .section-reveal-left, .section-reveal-right"
    );
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const { language, t } = useLanguage();
  const { addToCart } = useCart();

  useScrollReveal();

  const { data: products = [], isLoading } = useQuery<ProductWithReviews[]>({
    queryKey: ["/api/products"],
  });

  const featuredProducts = products.slice(0, 6);

  const prevTestimonial = () =>
    setTestimonialIndex((i) => (i - 1 + staticTestimonials.length) % staticTestimonials.length);
  const nextTestimonial = () =>
    setTestimonialIndex((i) => (i + 1) % staticTestimonials.length);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">

        {/* ── 1. Hero split ────────────────────────────── */}
        <Hero
          title={t("home.title")}
          subtitle={t("home.subtitle")}
          ctaText={t("home.cta")}
          ctaLink="/products"
          ctaSecondaryText="Notre histoire"
          ctaSecondaryLink="/about"
        />

        {/* ── 2. Produits vedette ──────────────────────── */}
        <section id="products" className="section-padding bg-background">
          <div className="container-brand">
            {/* Header section */}
            <div className="section-reveal flex flex-col sm:flex-row items-baseline justify-between mb-10 gap-4">
              <div>
                <p className="text-[11px] tracking-editorial uppercase text-primary mb-2">
                  Notre sélection
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-medium">
                  {t("products.title")}
                </h2>
              </div>
              <Link href="/products">
                <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors shrink-0 group">
                  Tous les produits
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </Link>
            </div>

            {/* Divider */}
            <div className="section-reveal reveal-delay-100 divider-gold mb-10" style={{ margin: "0 0 2.5rem" }} />

            {/* Product grid */}
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 md:gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="bg-muted rounded-xl animate-pulse aspect-square" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 md:gap-6">
                {featuredProducts.map((product, index) => {
                  const titleKey = `title${language.charAt(0).toUpperCase() + language.slice(1)}` as keyof Product;
                  return (
                    <div
                      key={product.id}
                      className="section-reveal"
                      style={{ transitionDelay: `${index * 80}ms` }}
                    >
                      <ProductCard
                        product={product}
                        onAddToCart={() => {
                          addToCart({
                            id: product.id,
                            title: product[titleKey] as string,
                            price: parseFloat(product.price),
                            image: product.imageUrl1,
                          });
                        }}
                        onClick={() => setLocation(`/product/${product.id}`)}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* CTA voir tous */}
            {products.length > 6 && (
              <div className="text-center mt-12 section-reveal">
                <Link href="/products">
                  <Button
                    variant="outline"
                    className="h-11 px-10 text-sm tracking-widest uppercase font-light border-foreground/20 text-foreground hover:bg-foreground hover:text-background transition-all duration-300"
                  >
                    Voir toute la collection
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ── 3. Bannière CTA pleine largeur ──────────── */}
        <section className="section-reveal py-20 md:py-28 cta-banner-gradient relative overflow-hidden" aria-label="Appel à l'action">
          {/* Cercle décoratif */}
          <div
            className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-5"
            style={{ background: "radial-gradient(circle, hsl(38 52% 58%), transparent)" }}
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full opacity-5"
            style={{ background: "radial-gradient(circle, hsl(38 52% 58%), transparent)" }}
            aria-hidden="true"
          />

          <div className="container-brand px-4 sm:px-6 lg:px-8 text-center relative">
            <p className="text-[11px] tracking-editorial uppercase text-primary mb-4">
              Découvrez votre routine
            </p>
            <h2
              className="font-serif font-normal text-white mb-5 leading-tight"
              style={{ fontSize: "clamp(2rem, 5vw, 3.75rem)" }}
            >
              Une beauté pensée pour<br />chaque peau, chaque cheveu
            </h2>
            <div className="divider-gold mb-6" />
            <p className="text-white/60 font-light mb-10 max-w-lg mx-auto text-sm md:text-base leading-relaxed">
              Des formules artisanales développées avec passion pour célébrer la diversité naturelle. Trouvez les soins qui vous ressemblent.
            </p>
            <Link href="/products">
              <Button
                size="lg"
                className="h-12 px-10 text-sm tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 group"
              >
                Explorer la collection
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </section>

        {/* ── 4. Nos Valeurs ─────────────────────────── */}
        <section className="section-padding bg-card border-y border-border" aria-label="Nos valeurs">
          <div className="container-brand">
            <div className="section-reveal text-center mb-12">
              <p className="text-[11px] tracking-editorial uppercase text-primary mb-3">
                Nos engagements
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-medium mb-4">
                Ce en quoi nous croyons
              </h2>
              <div className="divider-gold" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              {brandValues.map((value, index) => {
                const Icon = value.icon;
                return (
                  <div
                    key={index}
                    className="section-reveal text-center"
                    style={{ transitionDelay: `${index * 120}ms` }}
                  >
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
                      <Icon className="w-6 h-6 text-primary" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-serif text-xl md:text-2xl font-semibold mb-3">
                      {value.title}
                    </h3>
                    <p className="text-muted-foreground font-light text-sm leading-relaxed">
                      {value.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 5. Notre Histoire ──────────────────────── */}
        <section className="section-padding bg-background" aria-label="Notre histoire">
          <div className="container-brand">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
              {/* Image */}
              <div className="section-reveal-left relative order-2 md:order-1">
                <div
                  className="aspect-[4/5] rounded-2xl overflow-hidden img-hover-zoom"
                  style={{ background: "linear-gradient(135deg, hsl(38 30% 88%), hsl(157 18% 82%))" }}
                >
                  <img
                    src="/attached_assets/hero_split_ambiance.png"
                    alt="Notre histoire — Müe & Nappy"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                {/* Accent card */}
                <div className="absolute -bottom-5 -right-5 bg-card border border-border rounded-xl p-5 hidden md:block shadow-md">
                  <p className="font-serif text-2xl font-bold text-primary">100%</p>
                  <p className="text-xs text-muted-foreground tracking-widest uppercase mt-1">Naturel & Premium</p>
                </div>
              </div>

              {/* Texte */}
              <div className="section-reveal-right order-1 md:order-2">
                <p className="text-[11px] tracking-editorial uppercase text-primary mb-4">
                  Notre histoire
                </p>
                <h2 className="font-serif text-3xl md:text-5xl font-medium leading-tight mb-6">
                  Une passion pour la beauté naturelle
                </h2>
                <div className="divider-gold mb-6" style={{ margin: 0, marginBottom: "1.5rem" }} />
                <div className="space-y-4 text-muted-foreground font-light text-sm md:text-base leading-relaxed">
                  <p>
                    Müe & Nappy est née d'une conviction profonde : chaque peau, chaque cheveu mérite des soins pensés avec respect et amour. Nous avons créé une gamme qui célèbre la diversité et la beauté naturelle.
                  </p>
                  <p>
                    Nos produits sont formulés avec des ingrédients soigneusement sélectionnés, sans compromis sur la qualité. De l'huile capillaire au sérum de nuit, chaque soin est une invitation au rituel beauté.
                  </p>
                </div>
                <div className="mt-8">
                  <Link href="/about">
                    <Button
                      variant="outline"
                      className="h-11 px-6 text-sm tracking-widest uppercase font-light border-foreground/20 text-foreground hover:bg-foreground hover:text-background transition-all duration-300 group"
                    >
                      En savoir plus
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. Témoignages ─────────────────────────── */}
        <section
          className="section-padding border-y border-border"
          style={{ background: "hsl(20 10% 9%)" }}
          aria-label="Témoignages"
        >
          <div className="container-brand">
            <div className="section-reveal text-center mb-12">
              <p className="text-[11px] tracking-editorial uppercase text-primary mb-3">
                Elles ont essayé
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-medium text-white mb-4">
                Ce que nos clientes disent
              </h2>
              <div className="divider-gold" />
            </div>

            <div className="max-w-2xl mx-auto">
              <div className="section-reveal relative bg-white/5 border border-white/10 rounded-2xl p-8 md:p-12">
                {/* Stars */}
                <div className="flex items-center gap-1 mb-6 justify-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= staticTestimonials[testimonialIndex].rating
                          ? "fill-primary text-primary"
                          : "fill-white/20 text-white/20"
                      }`}
                    />
                  ))}
                </div>

                <blockquote className="font-serif text-lg md:text-2xl font-light text-white/90 leading-relaxed text-center mb-8 italic">
                  "{staticTestimonials[testimonialIndex].text}"
                </blockquote>

                <div className="flex justify-center mb-6">
                  <span className="text-[11px] tracking-widest uppercase text-primary border border-primary/30 px-3 py-1 rounded-full">
                    {staticTestimonials[testimonialIndex].product}
                  </span>
                </div>

                <div className="text-center">
                  <p className="font-semibold text-white text-sm">
                    {staticTestimonials[testimonialIndex].name}
                  </p>
                  <p className="text-white/50 text-xs mt-0.5">
                    {staticTestimonials[testimonialIndex].location}
                  </p>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    onClick={prevTestimonial}
                    className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:border-primary hover:text-primary transition-colors"
                    aria-label="Témoignage précédent"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {staticTestimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setTestimonialIndex(i)}
                      className={`rounded-full transition-all duration-200 ${
                        i === testimonialIndex
                          ? "bg-primary w-5 h-1.5"
                          : "bg-white/30 hover:bg-white/60 w-1.5 h-1.5"
                      }`}
                      aria-label={`Témoignage ${i + 1}`}
                    />
                  ))}

                  <button
                    onClick={nextTestimonial}
                    className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:border-primary hover:text-primary transition-colors"
                    aria-label="Témoignage suivant"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-center mt-8">
                <p className="text-white/50 text-xs mb-4">
                  Vous avez déjà utilisé nos produits ?
                </p>
                <Link href="/testimonials/submit">
                  <Button
                    variant="outline"
                    className="h-10 px-6 text-xs tracking-widest uppercase font-light border-white/20 text-white hover:bg-white/10 hover:border-white/40"
                  >
                    Partagez votre expérience
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── 7. Newsletter ──────────────────────────── */}
        <section className="section-padding bg-primary/5 border-y border-primary/10" aria-label="Newsletter">
          <div className="container-brand">
            <div className="section-reveal max-w-xl mx-auto text-center">
              <p className="text-[11px] tracking-editorial uppercase text-primary mb-3">
                Restez informée
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-medium mb-4">
                Inscrivez-vous à notre newsletter
              </h2>
              <div className="divider-gold mb-6" />
              <p className="text-muted-foreground font-light text-sm mb-8 leading-relaxed">
                Recevez en exclusivité nos nouveautés, conseils beauté et offres spéciales.
              </p>
              <form
                className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto"
                onSubmit={(e) => e.preventDefault()}
              >
                <input
                  type="email"
                  placeholder="votre@email.com"
                  className="flex-1 h-11 px-4 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40 font-light"
                  aria-label="Adresse email"
                />
                <Button
                  type="submit"
                  className="h-11 px-6 text-xs tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 rounded-lg"
                >
                  S'inscrire
                </Button>
              </form>
              <p className="text-xs text-muted-foreground mt-4">
                Pas de spam. Désabonnement en 1 clic.
              </p>
            </div>
          </div>
        </section>

      </main>

      <Footer />

      <SearchDialog
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSearch={(query) => console.log("Search:", query)}
        results={products.slice(0, 3).map((p) => {
          const titleKey = `title${language}` as keyof Product;
          return {
            id: p.id,
            title: p[titleKey] as string,
            price: parseFloat(p.price),
            image: p.imageUrl1,
          };
        })}
        onResultClick={(id) => {
          setLocation(`/product/${id}`);
          setSearchOpen(false);
        }}
      />
    </div>
  );
}
