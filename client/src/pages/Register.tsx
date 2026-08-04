import { useState } from "react";
import { SignUp, ClerkLoaded, ClerkLoading, useSignUp } from "@clerk/clerk-react";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { Lock, Mail, User, ArrowRight, Loader2 } from "lucide-react";

export default function Register() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { signUp, isLoaded: isClerkLoaded } = useSignUp();

  const handleCustomRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isClerkLoaded) return;
    setLoading(true);
    setError("");

    try {
      const [firstName, ...lastNameParts] = name.trim().split(" ");
      const lastName = lastNameParts.join(" ");

      const result = await signUp.create({
        emailAddress: email,
        password,
        firstName: firstName || "",
        lastName: lastName || "",
      });

      if (result.status === "complete") {
        setLocation("/");
      } else {
        setError("Un code de vérification vous a été envoyé par email.");
      }
    } catch (err: any) {
      setError(err?.errors?.[0]?.longMessage || err?.message || "Erreur lors de la création du compte.");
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
              {t("auth.register")}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground font-light">
              {t("auth.createAccount")}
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
                <SignUp
                  path="/register"
                  routing="path"
                  signInUrl="/login"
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

          {/* Fallback Form */}
          <div className="border-t border-border pt-6 mt-6">
            <form onSubmit={handleCustomRegister} className="space-y-4">
              {error && (
                <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="fallback-name" className="text-xs text-muted-foreground">
                  {t("auth.name")}
                </Label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                  <Input
                    id="fallback-name"
                    type="text"
                    placeholder="Prénom Nom"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-9 h-11 text-sm bg-card"
                  />
                </div>
              </div>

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
                <Label htmlFor="fallback-password" className="text-xs text-muted-foreground">
                  {t("auth.password")}
                </Label>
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
                {t("auth.signUp")}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>

            <div className="mt-4 text-center">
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
        </div>
      </main>

      <Footer />
    </div>
  );
}
