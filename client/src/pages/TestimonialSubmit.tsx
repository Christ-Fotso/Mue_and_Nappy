import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Star, MessageSquare, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";

const products = [
  "Sérum Nuit — 30 mL",
  "Nappy Care Oil — 100 mL",
  "Nappy Spray — 250 mL",
  "Nappy Stimulating Oil — 100 mL",
  "Crème de visage — 50 mL",
  "Sérum Jour",
  "Nappy Leavin' Conditioner — 150g",
  "Nappy Care Butter — 150g",
  "Gel visage — 100 mL",
];

export default function TestimonialSubmit() {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [product, setProduct] = useState("");
  const [content, setContent] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating || !product || !content.trim()) return;
    /* TODO: Point 6 — API call with Clerk auth */
    setSubmitted(true);
  };

  /* ── Success state ────────────────────────────────── */
  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center section-padding">
          <div className="text-center max-w-md mx-auto">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="font-serif text-3xl font-medium mb-3">Merci pour votre témoignage !</h1>
            <div className="divider-gold mb-6" />
            <p className="text-muted-foreground font-light text-sm leading-relaxed mb-8">
              Votre témoignage a bien été enregistré. Il sera publié après validation par notre équipe.
            </p>
            <Link href="/testimonials">
              <Button className="h-11 px-8 text-xs tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground">
                Voir tous les témoignages
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 section-padding">
        <div className="container-brand">
          <div className="max-w-xl mx-auto">
            {/* Header */}
            <div className="text-center mb-10">
              <p className="text-xs tracking-editorial uppercase text-primary mb-3">Votre expérience</p>
              <h1 className="font-serif text-4xl md:text-5xl font-medium mb-4">
                Partager votre témoignage
              </h1>
              <div className="divider-gold mb-6" />
              <p className="text-muted-foreground font-light text-sm leading-relaxed">
                Vous avez utilisé l'un de nos produits ? Partagez votre expérience avec notre communauté.
              </p>
            </div>

            {/* Auth gate: si pas connecté */}
            {!user ? (
              <div className="bg-card border border-card-border rounded-xl p-8 text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <h2 className="font-serif text-xl font-medium mb-2">Connexion requise</h2>
                <p className="text-muted-foreground text-sm font-light mb-6">
                  Vous devez être connecté pour laisser un témoignage.
                  {/* Point 6: Google login via Clerk */}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link href="/login">
                    <Button className="h-10 px-6 text-xs tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground">
                      Se connecter
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button variant="outline" className="h-10 px-6 text-xs tracking-widest uppercase font-light border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground">
                      Créer un compte
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              /* ── Form ──────────────────────────────────── */
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Produit */}
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">
                    Produit concerné *
                  </label>
                  <select
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    required
                    className="w-full h-11 px-4 text-sm rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40 font-light"
                  >
                    <option value="">Sélectionnez un produit...</option>
                    {products.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Note / Rating */}
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-3">
                    Votre note *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
                        aria-label={`${star} étoile${star > 1 ? "s" : ""}`}
                      >
                        <Star
                          className={`w-8 h-8 transition-colors ${
                            star <= (hoverRating || rating)
                              ? "fill-primary text-primary"
                              : "fill-muted text-muted"
                          }`}
                        />
                      </button>
                    ))}
                    {rating > 0 && (
                      <span className="text-sm text-muted-foreground ml-2">
                        {["", "Décevant", "Passable", "Bien", "Très bien", "Excellent !"][rating]}
                      </span>
                    )}
                  </div>
                </div>

                {/* Témoignage */}
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">
                    Votre témoignage *
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                    minLength={30}
                    maxLength={600}
                    rows={5}
                    placeholder="Décrivez votre expérience avec le produit... (minimum 30 caractères)"
                    className="w-full px-4 py-3 text-sm rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40 font-light resize-none leading-relaxed"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5 text-right">
                    {content.length}/600
                  </p>
                </div>

                {/* Auteur (pré-rempli) */}
                <div className="bg-muted/50 rounded-lg px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-semibold">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">Publié sous ce nom</p>
                  </div>
                </div>

                {/* Note modération */}
                <p className="text-xs text-muted-foreground font-light bg-muted/50 rounded-md px-4 py-3">
                  ℹ️ Votre témoignage sera vérifié par notre équipe avant d'être publié sur le site.
                </p>

                <Button
                  type="submit"
                  className="w-full h-12 text-sm tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
                  disabled={!rating || !product || content.trim().length < 30}
                >
                  Soumettre mon témoignage
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
