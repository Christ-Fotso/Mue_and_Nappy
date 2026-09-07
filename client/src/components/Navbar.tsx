import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import {
  ShoppingCart,
  User,
  LogOut,
  Shield,
  Package,
  Menu,
  X,
  Globe,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { totalItems, setCartOpen } = useCart();
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  /* ── Scroll detection ─────────────────────────────────── */
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(scrollTop > 20);
      setScrollProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ── Close mobile menu on route change ───────────────── */
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  /* ── Prevent body scroll when mobile menu open ──────── */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const navLinks = [
    { href: "/products", label: t("nav.products") },
    { href: "/soins-corporels", label: "Soins Corporels" },
    { href: "/soins-capillaires", label: "Soins Capillaires" },
    { href: "/about",    label: t("nav.about") },
    { href: "/support",  label: t("nav.support") },
  ];

  const languages = [
    { code: "fr", label: "Français" },
    { code: "de", label: "Deutsch" },
    { code: "en", label: "English" },
  ];

  return (
    <>
      {/* ── Scroll Progress Bar ─────────────────────────────── */}
      <div
        className="fixed top-0 left-0 z-[60] h-[2px] bg-gradient-to-r from-primary to-primary/60 transition-all duration-150"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-background/98 backdrop-blur-lg border-b border-border shadow-sm"
            : "bg-background/70 backdrop-blur-sm"
        }`}
      >
        {/* ── Desktop Layout ──────────────────────────────── */}
        <div className="hidden md:flex flex-col">
          {/* Top row: Logo centered */}
          <div className="flex items-center justify-between px-6 lg:px-8 pt-4 pb-2">
            {/* Left: Nav links */}
            <nav className="flex items-center gap-0">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <span
                    className={`relative text-sm font-light tracking-wide px-4 py-2 transition-colors cursor-pointer hover:text-primary inline-block ${
                      location === link.href
                        ? "text-primary"
                        : "text-foreground/65"
                    }`}
                  >
                    {link.label}
                    {/* Underline accent for active link */}
                    {location === link.href && (
                      <span className="absolute bottom-0 left-4 right-4 h-[1.5px] bg-primary rounded-full" />
                    )}
                  </span>
                </Link>
              ))}
            </nav>

            {/* Center: Brand Logo */}
            <Link href="/">
              <div className="text-center cursor-pointer" data-testid="link-home">
                <p className="text-[9px] tracking-[0.45em] uppercase text-muted-foreground font-light mb-1">
                  Müe &amp; Nappy
                </p>
                <h1 className="font-serif text-3xl lg:text-4xl font-medium tracking-wide leading-none text-foreground">
                  Beauty Shop
                </h1>
                <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent mt-1" />
              </div>
            </Link>

            {/* Right: Language + User + Cart */}
            <div className="flex items-center gap-2">
              {/* Language selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-xs text-muted-foreground"
                    data-testid="button-language"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {language.toUpperCase()}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-background/95 backdrop-blur-lg border-primary/20 shadow-lg font-bold">
                  {languages.map((lang) => (
                    <DropdownMenuItem
                      key={lang.code}
                      onClick={() => setLanguage(lang.code as "fr" | "de" | "en")}
                      data-testid={`button-lang-${lang.code}`}
                      className={language === lang.code ? "text-primary font-medium" : ""}
                    >
                      {lang.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Cart */}
              {user && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative w-8 h-8"
                  onClick={() => setCartOpen(true)}
                  data-testid="button-cart"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {totalItems > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center rounded-full px-1 text-[10px] leading-none"
                      data-testid="badge-cart-count"
                    >
                      {totalItems}
                    </Badge>
                  )}
                </Button>
              )}

              {/* User menu */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-8 h-8"
                      data-testid="button-user-menu"
                    >
                      <User className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <div className="px-2 py-1.5 text-sm">
                      <p className="font-medium" data-testid="text-user-name">{user.name}</p>
                      <p className="text-xs text-muted-foreground" data-testid="text-user-email">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setLocation("/my-orders")} data-testid="link-my-orders">
                      <Package className="mr-2 w-4 h-4" />
                      {t("myOrders.title")}
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem onClick={() => setLocation("/admin")} data-testid="link-admin">
                        <Shield className="mr-2 w-4 h-4" />
                        {t("nav.admin")}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => { logout(); setLocation("/"); }}
                      data-testid="button-logout"
                      className="text-destructive focus:text-destructive"
                    >
                      <LogOut className="mr-2 w-4 h-4" />
                      {t("nav.logout")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs h-8 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                    data-testid="link-login"
                  >
                    {t("nav.login")}
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Thin gold separator line */}
          <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent mx-8" />
        </div>

        {/* ── Mobile Layout ────────────────────────────────── */}
        <div className="flex md:hidden items-center justify-between px-4 h-14">
          {/* Left: Hamburger */}
          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
            data-testid="button-mobile-menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>

          {/* Center: Logo */}
          <Link href="/">
            <div className="text-center cursor-pointer" data-testid="link-home-mobile">
              <h1 className="font-serif text-xl font-medium tracking-wide leading-none">
                Müe &amp; Nappy
              </h1>
            </div>
          </Link>

          {/* Right: Cart + User */}
          <div className="flex items-center gap-1">
            {user && (
              <Button
                variant="ghost"
                size="icon"
                className="relative w-9 h-9"
                onClick={() => setCartOpen(true)}
                data-testid="button-cart-mobile"
              >
                <ShoppingCart className="w-4 h-4" />
                {totalItems > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-0.5 -right-0.5 h-4 min-w-4 flex items-center justify-center rounded-full px-1 text-[10px] leading-none"
                  >
                    {totalItems}
                  </Badge>
                )}
              </Button>
            )}
            {!user && (
              <Link href="/login">
                <Button variant="ghost" size="icon" className="w-9 h-9" data-testid="link-login-mobile">
                  <User className="w-4 h-4" />
                </Button>
              </Link>
            )}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="w-9 h-9">
                    <User className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5 text-sm">
                    <p className="font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation("/my-orders")}>
                    <Package className="mr-2 w-4 h-4" />
                    {t("myOrders.title")}
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem onClick={() => setLocation("/admin")}>
                      <Shield className="mr-2 w-4 h-4" />
                      {t("nav.admin")}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => { logout(); setLocation("/"); }}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 w-4 h-4" />
                    {t("nav.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* ── Mobile Drawer ────────────────────────────────── */}
        <div
          className={`md:hidden fixed inset-0 top-14 z-50 transition-all duration-300 ${
            mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />

          {/* Slide-in panel */}
          <div
            className={`absolute left-0 top-0 w-72 h-[calc(100vh-3.5rem)] bg-[#FAF8F5] dark:bg-zinc-900 border-r border-stone-200 dark:border-zinc-800 shadow-2xl transition-transform duration-300 ease-out flex flex-col justify-between p-4 ${
              mobileOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex flex-col">
              {/* Brand header in drawer */}
              <div className="pb-3 mb-2 border-b border-stone-200/80 dark:border-zinc-800">
                <p className="text-[10px] tracking-[0.25em] uppercase text-stone-500 font-semibold mb-0.5">
                  MÜE &amp; NAPPY
                </p>
                <p className="font-serif text-lg font-medium text-zinc-900 dark:text-zinc-100 leading-tight">
                  Menu de navigation
                </p>
              </div>

              {/* Nav links */}
              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => {
                  const isActive = location === link.href;
                  return (
                    <Link key={link.href} href={link.href}>
                      <span
                        className={`flex items-center px-3 py-2 rounded-md text-sm font-semibold tracking-wide transition-colors cursor-pointer ${
                          isActive
                            ? "text-primary bg-primary/10 border-l-2 border-primary"
                            : "text-zinc-900 dark:text-zinc-100 hover:text-primary hover:bg-stone-100 dark:hover:bg-zinc-800"
                        }`}
                      >
                        {link.label}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Language selector mobile */}
            <div className="border-t border-stone-200/80 dark:border-zinc-800 pt-3 mt-2">
              <p className="text-[11px] font-semibold tracking-wider uppercase text-stone-600 dark:text-stone-400 mb-2">
                Langue
              </p>
              <div className="flex gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code as "fr" | "de" | "en")}
                    className={`text-xs font-semibold px-3 py-1.5 rounded border transition-all ${
                      language === lang.code
                        ? "border-primary text-primary bg-primary/10 shadow-xs"
                        : "border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-primary/50"
                    }`}
                  >
                    {lang.code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
