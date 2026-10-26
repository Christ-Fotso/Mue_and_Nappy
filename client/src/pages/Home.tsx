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
import type { Product, HeroImage } from "@shared/schema";
import { Leaf, Droplets, Sparkles, Star, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface ProductWithReviews extends Product {
  averageRating: number | string;
  reviewCount: number;
  brandName: string | null;
}

/* ── Testimonials ─────────────────────────────────────── */
// Testimonials are now fetched dynamically from /api/reviews/recent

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
function useScrollReveal(dependencies: any[] = []) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    const targets = document.querySelectorAll(
      ".section-reveal, .section-reveal-left, .section-reveal-right"
    );
    targets.forEach((el) => {
      // Don't re-observe elements that are already visible
      if (!el.classList.contains("is-visible")) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, dependencies);
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [storyImageIndex, setStoryImageIndex] = useState(0);
  const { data: recentReviews = [] } = useQuery<any[]>({ queryKey: ["/api/reviews/recent"] });
  const { data: heroImages = [] } = useQuery<HeroImage[]>({ queryKey: ["/api/hero-images"] });
  const { language, t } = useLanguage();
  const { addToCart } = useCart();

  const { data: products = [], isLoading } = useQuery<ProductWithReviews[]>({
    queryKey: ["/api/products"],
  });

  const activeStoryImages = heroImages.filter(img => img.isActive && img.section === "STORY");

  useEffect(() => {
    if (activeStoryImages.length <= 1) return;
    const interval = setInterval(() => {
      setStoryImageIndex((prev) => (prev + 1) % activeStoryImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeStoryImages.length]);

  useScrollReveal([products.length]);

  const featuredProducts = products.slice(0, 6);

  const prevTestimonial = () => {
    if (recentReviews.length === 0) return;
    setTestimonialIndex((i) => (i - 1 + recentReviews.length) % recentReviews.length);
  };
  const nextTestimonial = () => {
    if (recentReviews.length === 0) return;
    setTestimonialIndex((i) => (i + 1) % recentReviews.length);
  };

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
          ctaSecondaryText={t("home.learnMore")}
          ctaSecondaryLink="/about"
        />

        {/* ── 2. Produits vedette ──────────────────────── */}
        <section id="products" className="section-padding bg-background">
          <div className="container-brand">
            {/* Header section */}
            <div className="section-reveal flex flex-col sm:flex-row items-baseline justify-between mb-10 gap-4">
              <div>
                <p className="text-[11px] tracking-editorial uppercase text-primary mb-2">
                  {t("home.ourSelection")}
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-medium">
                  {t("products.title")}
                </h2>
              </div>
              <Link href="/products">
                <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors shrink-0 group">
                  {t("home.allProducts")}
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
                    {t("home.viewAll")}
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
              {t("home.discoverRoutine")}
            </p>
            <h2
              className="font-serif font-normal text-white mb-5 leading-tight"
              style={{ fontSize: "clamp(2rem, 5vw, 3.75rem)" }}
            >
              {t("home.bannerTitle")}
            </h2>
            <div className="divider-gold mb-6" />
            <p className="text-white/60 font-light mb-10 max-w-lg mx-auto text-sm md:text-base leading-relaxed whitespace-pre-wrap [tab-size:4]">
              {t("home.bannerDesc")}
            </p>
            <Link href="/products">
              <Button
                size="lg"
                className="h-12 px-10 text-sm tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 group"
              >
                {t("home.exploreCollection")}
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
                {t("home.ourCommitments")}
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-medium mb-4">
                {t("home.whatWeBelieve")}
              </h2>
              <div className="divider-gold" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              {[
                { icon: Leaf, title: t("home.naturalClean"), desc: t("home.naturalCleanDesc") },
                { icon: Droplets, title: t("home.craftCare"), desc: t("home.craftCareDesc") },
                { icon: Sparkles, title: t("home.effectiveProven"), desc: t("home.effectiveProvenDesc") },
              ].map((value, index) => {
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
                    <p className="text-muted-foreground font-light text-sm leading-relaxed whitespace-pre-wrap [tab-size:4]">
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
                  className="aspect-[4/5] rounded-2xl overflow-hidden img-hover-zoom relative"
                  style={{ background: "linear-gradient(135deg, hsl(38 30% 88%), hsl(157 18% 82%))" }}
                >
                  {activeStoryImages.length > 0 ? (
                    activeStoryImages.map((img, index) => (
                      <img
                        key={img.id}
                        src={img.imageUrl}
                        alt={img.title || "Notre histoire — Müe & Nappy"}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                          index === storyImageIndex ? "opacity-100" : "opacity-0"
                        }`}
                        loading={index === 0 ? "lazy" : undefined}
                      />
                    ))
                  ) : (
                    <img
                      src="/hero_split_ambiance.png"
                      alt="Notre histoire — Müe & Nappy"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  )}
                </div>
                {/* Accent card */}
                <div className="absolute -bottom-5 -right-5 bg-card border border-border rounded-xl p-5 hidden md:block shadow-md">
                  <p className="font-serif text-2xl font-bold text-primary">100%</p>
                  <p className="text-xs text-muted-foreground tracking-widest uppercase mt-1">{t("home.naturalPremium")}</p>
                </div>
              </div>

              {/* Texte */}
              <div className="section-reveal-right order-1 md:order-2">
                <p className="text-[11px] tracking-editorial uppercase text-primary mb-4">
                  {t("home.ourStoryTitle")}
                </p>
                <h2 className="font-serif text-3xl md:text-5xl font-medium leading-tight mb-6">
                  {t("home.ourStorySub")}
                </h2>
                <div className="divider-gold mb-6" style={{ margin: 0, marginBottom: "1.5rem" }} />
                <div className="space-y-4 text-muted-foreground font-light text-sm md:text-base leading-relaxed">
                  <p className="whitespace-pre-wrap [tab-size:4]">{t("home.ourStoryText1")}</p>
                  <p className="whitespace-pre-wrap [tab-size:4]">{t("home.ourStoryText2")}</p>
                </div>
                <div className="mt-8">
                  <Link href="/about">
                    <Button
                      variant="outline"
                      className="h-11 px-6 text-sm tracking-widest uppercase font-light border-foreground/20 text-foreground hover:bg-foreground hover:text-background transition-all duration-300 group"
                    >
                      {t("home.learnMore")}
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. Témoignages ─────────────────────────── */}
        {recentReviews.length > 0 && (
        <section
          className="section-padding border-y border-border"
          style={{ background: "hsl(20 10% 9%)" }}
          aria-label="Témoignages"
        >
          <div className="container-brand">
            <div className="section-reveal text-center mb-12">
              <p className="text-[11px] tracking-editorial uppercase text-primary mb-3">
                {t("home.testimonialsEyebrow")}
              </p>
              <h2 className="font-serif text-3xl md:text-5xl font-medium text-white mb-4">
                {t("home.testimonialsTitle")}
              </h2>
              <div className="divider-gold" />
            </div>

            <div className="max-w-6xl mx-auto">
              <div className="flex flex-wrap justify-center gap-6 items-stretch">
                {(recentReviews.length > 3 
                  ? [0, 1, 2].map(offset => recentReviews[(testimonialIndex + offset) % recentReviews.length])
                  : recentReviews
                ).map((review, idx) => (
                  <div key={idx} className="w-full md:w-[calc(33.333%-1rem)] max-w-md section-reveal relative bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 flex flex-col">
                    {/* Stars */}
                    <div className="flex items-center gap-1 mb-6 justify-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= (review?.rating || 5)
                              ? "fill-primary text-primary"
                              : "fill-white/20 text-white/20"
                          }`}
                        />
                      ))}
                    </div>

                    <blockquote className="font-serif text-base md:text-lg font-light text-white/90 leading-relaxed text-center mb-8 italic flex-1 flex items-center justify-center">
                      "{review?.comment || ""}"
                    </blockquote>

                    <div className="flex justify-center mb-6">
                      <span className="text-[10px] md:text-[11px] tracking-widest uppercase text-primary border border-primary/30 px-3 py-1 rounded-full text-center">
                        {review?.productTitleFr || ""}
                      </span>
                    </div>

                    <div className="text-center mt-auto">
                      <p className="font-semibold text-white text-sm">
                        {review?.pseudonym || review?.userName || "Client Anonyme"}
                      </p>
                      <p className="text-white/50 text-xs mt-0.5">
                        Client(e) Vérifié(e)
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {recentReviews.length > 3 && (
                <div className="flex items-center justify-center gap-3 mt-10">
                  <button
                    onClick={prevTestimonial}
                    className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/70 hover:border-primary hover:text-primary transition-colors"
                    aria-label="Témoignages précédents"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {recentReviews.map((_, i) => (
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
                    aria-label="Témoignages suivants"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="text-center mt-8">
                <p className="text-white/50 text-xs mb-4">
                  {t("home.shareExperience")}
                </p>
                <Link href="/laisser-un-avis">
                  <Button
                    variant="outline"
                    className="h-10 px-6 text-xs tracking-widest uppercase font-light border-white/20 text-white hover:bg-white/10 hover:border-white/40"
                  >
                    {t("home.shareExperienceBtn")}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ── 7. Newsletter ──────────────────────────── */}
        <section className="section-padding bg-primary/5 border-y border-primary/10" aria-label="Newsletter">
          <div className="container-brand">
            <div className="section-reveal max-w-xl mx-auto text-center">
              <p className="text-[11px] tracking-editorial uppercase text-primary mb-3">
                {t("home.newsletterEyebrow")}
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-medium mb-4">
                {t("home.newsletterTitle")}
              </h2>
              <p className="text-muted-foreground font-light text-sm mb-8 leading-relaxed whitespace-pre-wrap [tab-size:4]">
                {t("home.newsletterDesc")}
              </p>
              <form onSubmit={(e) => e.preventDefault()} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder={t("home.emailPlaceholder")}
                  className="flex-1 h-12 px-5 rounded-lg border border-border bg-background text-foreground text-sm font-light focus:outline-none focus:border-primary"
                  required
                />
                <Button type="submit" className="h-12 px-8 text-xs tracking-widest uppercase font-light bg-primary text-primary-foreground hover:bg-primary/90">
                  {t("home.subscribe")}
                </Button>
              </form>
              <p className="text-[11px] text-muted-foreground font-light mt-3">
                {t("home.noSpam")}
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
