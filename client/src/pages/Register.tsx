import { useState } from "react";
import { SignUp, ClerkLoaded, ClerkLoading } from "@clerk/clerk-react";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Lock, Mail, User, ArrowRight, Loader2 } from "lucide-react";

export default function Register() {
  const { t } = useLanguage();
  const { registerLocal } = useAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) return;
    setLoading(true);
    setError("");

    try {
      await registerLocal(email, name, password);
      setLocation("/");
    } catch (err: any) {
      setError(err?.message || "Erreur lors de la création du compte.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-6 bg-card border border-border p-6 sm:p-8 rounded-2xl shadow-sm">
          <div className="text-center">
            <p className="text-[11px] tracking-editorial uppercase text-primary mb-2">
              Müe &amp; Nappy
            </p>
            <h1 className="font-serif text-3xl font-medium text-foreground">
              {t("auth.register")}
            </h1>
            <p className="mt-2 text-xs text-muted-foreground font-light">
              Inscrivez-vous avec Google ou par email
            </p>
          </div>

          {/* Inscription rapide avec Google via Clerk */}
          <div className="space-y-4">
            <ClerkLoading>
              <div className="flex items-center justify-center p-4">
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
              </div>
            </ClerkLoading>

            <ClerkLoaded>
              <div className="flex justify-center w-full">
                <SignUp
                  path="/register"
                  routing="path"
                  signInUrl="/login"
                  forceRedirectUrl="/"
                  appearance={{
                    elements: {
                      rootBox: "w-full",
                      card: "shadow-none border-none bg-transparent w-full p-0",
                      header: "hidden",
                      footer: "hidden",
                      formButtonPrimary:
                        "bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-light h-11 rounded-lg transition-all",
                      socialButtonsBlockButton:
                        "border border-border bg-background hover:bg-muted text-foreground text-sm font-light h-11 rounded-lg",
                    },
                  }}
                />
              </div>
            </ClerkLoaded>
          </div>

          {/* Séparateur */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-border"></div>
            <span className="flex-shrink mx-4 text-[10px] uppercase tracking-widest text-muted-foreground font-light">
              ou avec email
            </span>
            <div className="flex-grow border-t border-border"></div>
          </div>

          {/* Formulaire classique */}
          <form onSubmit={handleRegister} className="space-y-4">
            {error && (
              <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="register-name" className="text-xs text-muted-foreground">
                {t("auth.name")}
              </Label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  id="register-name"
                  type="text"
                  required
                  placeholder="Prénom Nom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-9 h-11 text-sm bg-background"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="register-email" className="text-xs text-muted-foreground">
                {t("auth.email")}
              </Label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  id="register-email"
                  type="email"
                  required
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 h-11 text-sm bg-background"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="register-password" className="text-xs text-muted-foreground">
                {t("auth.password")}
              </Label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  id="register-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 h-11 text-sm bg-background"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 text-xs tracking-widest uppercase font-light bg-primary text-primary-foreground hover:bg-primary/90 mt-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {t("auth.signUp")}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </form>

          <div className="pt-4 border-t border-border text-center">
            <p className="text-xs text-muted-foreground">
              {t("auth.hasAccount")}{" "}
              <Link href="/login">
                <span className="text-primary hover:underline font-medium cursor-pointer">
                  {t("auth.signIn")}
                </span>
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
