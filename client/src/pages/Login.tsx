import { useState } from "react";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSignIn, useUser, useClerk } from "@clerk/clerk-react";
import { Lock, Mail, ArrowRight, Loader2, KeyRound } from "lucide-react";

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

export default function Login() {
  const { t } = useLanguage();
  const { signIn, isLoaded, setActive } = useSignIn();
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Pour la validation d'un code OTP/facteur de sécurité
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !isLoaded) return;
    setLoading(true);
    setError("");

    try {
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        setLocation("/");
      } else if (result.status === "needs_first_factor" || result.status === "needs_second_factor") {
        // Préparer la vérification par code email si requis
        const firstFactor = result.supportedFirstFactors?.find(
          (f: any) => f.strategy === "email_code"
        );
        const secondFactor = result.supportedSecondFactors?.find(
          (f: any) => f.strategy === "email_code"
        );

        if (firstFactor) {
          await signIn.prepareFirstFactor({
            strategy: "email_code",
            emailAddressId: (firstFactor as any).emailAddressId,
          });
        } else if (secondFactor) {
          await signIn.prepareSecondFactor({
            strategy: "email_code",
          });
        }

        setPendingVerification(true);
      } else {
        console.error("Clerk signIn status:", result.status);
        setError("Une vérification supplémentaire est requise par email.");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err?.message || "Email ou mot de passe incorrect.");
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
      let completeSignIn;
      if (signIn.status === "needs_first_factor") {
        completeSignIn = await signIn.attemptFirstFactor({
          strategy: "email_code",
          code,
        });
      } else if (signIn.status === "needs_second_factor") {
        completeSignIn = await signIn.attemptSecondFactor({
          strategy: "email_code",
          code,
        });
      }

      if (completeSignIn?.status === "complete") {
        await setActive({ session: completeSignIn.createdSessionId });
        setLocation("/");
      } else {
        setError("Vérification non finalisée. Veuillez vérifier le code.");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err?.message || "Code de vérification incorrect.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    if (!isLoaded) {
      setError("Clerk n'est pas encore chargé.");
      return;
    }
    
    try {
      signIn.authenticateWithRedirect({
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

          <div className="text-center">
            <p className="text-[11px] tracking-widest uppercase text-primary mb-2 font-light">
              Müe &amp; Nappy
            </p>
            <h1 className="font-serif text-3xl font-medium text-foreground">
              {t("auth.login")}
            </h1>
            <p className="mt-1.5 text-xs text-muted-foreground font-light">
              {t("home.subtitle")}
            </p>
          </div>

          {/* Si l'utilisateur est déjà connecté sur cet appareil */}
          {isSignedIn && user ? (
            <div className="p-4 bg-muted/50 border border-border rounded-xl space-y-4 text-center">
              <p className="text-sm text-foreground">
                Une session est déjà active sur cet appareil avec :<br />
                <span className="font-semibold text-primary">{user.primaryEmailAddress?.emailAddress}</span>
              </p>
              <div className="flex flex-col gap-2 pt-2">
                <Button 
                  onClick={() => setLocation("/")}
                  className="w-full text-xs tracking-widest uppercase font-light bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Continuer sur la boutique
                </Button>
                <Button
                  variant="outline"
                  onClick={async () => {
                    await signOut();
                  }}
                  className="w-full text-xs text-muted-foreground hover:text-foreground"
                >
                  Se déconnecter / Changer d'utilisateur
                </Button>
              </div>
            </div>
          ) : !pendingVerification ? (
            <>
              {/* Bouton Google */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-11 border border-border bg-background hover:bg-muted text-foreground text-sm font-light flex items-center justify-center rounded-lg transition-all"
                onClick={handleGoogleLogin}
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

              {/* Formulaire Email / Mot de passe */}
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg border border-destructive/20">
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="login-email" className="text-xs text-muted-foreground">
                    {t("auth.email")}
                  </Label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-3.5 text-muted-foreground" />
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
                      <span className="text-xs text-primary hover:underline cursor-pointer font-light">
                        {t("auth.forgotPassword")}
                      </span>
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3.5 text-muted-foreground" />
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
                  className="w-full h-11 text-xs tracking-widest uppercase font-light bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg transition-all"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {t("auth.signIn")}
                  {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
                </Button>
              </form>

              {/* Lien Inscription */}
              <div className="pt-2 border-t border-border text-center">
                <p className="text-xs text-muted-foreground">
                  {t("auth.noAccount")}{" "}
                  <Link href="/register">
                    <span className="text-primary hover:underline font-medium cursor-pointer">
                      {t("auth.signUp")}
                    </span>
                  </Link>
                </p>
              </div>
            </>
          ) : (
            /* Formulaire pour valider l'appareil avec le code envoyé */
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="text-center space-y-2">
                <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-serif font-medium text-foreground">
                  Autorisation de cet équipement
                </h2>
                <p className="text-xs text-muted-foreground font-light">
                  Un code de confirmation a été envoyé par email.<br />
                  Veuillez le saisir ci-dessous pour valider la connexion sur cet appareil.
                </p>
              </div>

              {error && (
                <div className="p-3 text-xs text-destructive bg-destructive/10 rounded-lg border border-destructive/20">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="verify-code" className="text-xs text-muted-foreground">
                  Code de sécurité (6 chiffres)
                </Label>
                <Input
                  id="verify-code"
                  type="text"
                  required
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="h-11 text-center text-lg tracking-[0.4em] bg-background font-mono"
                  maxLength={6}
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 text-xs tracking-widest uppercase font-light bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg transition-all"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Valider et connecter cet appareil
              </Button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setPendingVerification(false)}
                  className="text-xs text-muted-foreground hover:text-primary underline"
                >
                  Revenir à la connexion
                </button>
              </div>
            </form>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}

