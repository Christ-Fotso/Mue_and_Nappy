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
        <div className="hidden md:flex items-center justify-between px-6 lg:px-10 h-20">
          {/* Left: Brand Logo */}
          <Link href="/">
            <div className="flex flex-col cursor-pointer group" data-testid="link-home">
              <p className="text-[10px] tracking-[0.35em] uppercase text-stone-500 font-medium mb-0.5 group-hover:text-primary transition-colors">
                Müe &amp; Nappy
              </p>
              <h1 className="font-serif text-2xl lg:text-3xl font-semibold tracking-wide leading-none text-zinc-900">
                Beauty Shop
              </h1>
              <div className="h-0.5 w-12 bg-primary/60 rounded-full mt-1 group-hover:w-full transition-all duration-300" />
            </div>
          </Link>

          {/* Center: Nav links with high contrast and clarity */}
          <nav className="flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const isActive = location === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <span
                    className={`relative text-sm font-semibold tracking-wide px-3.5 py-2 rounded-md transition-all duration-200 cursor-pointer inline-block ${
                      isActive
                        ? "text-primary font-bold bg-primary/10 shadow-2xs"
                        : "text-zinc-900 hover:text-primary hover:bg-stone-100"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-1 left-3.5 right-3.5 h-[2px] bg-primary rounded-full" />
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Language + User + Cart */}
          <div className="flex items-center gap-2">
            {/* Language selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs font-semibold text-zinc-800 border-stone-300 hover:border-primary hover:text-primary"
                  data-testid="button-language"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {language.toUpperCase()}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-background/95 backdrop-blur-lg border-primary/20 shadow-lg font-medium">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLanguage(lang.code as "fr" | "de" | "en")}
                    data-testid={`button-lang-${lang.code}`}
                    className={language === lang.code ? "text-primary font-bold bg-primary/10" : "font-medium"}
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
                className="relative w-9 h-9 text-zinc-900 hover:text-primary hover:bg-stone-100"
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
                    className="w-9 h-9 text-zinc-900 hover:text-primary hover:bg-stone-100"
                    data-testid="button-user-menu"
                  >
                    <User className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5 text-sm">
                    <p className="font-semibold text-zinc-900" data-testid="text-user-name">{user.name}</p>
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
                    className="text-destructive focus:text-destructive font-medium"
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
                  className="text-xs font-semibold h-8 border-primary/60 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                  data-testid="link-login"
                >
                  {t("nav.login")}
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* ── Mobile Layout ────────────────────────────────── */}
        <div className="flex md:hidden items-center justify-between px-4 h-14 border-b border-stone-200/50">
          {/* Left: Hamburger */}
          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 text-zinc-900"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
            data-testid="button-mobile-menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>

          {/* Center: Logo */}
          <Link href="/">
            <div className="text-center cursor-pointer" data-testid="link-home-mobile">
              <h1 className="font-serif text-xl font-bold tracking-wide leading-none text-zinc-900">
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
                className="relative w-9 h-9 text-zinc-900"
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
                <Button variant="ghost" size="icon" className="w-9 h-9 text-zinc-900" data-testid="link-login-mobile">
                  <User className="w-4 h-4" />
                </Button>
              </Link>
            )}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="w-9 h-9 text-zinc-900">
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

          {/* Slide-in panel with compact fitted width and snug layout */}
          <div
            className={`absolute left-0 top-0 w-56 max-w-[78vw] bg-[#FAF8F5] dark:bg-zinc-900 border-r border-b border-stone-300/80 dark:border-zinc-800 shadow-2xl rounded-br-xl transition-transform duration-300 ease-out flex flex-col p-3.5 ${
              mobileOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            {/* Header in drawer */}
            <div className="pb-2 mb-2 border-b border-stone-200 dark:border-zinc-800">
              <p className="text-[9px] tracking-[0.25em] uppercase text-stone-500 font-semibold mb-0.5">
                MÜE &amp; NAPPY
              </p>
              <p className="font-serif text-base font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                Menu
              </p>
            </div>

            {/* Nav links */}
            <nav className="flex flex-col gap-0.5">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link key={link.href} href={link.href}>
                    <span
                      className={`flex items-center px-2.5 py-1.5 rounded text-sm font-semibold tracking-wide transition-colors cursor-pointer ${
                        isActive
                          ? "text-primary bg-primary/10 border-l-2 border-primary font-bold"
                          : "text-zinc-900 dark:text-zinc-100 hover:text-primary hover:bg-stone-100 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {link.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            {/* Language selector mobile */}
            <div className="border-t border-stone-200 dark:border-zinc-800 pt-2.5 mt-2.5">
              <p className="text-[10px] font-bold tracking-wider uppercase text-stone-600 dark:text-stone-400 mb-1.5">
                Langue
              </p>
              <div className="flex gap-1.5">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code as "fr" | "de" | "en")}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded border transition-all ${
                      language === lang.code
                        ? "border-primary text-primary bg-primary/10 shadow-2xs"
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
