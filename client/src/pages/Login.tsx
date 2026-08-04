import { useState } from "react";
import { SignIn, ClerkLoaded, ClerkLoading, useSignIn } from "@clerk/clerk-react";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { Lock, Mail, ArrowRight, Loader2 } from "lucide-react";

export default function Login() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Attempt Clerk custom sign in fallback if needed
  const { signIn, isLoaded: isClerkLoaded } = useSignIn();

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isClerkLoaded) return;
    setLoading(true);
    setError("");

    try {
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        setLocation("/");
      } else {
        setError("Vérification supplémentaire requise.");
      }
    } catch (err: any) {
      setError(err?.errors?.[0]?.longMessage || err?.message || "Identifiants incorrects.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <p className="text-[11px] tracking-editorial uppercase text-primary mb-2">
              Müe &amp; Nappy
            </p>
            <h1 className="font-serif text-3xl md:text-4xl font-medium text-foreground">
              {t("auth.login")}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground font-light">
              {t("home.subtitle")}
            </p>
          </div>

          <div className="flex justify-center">
            <ClerkLoading>
              <div className="flex flex-col items-center justify-center p-8 space-y-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-xs text-muted-foreground">{t("common.loading")}</p>
              </div>
            </ClerkLoading>

            <ClerkLoaded>
              <div className="w-full flex justify-center">
                <SignIn
                  path="/login"
                  routing="path"
                  signUpUrl="/register"
                  forceRedirectUrl="/"
                  appearance={{
                    elements: {
                      rootBox: "w-full",
                      card: "shadow-lg border border-border rounded-xl bg-card w-full",
                      headerTitle: "font-serif text-2xl text-foreground",
                      headerSubtitle: "text-muted-foreground text-sm font-light",
                      formButtonPrimary:
                        "bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-light h-11 rounded-lg transition-all",
                      footerActionLink: "text-primary hover:underline",
                    },
                  }}
                />
              </div>
            </ClerkLoaded>
          </div>

          {/* Fallback form if Clerk fails to load or user prefers direct input */}
          <div className="border-t border-border pt-6 mt-6">
            <form onSubmit={handleCustomLogin} className="space-y-4">
              {error && (
                <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="fallback-email" className="text-xs text-muted-foreground">
                  {t("auth.email")}
                </Label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  <Input
                    id="fallback-email"
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 h-11 text-sm bg-card"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <Label htmlFor="fallback-password" className="text-xs text-muted-foreground">
                    {t("auth.password")}
                  </Label>
                  <Link href="/forgot-password">
                    <span className="text-xs text-primary hover:underline cursor-pointer">
                      {t("auth.forgotPassword")}
                    </span>
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  <Input
                    id="fallback-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 h-11 text-sm bg-card"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 text-xs tracking-widest uppercase font-light bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {t("auth.signIn")}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-xs text-muted-foreground">
                {t("auth.noAccount")}{" "}
                <Link href="/register">
                  <span className="text-primary hover:underline font-medium cursor-pointer">
                    {t("auth.signUp")}
                  </span>
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
