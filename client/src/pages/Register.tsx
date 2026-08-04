import { useState } from "react";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useSignUp } from "@clerk/clerk-react";
import { Lock, Mail, User, ArrowRight, Loader2 } from "lucide-react";

// Google icon SVG
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 mr-2" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

export default function Register() {
  const { t } = useLanguage();
  const { signUp, isLoaded, setActive } = useSignUp();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  // States pour la vérification OTP
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name || !isLoaded) return;
    setLoading(true);
    setError("");
    
    try {
      const parts = name.trim().split(" ");
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ");
      
      await signUp.create({
        emailAddress: email,
        password,
        firstName,
        lastName: lastName || undefined,
      });

      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (err: any) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err?.message || "Erreur lors de la création du compte.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !code) return;
    setLoading(true);
    setError("");

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });
      if (completeSignUp.status === "complete") {
        await setActive({ session: completeSignUp.createdSessionId });
        setLocation("/");
      } else {
        setError("La vérification a échoué. Veuillez réessayer.");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err?.message || "Code de vérification incorrect.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    if (!isLoaded) {
      setError("Clerk n'est pas encore chargé.");
      return;
    }
    try {
      signUp.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: `${window.location.origin}/sso-callback`,
        redirectUrlComplete: "/",
      });
    } catch (err: any) {
      setError("Erreur lors de la redirection vers Google.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md bg-card border border-border p-8 rounded-2xl shadow-md space-y-6">

          {/* Header */}
          <div className="text-center">
            <p className="text-[11px] tracking-widest uppercase text-primary mb-2 font-light">
              Müe &amp; Nappy
            </p>
            <h1 className="font-serif text-3xl font-medium text-foreground">
              {t("auth.register")}
            </h1>
            <p className="mt-1.5 text-xs text-muted-foreground font-light">
              {t("auth.registerSubtitle")}
            </p>
          </div>

          {/* Bouton Google */}
          <Button
            type="button"
            variant="outline"
            className="w-full h-11 border border-border bg-background hover:bg-muted text-foreground text-sm font-light flex items-center justify-center rounded-lg transition-all"
            onClick={handleGoogleRegister}
          >
            <GoogleIcon />
            {t("auth.continueWithGoogle")}
          </Button>

          {/* Séparateur */}
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-border" />
            <span className="mx-3 text-[10px] uppercase tracking-widest text-muted-foreground font-light whitespace-nowrap">
              {t("auth.orWithEmail")}
            </span>
            <div className="flex-grow border-t border-border" />
          </div>

          {/* Formulaire Principal ou Formulaire de Vérification */}
          {!pendingVerification ? (
            <>
              <form onSubmit={handleRegister} className="space-y-4">
                {error && (
                  <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg border border-destructive/20">
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="register-name" className="text-xs text-muted-foreground">
                    {t("auth.name")}
                  </Label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-3.5 text-muted-foreground" />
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
                    <Mail className="w-4 h-4 absolute left-3 top-3.5 text-muted-foreground" />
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
                    <Lock className="w-4 h-4 absolute left-3 top-3.5 text-muted-foreground" />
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
                  className="w-full h-11 text-xs tracking-widest uppercase font-light bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg transition-all"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {t("auth.signUp")}
                  {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
                </Button>
              </form>
              
              {/* Lien Connexion */}
              <div className="pt-2 border-t border-border text-center">
                <p className="text-xs text-muted-foreground">
                  {t("auth.hasAccount")}{" "}
                  <Link href="/login">
                    <span className="text-primary hover:underline font-medium cursor-pointer">
                      {t("auth.signIn")}
                    </span>
                  </Link>
                </p>
              </div>
            </>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="text-center mb-4">
                <p className="text-sm text-muted-foreground font-light">
                  Nous avons envoyé un code de vérification à <strong>{email}</strong>.<br/>
                  Veuillez le saisir ci-dessous.
                </p>
              </div>
              
              {error && (
                <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg border border-destructive/20">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="verify-code" className="text-xs text-muted-foreground">
                  Code de vérification (6 chiffres)
                </Label>
                <Input
                  id="verify-code"
                  type="text"
                  required
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="h-11 text-center text-lg tracking-[0.5em] bg-background font-mono"
                  maxLength={6}
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 text-xs tracking-widest uppercase font-light bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg transition-all"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Vérifier le code
              </Button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
