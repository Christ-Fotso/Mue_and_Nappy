import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Truck, Leaf, Sparkles, HeartHandshake } from "lucide-react";
import heroAmbiance from "@assets/hero_split_ambiance.png";
import { useLanguage } from "@/contexts/LanguageContext";

interface HeroProps {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  ctaSecondaryText?: string;
  ctaSecondaryLink?: string;
  backgroundImage?: string;
}

/* ── Scroll reveal hook ─────────────────────────────────── */
function useRevealOnMount(ref: React.RefObject<HTMLElement | null>, delay = 0) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const timer = setTimeout(() => el.classList.add("is-visible"), delay);
    return () => clearTimeout(timer);
  }, [ref, delay]);
}

export default function Hero({
  title,
  subtitle,
  ctaText,
  ctaLink = "/products",
  ctaSecondaryText,
  ctaSecondaryLink = "/about",
}: HeroProps) {
  const { t } = useLanguage();
  
  // Default values using translations if not provided
  const finalTitle = title || t("home.title");
  const finalSubtitle = subtitle || t("home.subtitle");
  const finalCtaText = ctaText || t("home.cta");
  const finalCtaSecondaryText = ctaSecondaryText || t("home.storyLabel");

  const textRef  = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const barRef   = useRef<HTMLElement>(null);

  useRevealOnMount(textRef,  100);
  useRevealOnMount(imageRef, 250);
  useRevealOnMount(barRef,   450);

  const trustItems = [
    {
      icon: Leaf,
      title: t("home.trust1Title"),
      desc: t("home.trust1Desc"),
    },
    {
      icon: Truck,
      title: t("home.trust2Title"),
      desc: t("home.trust2Desc"),
    },
    {
      icon: Sparkles,
      title: t("home.trust3Title"),
      desc: t("home.trust3Desc"),
    },
    {
      icon: HeartHandshake,
      title: t("home.trust4Title"),
      desc: t("home.trust4Desc"),
    },
  ];

  const bullets = [
    t("home.trust1Title"),
    t("home.trust1Desc"), // using similar short texts or we can use specific keys
    "Cruelty-free",
    "Swiss Made" // just hardcode generic or use translated
  ];

  return (
    <>
      {/* ═══════════════════════════════════════════════════
          HERO — Split 2 colonnes
      ═══════════════════════════════════════════════════ */}
      <section
        className="relative w-full overflow-hidden bg-background"
        style={{ minHeight: "calc(100svh - 80px)" }}
        aria-label="Section principale"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100svh-80px)]">

          {/* ── Colonne gauche : Texte ───────────────────── */}
          <div
            ref={textRef}
            className="section-reveal-left flex flex-col justify-center px-8 sm:px-12 lg:px-16 xl:px-24 py-16 lg:py-20 order-2 lg:order-1"
          >
            {/* Eyebrow label */}
            <p className="text-[11px] tracking-editorial uppercase text-primary mb-4 animate-fade-in" style={{ animationDelay: "50ms" }}>
              {t("home.eyebrow")}
            </p>

            {/* Main title */}
            <h1
              className="font-serif font-normal text-foreground mb-5 animate-fade-up leading-[1.05]"
              style={{
                fontSize: "clamp(2.8rem, 6vw, 5.5rem)",
                letterSpacing: "-0.01em",
                animationDelay: "120ms",
              }}
              data-testid="text-hero-title"
            >
              {finalTitle}
            </h1>

            {/* Gold divider */}
            <div
              className="divider-gold mb-6 animate-fade-in"
              style={{ margin: 0, marginBottom: "1.5rem", animationDelay: "200ms" }}
            />

            {/* Subtitle */}
            <p
              className="text-muted-foreground font-light mb-10 animate-fade-up leading-relaxed"
              style={{
                fontSize: "clamp(0.9rem, 1.5vw, 1.1rem)",
                maxWidth: "38ch",
                animationDelay: "240ms",
              }}
              data-testid="text-hero-subtitle"
            >
              {finalSubtitle}
            </p>

            {/* CTA buttons */}
            <div
              className="flex flex-col sm:flex-row items-start gap-3 animate-fade-up"
              style={{ animationDelay: "320ms" }}
            >
              <Link href={ctaLink}>
                <Button
                  size="lg"
                  className="h-12 px-8 text-sm tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 group"
                  data-testid="button-hero-cta"
                >
                  {finalCtaText}
                  <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>

              <Link href={ctaSecondaryLink}>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-8 text-sm tracking-widest uppercase font-light border-foreground/25 text-foreground hover:bg-foreground hover:text-background transition-all duration-300"
                  data-testid="button-hero-secondary"
                >
                  {finalCtaSecondaryText}
                </Button>
              </Link>
            </div>

            {/* Trust bullets */}
            <div
              className="flex flex-wrap gap-x-5 gap-y-1 mt-10 animate-fade-in"
              style={{ animationDelay: "440ms" }}
            >
              {[t("home.trust1Title"), t("home.trust3Title")].map((item) => (
                <span key={item} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* ── Colonne droite : Image ───────────────────── */}
          <div
            ref={imageRef}
            className="section-reveal-right relative order-1 lg:order-2 img-hover-zoom"
            style={{ minHeight: "55vw" }}
          >
            {/* Image principale */}
            <img
              src={heroAmbiance}
              alt="Müe & Nappy"
              className="absolute inset-0 w-full h-full object-cover"
              loading="eager"
              fetchPriority="high"
            />

            {/* Gradient subtil côté gauche pour transition douce */}
            <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background/60 to-transparent pointer-events-none hidden lg:block" />

            {/* Badge flottant */}
            <div className="absolute bottom-8 left-8 bg-background/90 backdrop-blur-sm border border-border rounded-xl px-5 py-4 shadow-lg hidden lg:block">
              <p className="font-serif text-2xl font-semibold text-primary leading-none">100%</p>
              <p className="text-[10px] text-muted-foreground tracking-widest uppercase mt-1">{t("home.badge")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          TRUST BAR — 4 engagements
      ═══════════════════════════════════════════════════ */}
      <section
        ref={barRef}
        className="section-reveal bg-card border-y border-border"
        aria-label="Nos engagements"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
            {trustItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="flex flex-col items-center text-center px-4 py-8 md:py-10 gap-3"
                >
                  <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="font-serif text-sm md:text-base font-semibold text-foreground leading-tight mb-1">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground font-light leading-relaxed hidden md:block">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
