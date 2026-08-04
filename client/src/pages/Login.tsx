import { useState } from "react";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Lock, Mail, ArrowRight, Loader2 } from "lucide-react";

export default function Login() {
  const { t } = useLanguage();
  const { loginLocal } = useAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError("");

    try {
      await loginLocal(email, password);
      setLocation("/");
    } catch (err: any) {
      setError(err?.message || "Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-6 bg-card border border-border p-8 rounded-2xl shadow-sm">
          <div className="text-center">
            <p className="text-[11px] tracking-editorial uppercase text-primary mb-2">
              Müe &amp; Nappy
            </p>
            <h1 className="font-serif text-3xl font-medium text-foreground">
              {t("auth.login")}
            </h1>
            <p className="mt-2 text-xs text-muted-foreground font-light">
              Connectez-vous à votre espace beauté
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 pt-4">
            {error && (
              <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="login-email" className="text-xs text-muted-foreground">
                {t("auth.email")}
              </Label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  id="login-email"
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
              <div className="flex justify-between items-center">
                <Label htmlFor="login-password" className="text-xs text-muted-foreground">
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
                  id="login-password"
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
              {t("auth.signIn")}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </form>

          <div className="pt-4 border-t border-border text-center">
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
      </main>

      <Footer />
    </div>
  );
}
