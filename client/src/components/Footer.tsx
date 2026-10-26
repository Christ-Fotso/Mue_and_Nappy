import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { Instagram, Mail, MapPin, Facebook } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();

  const boutiqueLinks = [
    { href: "/products", label: t("footer.allProducts") },
    { href: "/products?cat=visage", label: t("footer.faceCare") },
    { href: "/products?cat=cheveux", label: t("footer.hairCare") },
    { href: "/products?cat=serums", label: t("footer.serumsOils") },
    { href: "/products?cat=corps", label: t("footer.bodyCare") },
  ];

  const supportLinks = [
    { href: "/support", label: t("footer.faq") },
    { href: "/my-orders", label: t("footer.trackOrder") },
    { href: "/support#livraison", label: t("footer.shipping") },
    { href: "/support#retours", label: t("footer.returns") },
    { href: "/about", label: t("footer.about") },
  ];

  const legalLinks = [
    { href: "/legal", label: t("footer.legalNotice") },
    { href: "/legal#cgv", label: t("footer.cgv") },
    { href: "/legal#confidentialite", label: t("footer.privacy") },
    { href: "/legal#cookies", label: t("footer.cookies") },
  ];

  return (
    <footer className="bg-background border-t border-border" aria-label="Pied de page">

      {/* ── Main footer grid ─────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">

          {/* Col 1 — Brand + socials */}
          <div className="col-span-2 md:col-span-1 pr-4">
            {/* Logo */}
            <div className="mb-5">
              <p className="text-[9px] tracking-[0.4em] uppercase text-muted-foreground mb-1">Müe &amp; Nappy</p>
              <h3 className="font-serif text-2xl font-medium text-foreground leading-tight">Beauty Shop</h3>
              <div className="mt-3 h-[1.5px] bg-gradient-to-r from-primary/80 to-transparent" style={{ width: "48px" }} />
            </div>

            <p className="text-muted-foreground text-sm font-light leading-relaxed mb-6 whitespace-pre-wrap [tab-size:4]">
              {t("footer.tagline")}
            </p>

            {/* Socials */}
            <div className="flex items-center gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="mailto:contact@muenappy.com"
                className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2 — Boutique */}
          <div>
            <h4 className="text-[10px] tracking-[0.3em] uppercase text-foreground font-semibold mb-5">
              {t("footer.shop")}
            </h4>
            <nav className="flex flex-col gap-3">
              {boutiqueLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <span className="text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer font-light">
                    {link.label}
                  </span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Col 3 — Support */}
          <div>
            <h4 className="text-[10px] tracking-[0.3em] uppercase text-foreground font-semibold mb-5">
              {t("footer.support")}
            </h4>
            <nav className="flex flex-col gap-3">
              {supportLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <span className="text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer font-light">
                    {link.label}
                  </span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Col 4 — Légal + Contact */}
          <div>
            <h4 className="text-[10px] tracking-[0.3em] uppercase text-foreground font-semibold mb-5">
              {t("footer.legal")}
            </h4>
            <nav className="flex flex-col gap-3 mb-8">
              {legalLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <span className="text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer font-light">
                    {link.label}
                  </span>
                </Link>
              ))}
            </nav>

            {/* Contact rapide */}
            <h4 className="text-[10px] tracking-[0.3em] uppercase text-foreground font-semibold mb-4">
              {t("footer.contact")}
            </h4>
            <div className="flex flex-col gap-2.5">
              <a
                href="mailto:contact@muenappy.com"
                className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="text-sm font-light">contact@muenappy.com</span>
              </a>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="text-sm font-light">{t("footer.switzerland")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ───────────────────────────────────── */}
      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs font-light" data-testid="text-copyright">
            © {currentYear} Müe &amp; Nappy. {t("footer.copyright")}
          </p>

          {/* Moyens de paiement */}
          <div className="flex items-center gap-2 text-muted-foreground/60 text-[10px] tracking-wider uppercase">
            <span>Visa</span>
            <span>·</span>
            <span>Mastercard</span>
            <span>·</span>
            <span>Twint</span>
            <span>·</span>
            <span>PayPal</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
